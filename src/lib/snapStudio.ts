import 'server-only'

export const studioPath = '/handlehjelp/proverom/studio'
export const studioApi = '/api/snap-studio'
export const studioEnabled = process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development'
