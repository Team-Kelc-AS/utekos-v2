import { metric } from '@vercel/functions'

/**
 * Custom Metrics carry no environment dimension, so data points from preview
 * deployments cannot be told apart from production once stored. Drop them here.
 * Custom environments also report VERCEL_ENV as `preview`.
 */
export const productionMetric: typeof metric = (name, value, attributes) => {
  const environment = process.env.VERCEL_ENV
  if (environment === 'preview' || environment === 'development') return
  metric(name, value, attributes)
}
