import { createClient } from '@ably/pubsub-device';
import { realtimeApi } from './api';

type PubSubClient = ReturnType<typeof createClient>;

let ablyClient: PubSubClient | null = null;

export function getAblyClient(): PubSubClient {
  if (ablyClient) {
    return ablyClient;
  }

  ablyClient = createClient({
    authCallback: async (_tokenParams, callback) => {
      try {
        const res = await realtimeApi.getAuthToken();
        const tokenReq =
          (res.data as Record<string, unknown>)?.tokenRequest || res.data;
        callback(null, tokenReq as never);
      } catch (err) {
        callback(err instanceof Error ? err.message : 'Ably auth failed', null);
      }
    },
  });

  return ablyClient;
}

export async function refreshAblyAuth() {
  if (!ablyClient) return;
  try {
    await ablyClient.auth.authorize();
  } catch {
    // Ignore transient re-auth errors
  }
}

export function closeAblyClient() {
  if (ablyClient) {
    ablyClient.close();
    ablyClient = null;
  }
}
