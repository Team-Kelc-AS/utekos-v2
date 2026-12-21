// Labels only. Never add parameters to the destination URL or change the ad cookies.
const groups = {
  facebook: ['facebook.com','fb.com','com.facebook.katana'],
  instagram: ['instagram.com','com.instagram.android'],
  google: ['google.com','google.no','com.google.android.googlequicksearchbox'],
  bing: ['bing.com'], yahoo: ['search.yahoo.com'], duckduckgo: ['duckduckgo.com'],
  brave: ['search.brave.com'], kvasir: ['kvasir.no'], ecosia: ['ecosia.org'],
  chatgpt: ['chatgpt.com','chat.openai.com','com.openai.chatgpt'],
  perplexity: ['perplexity.ai'], claude: ['claude.ai'], gemini: ['gemini.google.com'],
  snapchat: ['snapchat.com'], threads: ['threads.com','threads.net'],
  pinterest: ['pinterest.com','pinterest.no'], tiktok: ['tiktok.com'],
  youtube: ['youtube.com','youtu.be'], linkedin: ['linkedin.com','lnkd.in'],
  reddit: ['reddit.com'], x: ['x.com','t.co','twitter.com'],
  nbcc: ['nbocc.no','nbcc.no'], onsk: ['onsk.no','onskeskyen.no'],
  startsiden: ['startsiden.abcnyheter.no'], styreweb: ['styreweb.com'],
  ekerhovdfritid: ['ekerhovdfritid.no'], comfyrobe: ['comfyrobe.no'],
  aocr: ['aocr.org'], seranking: ['seranking.com'], cankun: ['crm.cankun-garment.com'],
  klarna: ['klarna.com'], internal: ['utekos.no']
}
const aliases = new Map(Object.entries({
  fb:'facebook', 'fb-sitelink':'facebook', ig:'instagram', th:'threads', an:'meta',
  newsletter:'email', nyhetsbrev:'email', email:'email', sms:'sms', meta:'meta'
}))
const clickSources = new Map(Object.entries({
  gclid:'google',gbraid:'google',wbraid:'google',dclid:'google',msclkid:'bing',
  fbclid:'meta',ttclid:'tiktok',epik:'pinterest',sccid:'snapchat',li_fat_id:'linkedin',
  twclid:'x', rdt_cid:'reddit', ctwa_clid:'meta', sc_click_id:'snapchat'
}))
const allowed = new Set([...Object.keys(groups),...aliases.values(),'unknown','other','referral'])
function hostname(host: string) {
  if (host === 'gemini.google.com') return 'gemini'
  return Object.entries(groups).find(([, domains]) =>
    domains.some(d => host === d || host.endsWith('.' + d)))?.[0]
}

export function sourceSignals(page: string, referrer = '', ids: Record<string, unknown> = {}) {
  const url = new URL(page)
  let ref = ''
  try { ref = new URL(referrer).hostname.toLowerCase() } catch { /* No visible referrer. */ }
  const from = ref ? hostname(ref) ?? 'referral' : 'unknown'
  const labels = new Set<string>()
  const clicks = new Set<string>()
  const media = new Set<string>()
  for (const [key, raw] of url.searchParams) {
    const value = raw.trim().toLowerCase()
    if (!value) continue
    const name = key.toLowerCase()
    const click = clickSources.get(name)
    if (click) clicks.add(click)
    if (name === 'utm_source') labels.add(aliases.get(value) ??
      (Object.hasOwn(groups,value) ? value : /^nbcc[ -]/.test(value) ? 'nbcc' : hostname(value) ?? 'other'))
    if (name === 'utm_medium') {
      media.add(/^(cpc|ppc|paid|paid_social|paidsocial|display)$/.test(value) ? 'paid_tag' :
        /^(email|nyhetsbrev|newsletter)$/.test(value) ? 'email' :
        /^(facebook|instagram|threads)_/.test(value) ? 'placement' :
        ['organic','social','referral','sms'].includes(value) ? value : 'other')
    }
  }
  // Preserve historical signals without treating them as this visit's origin.
  const carried = new Set<string>()
  for (const [key, value] of Object.entries(ids)) {
    const provider = clickSources.get(key)
    if (provider && value && !clicks.has(provider)) carried.add(provider)
  }
  const sources = new Set([...labels,...clicks])
  if (from !== 'internal' && from !== 'unknown') sources.add(from)
  if (media.has('email')) sources.add('email')
  if (media.has('sms')) sources.add('sms')
  if (!sources.size && from === 'internal') return null
  return { carried: [...carried].sort().join('+') || 'none', sources: [...sources].sort().join('+') || 'unknown', referrer: from,
    tagged: [...labels].sort().join('+') || 'none', clicks: [...clicks].sort().join('+') || 'none',
    medium: [...media].sort().join('+') || 'none' }
}

const mediaLabels = new Set(['paid_tag','placement','email','organic','social','referral','sms','none','other'])
const prefix = 'utekos:analytics:source:v1:'
const lifetime = 90 * 86400000

// Independent keys prevent simultaneous tabs and late acknowledgements replacing a touch.
// Local IDs never leave the device. Only bounded source categories go to Web Analytics.
export function journeyStep(storage: Storage, id: string, at: number, source: string, now = Date.now(), medium = 'none') {
  const valid = (s:string) => s.length <= 128 && s.split('+').every(v => allowed.has(v))
  const validMedium = (m:string) => m.length <= 80 && m.split('+').every(v => mediaLabels.has(v))
  if (!validMedium(medium) || !valid(source) || !Number.isFinite(at) || at < now-lifetime || at > now+60000) return null
  const key = prefix + id
  const history: {time:number;label:string;medium:string}[] = []
  for (let i = storage.length - 1; i >= 0; i--) {
    const k = storage.key(i)
    if (!k?.startsWith(prefix)) continue
    const [ts,label,priorMedium='none'] = (storage.getItem(k) ?? '').split('|')
    const time = Number(ts)
    if (!validMedium(priorMedium) || !label || !valid(label) || !Number.isFinite(time) || time < now-lifetime || time > now+60000) {
      storage.removeItem(k)
    } else if (time <= at) history.push({time,label,medium:priorMedium})
  }
  if (storage.getItem(key) !== null) return null
  storage.setItem(key, at+'|'+source+'|'+medium)
  history.sort((a,b)=>a.time-b.time)
  return { first: history[0]?.label ?? source, previous: history.at(-1)?.label ?? 'none',
    first_medium: history[0]?.medium ?? medium, previous_medium: history.at(-1)?.medium ?? 'none',
    previous_known: history.filter(h=>h.label!=='unknown').at(-1)?.label ?? 'none',
    step: history.length+1 }
}
