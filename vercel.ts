import type { VercelConfig } from '@vercel/config/v1'

export const config: VercelConfig = {
  crons: [
    { path: '/api/cron/gavebevis', schedule: '*/2 * * * *' },
    { path: '/api/cron/catalog', schedule: '7 * * * *' },
    { path: '/api/cron/delivery-health', schedule: '* * * * *' }
  ],
  functions: {
    'src/app/api/ai-summary/route.ts': {
      supportsCancellation: true
    }
  },
  headers: [
    {
      source: '/__sgtm/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'no-store, max-age=0'
        },
        {
          key: 'CDN-Cache-Control',
          value: 'no-store'
        },
        {
          key: 'Vercel-CDN-Cache-Control',
          value: 'no-store'
        }
      ]
    }
  ],
  regions: ['arn1']
}
