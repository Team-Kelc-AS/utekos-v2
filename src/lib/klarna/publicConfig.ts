export type KlarnaPublicConfig = {
  network?: boolean;
  networkPayments?: boolean;
  client_id: string;
  environment: 'production' | 'playground';
};

export function isKlarnaPublicConfig(value: unknown): value is KlarnaPublicConfig {
  if (!value || typeof value !== 'object' || !('client_id' in value) ||
      typeof value.client_id !== 'string' || !('environment' in value)) return false;
  if (value.environment === 'playground') return /^klarna_test_client_\S+$/.test(value.client_id);
  return value.environment === 'production' && /^klarna_live_client_\S+$/.test(value.client_id);
}
