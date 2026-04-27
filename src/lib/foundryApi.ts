import type { FoundryActor, FoundrySettings } from '@/types';

const BASE = 'https://api.foundryrestapi.com';

export function loadSettings(): FoundrySettings {
  return {
    apiKey:   localStorage.getItem('fvtt_api_key')   ?? '',
    clientId: localStorage.getItem('fvtt_client_id') ?? '',
  };
}

export function saveSettings(s: FoundrySettings) {
  localStorage.setItem('fvtt_api_key',   s.apiKey);
  localStorage.setItem('fvtt_client_id', s.clientId);
}

async function get<T>(path: string, settings: FoundrySettings, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(BASE + path);
  if (settings.clientId) url.searchParams.set('clientId', settings.clientId);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), {
    headers: { 'x-api-key': settings.apiKey },
  });
  if (!res.ok) throw new Error(`Foundry API ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

export async function fetchActors(settings: FoundrySettings): Promise<FoundryActor[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await get<any>('/structure', settings, { types: 'Actor' });
  const raw: FoundryActor[] = data?.Actor ?? data?.data?.Actor ?? data?.actors ?? data?.data?.actors ?? [];
  return raw.filter(a => !a.type || a.type === 'character');
}

export async function fetchActorDetails(settings: FoundrySettings, actorUuid: string): Promise<unknown> {
  return get('/dnd5e/get-actor-details', settings, {
    actorUuid,
    details: JSON.stringify(['items', 'resources']),
  });
}

export async function testConnection(settings: FoundrySettings): Promise<string> {
  const data = await get<{ clients?: { id: string; name: string }[] }>('/clients', settings);
  const clients = data.clients ?? [];
  if (clients.length === 0) return 'Connected — no worlds online';
  return `Connected — ${clients.map(c => c.name).join(', ')}`;
}
