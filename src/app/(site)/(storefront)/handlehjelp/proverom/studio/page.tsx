import { notFound } from 'next/navigation'
import { studioEnabled } from '@/lib/snapStudio'
import { LensStudio } from './LensStudio'

export const metadata = { title: 'Lens Studio-test | Utekos', robots: { index: false, follow: false } }

export default function StudioPage() {
  if (!studioEnabled) notFound()
  return <LensStudio configured={Boolean(process.env.SNAP_LOGIN_KIT_STAGING_CLIENT_ID?.trim())} />
}
