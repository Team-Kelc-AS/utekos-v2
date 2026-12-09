import {
  bootstrapCameraKit,
  createMediaStreamSource,
  Transform2D,
  type CameraKit,
  type CameraKitSession,
  type Lens
} from '@snap/camera-kit'

export type CameraFacing = 'user' | 'environment'

export type SnapCameraConfig = {
  apiToken: string
  lensGroupId?: string
  lensId?: string
}

export type SnapCameraHandle = {
  lensName?: string
  switchCamera: (facing: CameraFacing, deviceIds?: string[]) => Promise<void>
  dispose: () => Promise<void>
}

export type StudioConnection = {
  token: string
  onStatus: (message: string) => void
}

type StartOptions = {
  studio?: StudioConnection
  facing: CameraFacing
  signal: AbortSignal
  onLensError: () => void
}

function abortError() {
  return new DOMException('Kameraet ble stoppet.', 'AbortError')
}

async function openCamera(facing: CameraFacing, deviceIds: string[]) {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: facing,
      ...(deviceIds.length > 0 && { deviceId: { exact: deviceIds } }),
      width: { ideal: 1280 },
      height: { ideal: 1280 }
    }
  })
}

function stopTracks(stream: MediaStream | null) {
  stream?.getTracks().forEach(track => track.stop())
}

async function pickLens(cameraKit: CameraKit, config: SnapCameraConfig): Promise<Lens> {
  if (!config.lensGroupId) throw new DOMException('TechDown mangler en Lens-gruppe.', 'LensUnavailable')
  if (config.lensId) {
    return cameraKit.lensRepository.loadLens(config.lensId, config.lensGroupId)
  }
  const { lenses, errors } = await cameraKit.lensRepository.loadLensGroups([config.lensGroupId])
  if (errors.length) throw errors[0]
  const lens = lenses.find(item => /techdown/i.test(item.name))
  if (!lens) throw new DOMException('TechDown er ikke tilgjengelig i gruppen ennå.', 'LensUnavailable')
  return lens
}

/**
 * Starts Snap Camera Kit on the canvas. Snap shows its own terms prompt before the
 * first Lens is applied; declining rejects with a LegalError.
 */
export async function startSnapCamera(
  canvas: HTMLCanvasElement,
  config: SnapCameraConfig,
  { facing, signal, onLensError, studio }: StartOptions
): Promise<SnapCameraHandle> {
  let cameraKit: CameraKit | null = null
  let session: CameraKitSession | null = null
  let stream: MediaStream | null = null
  let disposed = false
  let subscription: { unsubscribe(): void } | undefined

  const stopCurrentTracks = () => {
    stopTracks(stream)
    stream = null
  }
  signal.addEventListener('abort', stopCurrentTracks, { once: true })

  async function attachCamera(activeSession: CameraKitSession, next: CameraFacing, deviceIds: string[] = []) {
    const opened = await openCamera(next, deviceIds)
    if (disposed || signal.aborted) {
      stopTracks(opened)
      throw abortError()
    }
    stream = opened
    await activeSession.setSource(createMediaStreamSource(opened, {
      cameraType: next,
      disableSourceAudio: true,
      transform: next === 'user' ? Transform2D.MirrorX : Transform2D.Identity
    }))
  }

  const dispose = async () => {
    if (disposed) return
    disposed = true
    signal.removeEventListener('abort', stopCurrentTracks)
    subscription?.unsubscribe()
    stopCurrentTracks()
    await session?.pause().catch(() => undefined)
    await cameraKit?.destroy().catch(() => undefined)
  }

  try {
    const push = studio ? new (await import('@snap/push2web')).Push2Web() : undefined
    cameraKit = await bootstrapCameraKit({ apiToken: config.apiToken }, push ? container => container.provides(push.extension) : undefined)
    if (signal.aborted) throw abortError()

    session = await cameraKit.createSession({ liveRenderTarget: canvas })
    session.events.addEventListener('error', ({ detail }) => {
      if (detail.error.name === 'LensExecutionError') onLensError()
    })

    const lens = studio ? undefined : await pickLens(cameraKit, config)
    if (signal.aborted) throw abortError()

    await attachCamera(session, facing)
    if (signal.aborted) throw abortError()

    if (lens) await session.applyLens(lens)
    if (signal.aborted) throw abortError()
    await session.play()

    if (signal.aborted) throw abortError()
    if (studio && push) {
      push.events.addEventListener('lensReceived', ({ detail }) => {
        if (!disposed) studio.onStatus('Mottatt fra Lens Studio: ' + detail.name)
      })
      push.events.addEventListener('error', () => { if (!disposed) onLensError() })
      push.events.addEventListener('subscriptionChanged', ({ detail }) => {
        if (!disposed) studio.onStatus(detail === 'Subscribed' ? 'Tilkoblet. Velg Send to Camera Kit i Lens Studio.' : 'Lens Studio er frakoblet.')
      })
      subscription = push.subscribe(studio.token, session, cameraKit.lensRepository)
    }
    const activeSession = session
    return {
      lensName: lens?.name,
      dispose,
      async switchCamera(next, deviceIds = []) {
        if (disposed) return
        const currentDeviceId = stream?.getVideoTracks()[0]?.getSettings().deviceId
        const alternatives = currentDeviceId ? deviceIds.filter(id => id !== currentDeviceId) : []
        await activeSession.pause()
        stopCurrentTracks()
        if (disposed || signal.aborted) return
        await attachCamera(activeSession, next, alternatives)
        if (disposed) {
          stopCurrentTracks()
          return
        }
        await activeSession.play()
      }
    }
  } catch (error) {
    await dispose()
    throw error
  }
}
