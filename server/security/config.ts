export interface SecurityConfig {
  isProd: boolean;
  appUrl: string | null;
  allowedOrigins: Set<string>;
  trustProxy: number | boolean;
  maxWsPayloadBytes: number;
  maxWsConnections: number;
  maxWsConnectionsPerIp: number;
  wsRateLimitMaxMessages: number;
  wsRateLimitWindowMs: number;
  wsAuthTimeoutMs: number;
  wsHeartbeatIntervalMs: number;
  wsTicketTtlMs: number;
  wsHandshakeTimeoutMs: number;
  actionIdMaxEntries: number;
  actionIdTtlMs: number;
  rateLimitWindowMs: number;
  rateLimitCreateRoomMax: number;
  rateLimitJoinRoomMax: number;
  rateLimitSessionMax: number;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeOrigin(origin: string): string | null {
  const trimmed = origin.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

export function loadSecurityConfig(
  overrides: Partial<SecurityConfig> = {},
  env: NodeJS.ProcessEnv = process.env
): SecurityConfig {
  const isProd = overrides.isProd ?? env.NODE_ENV === 'production';
  const appUrlRaw = env.APP_URL?.trim() || null;
  const appUrl = appUrlRaw ? normalizeOrigin(appUrlRaw) : null;

  const allowedOrigins = new Set<string>();
  const envOrigins = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(normalizeOrigin)
    .filter((o): o is string => Boolean(o));
  for (const origin of envOrigins) {
    allowedOrigins.add(origin);
  }
  if (appUrl) {
    allowedOrigins.add(appUrl);
  }
  if (!isProd && allowedOrigins.size === 0) {
    allowedOrigins.add('http://localhost:3000');
    allowedOrigins.add('http://127.0.0.1:3000');
  }

  return {
    isProd,
    appUrl,
    allowedOrigins: overrides.allowedOrigins ?? allowedOrigins,
    trustProxy: overrides.trustProxy ?? (isProd ? 1 : false),
    maxWsPayloadBytes: overrides.maxWsPayloadBytes ?? parsePositiveInt(env.MAX_WS_PAYLOAD_BYTES, 8192),
    maxWsConnections: overrides.maxWsConnections ?? parsePositiveInt(env.MAX_WS_CONNECTIONS, 1000),
    maxWsConnectionsPerIp:
      overrides.maxWsConnectionsPerIp ?? parsePositiveInt(env.MAX_WS_CONNECTIONS_PER_IP, 20),
    wsRateLimitMaxMessages:
      overrides.wsRateLimitMaxMessages ?? parsePositiveInt(env.WS_RATE_LIMIT_MAX_MESSAGES, 30),
    wsRateLimitWindowMs:
      overrides.wsRateLimitWindowMs ?? parsePositiveInt(env.WS_RATE_LIMIT_WINDOW_MS, 10_000),
    wsAuthTimeoutMs:
      overrides.wsAuthTimeoutMs ?? parsePositiveInt(env.WS_AUTH_TIMEOUT_MS, 10_000),
    wsHeartbeatIntervalMs:
      overrides.wsHeartbeatIntervalMs ?? parsePositiveInt(env.WS_HEARTBEAT_INTERVAL_MS, 30_000),
    wsTicketTtlMs: overrides.wsTicketTtlMs ?? parsePositiveInt(env.WS_TICKET_TTL_MS, 30_000),
    wsHandshakeTimeoutMs:
      overrides.wsHandshakeTimeoutMs ?? parsePositiveInt(env.WS_HANDSHAKE_TIMEOUT_MS, 10_000),
    actionIdMaxEntries:
      overrides.actionIdMaxEntries ?? parsePositiveInt(env.ACTION_ID_MAX_ENTRIES, 512),
    actionIdTtlMs:
      overrides.actionIdTtlMs ?? parsePositiveInt(env.ACTION_ID_TTL_MS, 60 * 60 * 1000),
    rateLimitWindowMs:
      overrides.rateLimitWindowMs ?? parsePositiveInt(env.RATE_LIMIT_WINDOW_MS, 60_000),
    rateLimitCreateRoomMax:
      overrides.rateLimitCreateRoomMax ?? parsePositiveInt(env.RATE_LIMIT_CREATE_ROOM_MAX, 20),
    rateLimitJoinRoomMax:
      overrides.rateLimitJoinRoomMax ?? parsePositiveInt(env.RATE_LIMIT_JOIN_ROOM_MAX, 40),
    rateLimitSessionMax:
      overrides.rateLimitSessionMax ?? parsePositiveInt(env.RATE_LIMIT_SESSION_MAX, 60),
  };
}

export function isOriginAllowed(
  originHeader: string | undefined,
  config: Pick<SecurityConfig, 'allowedOrigins' | 'isProd'>
): boolean {
  if (!originHeader) {
    // Allow missing Origin only in non-production (e.g. local CLI/node tests).
    // In production browsers always send Origin on WebSocket upgrades.
    return !config.isProd;
  }
  const normalized = normalizeOrigin(originHeader);
  if (!normalized) return false;
  if (config.allowedOrigins.has(normalized)) return true;
  if (!config.isProd) {
    // Permit any localhost / 127.0.0.1 ephemeral port in non-production tests and dev
    try {
      const parsed = new URL(normalized);
      if (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}
