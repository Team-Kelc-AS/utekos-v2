import 'server-only'
import { BlockList, isIP } from 'node:net'

/**
 * Routes originated by AS32934, which Meta documents as its crawler addresses:
 * https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
 * Same lists as `metaCrawlerTraffic.ts` in utekos-tracking-backend, which keeps
 * these visits away from server-side delivery. Update both together.
 */
export const META_NETWORK_IPV4_RANGES = [
  '31.13.24.0/21',
  '31.13.64.0/18',
  '45.64.40.0/22',
  '57.141.0.0/19',
  '57.141.32.0/23',
  '57.144.0.0/14',
  '66.220.144.0/20',
  '69.63.176.0/20',
  '69.171.224.0/19',
  '74.119.76.0/22',
  '102.132.96.0/20',
  '103.4.96.0/22',
  '129.134.0.0/16',
  '147.75.208.0/20',
  '157.240.0.0/16',
  '163.70.128.0/17',
  '163.77.128.0/17',
  '173.252.64.0/18',
  '179.60.192.0/22',
  '185.60.216.0/22',
  '185.89.216.0/22',
  '204.15.20.0/22'
] as const

export const META_NETWORK_IPV6_RANGES = [
  '2401:db00::/32',
  '2620:0:1c00::/40',
  '2803:6080::/29',
  '2a03:2880::/31',
  '2a03:2887:ff2c::/47',
  '2a03:83e0::/30',
  '2a10:f781:10:cee0::/64'
] as const

const metaNetwork = new BlockList()
for (const range of META_NETWORK_IPV4_RANGES) {
  const [address, prefix] = range.split('/')
  metaNetwork.addSubnet(address!, Number(prefix), 'ipv4')
}
for (const range of META_NETWORK_IPV6_RANGES) {
  const [address, prefix] = range.split('/')
  metaNetwork.addSubnet(address!, Number(prefix), 'ipv6')
}

export function isMetaNetworkIp(ip: string | null | undefined): boolean {
  if (!ip) return false
  const family = isIP(ip)
  if (family === 4) return metaNetwork.check(ip, 'ipv4')
  if (family === 6) return metaNetwork.check(ip, 'ipv6')
  return false
}
