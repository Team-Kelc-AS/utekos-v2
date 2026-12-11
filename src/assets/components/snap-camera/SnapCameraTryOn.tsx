'use client'

import { useEffect, useRef, useState } from 'react'
import type { CameraFacing, SnapCameraConfig, SnapCameraHandle, StudioConnection } from './snapCameraSession'

type Status = 'idle' | 'loading' | 'running' | 'denied' | 'no-camera' | 'unsupported' | 'terms' | 'unavailable' | 'error'

const button =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75dbd3] disabled:opacity-40'
const primaryButton = `${button} border-[#e35205] bg-[#e35205] text-white`

const messages: Record<Exclude<Status, 'idle' | 'loading' | 'running'>, string> = {
  denied: 'Nettleseren fikk ikke bruke kameraet. Gi tilgang i nettleserinnstillingene og prøv igjen.',
  'no-camera': 'Fant ikke noe kamera på denne enheten.',
  unsupported: 'Kameraeffekten støttes ikke i denne nettleseren eller på denne enheten.',
  terms: 'Effekten starter bare når Snaps vilkår er godtatt. Du kan prøve igjen når du vil.',
  unavailable: 'TechDown-effekten er ikke tilgjengelig ennå. Du kan prøve plagget i 3D ovenfor.',
  error: 'Kameraeffekten kunne ikke startes akkurat nå. Prøv igjen senere.'
}

function readConfig(): SnapCameraConfig | null {
  const apiToken = process.env.NEXT_PUBLIC_SNAP_CAMERA_KIT_API_TOKEN?.trim()
  const lensGroupId = process.env.NEXT_PUBLIC_SNAP_CAMERA_KIT_LENS_GROUP_ID?.trim()
  const lensId = process.env.NEXT_PUBLIC_SNAP_CAMERA_KIT_LENS_ID?.trim()
  return apiToken ? { apiToken, lensGroupId, lensId } : null
}

function statusFromError(error: unknown): Status | null {
  const name = error instanceof Error || error instanceof DOMException ? error.name : ''
  switch (name) {
    case 'LensUnavailable':
      return 'unavailable'
    case 'NotAllowedError':
    case 'SecurityError':
      return 'denied'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'no-camera'
    case 'PlatformNotSupportedError':
    case 'WebGLError':
      return 'unsupported'
    case 'LegalError':
      return 'terms'
    default:
      return 'error'
  }
}

export function SnapCameraTryOn({ studio }: { studio?: StudioConnection } = {}) {
  const [config] = useState(readConfig)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const handleRef = useRef<SnapCameraHandle | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [facing, setFacing] = useState<CameraFacing>('environment')
  const [cameraIds, setCameraIds] = useState<string[]>([])
  const [switching, setSwitching] = useState(false)

  useEffect(
    () => () => {
      abortRef.current?.abort()
      void handleRef.current?.dispose()
      handleRef.current = null
    },
    []
  )

  useEffect(() => {
    if (status !== 'running') return
    const media = navigator.mediaDevices
    if (!media?.enumerateDevices) return
    let current = true
    const update = () => {
      void media.enumerateDevices().then(devices => {
        if (current) setCameraIds(devices.filter(d => d.kind === 'videoinput' && d.deviceId).map(d => d.deviceId))
      }, () => {
        if (current) setCameraIds([])
      })
    }
    update()
    media.addEventListener('devicechange', update)
    return () => {
      current = false
      media.removeEventListener('devicechange', update)
    }
  }, [status])

  if (!config) return studio ? <p role="status">Camera Kit mangler et API-token i preview.</p> : null
  if (!studio && !config.lensGroupId) return null

  const stop = async () => {
    abortRef.current?.abort()
    abortRef.current = null
    const handle = handleRef.current
    handleRef.current = null
    setStatus('idle')
    await handle?.dispose()
  }

  const start = async () => {
    const canvas = canvasRef.current
    if (!canvas || status === 'loading') return
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }
    const controller = new AbortController()
    abortRef.current = controller
    setCameraIds([])
    setStatus('loading')
    try {
      const { startSnapCamera } = await import('./snapCameraSession')
      const handle = await startSnapCamera(canvas, config, {
        facing,
        signal: controller.signal,
        studio,
        onLensError: () => {
          if (controller.signal.aborted) return
          void stop()
          setStatus('error')
        }
      })
      if (controller.signal.aborted) {
        await handle.dispose()
        return
      }
      handleRef.current = handle
      setStatus('running')
    } catch (error) {
      if (controller.signal.aborted) return
      const next = statusFromError(error)
      if (next) setStatus(next)
    }
  }

  const flip = async () => {
    const handle = handleRef.current
    if (!handle || switching) return
    const controller = abortRef.current
    const next: CameraFacing = facing === 'user' ? 'environment' : 'user'
    setSwitching(true)
    try {
      await handle.switchCamera(next, cameraIds)
      if (handleRef.current === handle) setFacing(next)
    } catch (error) {
      if (controller?.signal.aborted || handleRef.current !== handle) return
      await stop()
      const failed = statusFromError(error)
      if (failed) setStatus(failed)
    } finally {
      setSwitching(false)
    }
  }

  const running = status === 'running'
  const message = status in messages ? messages[status as keyof typeof messages] : null

  return (
    <section
      aria-labelledby="snap-kamera-heading"
      className="my-10 overflow-hidden rounded-2xl border border-white/20 bg-[linear-gradient(135deg,#193e3a,#071e20)] text-[#f0eee9]"
    >
      <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="p-5 sm:p-8">
          <h2 id="snap-kamera-heading" className="mt-0 text-2xl font-extrabold">
            TechDown Camera
          </h2>
          <p>
            Se TechDown™ i omgivelsene dine med Snap Camera Kit. På mobil fungerer det best med bakkameraet rettet mot gulvet.
          </p>
          <ul className="my-4 grid gap-1 pl-5 text-sm">
            <li>Kameraet starter først når du trykker på knappen.</li>
            <li>Snap kan be deg om å godta vilkårene før effekten vises.</li>
            <li>Utekos tar ikke opp eller lagrer bilder fra kameraet.</li>
          </ul>
          <div className="flex flex-wrap gap-2">
            {running ?
              <>
                <button type="button" className={button} onClick={() => void stop()}>
                  Stopp kamera
                </button>
                {cameraIds.length > 1 && <button type="button" className={button} onClick={() => void flip()} disabled={switching}>
                  Bytt kamera
                </button>}
              </>
            : status === 'loading' ?
              <button type="button" className={button} onClick={() => void stop()}>
                Avbryt
              </button>
            : <button type="button" className={primaryButton} onClick={() => void start()}>
                Start kamera
              </button>
            }
          </div>
          <p className="mb-0 min-h-6 text-sm" role="status" aria-live="polite">
            {message ??
              (running ? 'Kameraet er på.'
              : status === 'loading' ? 'Starter kameraet. Godta kameratilgang hvis nettleseren spør.'
              : '')}
          </p>
        </div>
        <div className="relative aspect-[3/4] max-h-[36rem] w-full bg-[radial-gradient(ellipse_at_center,#21534f,#071b1d)] md:aspect-auto md:min-h-[28rem]">
          <canvas
            ref={canvasRef}
            aria-label="Kamerabilde med TechDown-effekt"
            className={`absolute inset-0 size-full object-contain ${running ? '' : 'invisible'}`}
          />
          {!running && (
            <div className="absolute inset-0 grid place-content-center p-6 text-center text-sm text-[#f0eee9]/80">
              {status === 'loading' ? 'Laster kameraeffekten …' : 'Kamerabildet vises her.'}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
