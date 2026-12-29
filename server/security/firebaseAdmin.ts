import type { NextFunction, Request, Response } from 'express';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface VerifiedIdentity {
  uid: string;
  emailVerified: boolean;
}

export type TokenVerifier = (idToken: string) => Promise<VerifiedIdentity>;

export interface AuthenticatedRequest extends Request {
  authUser?: VerifiedIdentity | null;
}

let cachedAdminApp: App | null = null;
let cachedAdminConfigured: boolean | null = null;

export function parseServiceAccountJson(raw: string | undefined): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  if (!raw || !raw.trim()) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must be a JSON object.');
  }
  const obj = parsed as Record<string, unknown>;
  const projectId = typeof obj.project_id === 'string' ? obj.project_id.trim() : '';
  const clientEmail = typeof obj.client_email === 'string' ? obj.client_email.trim() : '';
  const privateKeyRaw = typeof obj.private_key === 'string' ? obj.private_key : '';
  const privateKey = privateKeyRaw.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_JSON is missing required fields (project_id, client_email, private_key).'
    );
  }
  return { projectId, clientEmail, privateKey };
}

export function getFirebaseAdminApp(): App | null {
  if (cachedAdminConfigured === false) return null;
  if (cachedAdminApp) return cachedAdminApp;

  const existing = getApps();
  if (existing.length > 0) {
    cachedAdminApp = existing[0];
    cachedAdminConfigured = true;
    return cachedAdminApp;
  }

  const creds = parseServiceAccountJson(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  if (!creds) {
    cachedAdminConfigured = false;
    return null;
  }

  cachedAdminApp = initializeApp({
    credential: cert({
      projectId: creds.projectId,
      clientEmail: creds.clientEmail,
      privateKey: creds.privateKey,
    }),
  });
  cachedAdminConfigured = true;
  return cachedAdminApp;
}

export function createDefaultTokenVerifier(): TokenVerifier {
  return async (idToken: string): Promise<VerifiedIdentity> => {
    const app = getFirebaseAdminApp();
    if (!app) {
      throw new Error('AUTH_NOT_CONFIGURED');
    }
    const checkRevoked = process.env.FIREBASE_CHECK_REVOKED === 'true';
    const decoded = await getAuth(app).verifyIdToken(idToken, checkRevoked);
    if (!decoded.uid || typeof decoded.uid !== 'string') {
      throw new Error('INVALID_TOKEN');
    }
    return {
      uid: decoded.uid,
      emailVerified: Boolean(decoded.email_verified),
    };
  };
}

function extractBearerToken(headerValue: string | undefined): {
  present: boolean;
  token: string | null;
} {
  if (headerValue === undefined) {
    return { present: false, token: null };
  }
  const trimmed = headerValue.trim();
  if (!trimmed) {
    return { present: true, token: null };
  }
  const match = /^Bearer\s+(\S+)$/i.exec(trimmed);
  if (!match || !match[1]) {
    return { present: true, token: null };
  }
  return { present: true, token: match[1] };
}

/**
 * Optional Firebase authentication middleware:
 * - No Authorization header => guest (req.authUser = null).
 * - Authorization header present => MUST be a valid Bearer Firebase ID token.
 *   Invalid/expired/malformed tokens return HTTP 401 and NEVER degrade to guest.
 */
export function createOptionalFirebaseAuth(verifier: TokenVerifier = createDefaultTokenVerifier()) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const { present, token } = extractBearerToken(req.headers.authorization);
    if (!present) {
      req.authUser = null;
      next();
      return;
    }
    if (!token) {
      res.status(401).json({ code: 'INVALID_AUTH_HEADER', message: 'Cabecera Authorization inválida.' });
      return;
    }
    try {
      req.authUser = await verifier(token);
      next();
    } catch {
      res.status(401).json({ code: 'INVALID_TOKEN', message: 'Token de autenticación inválido o expirado.' });
    }
  };
}

/**
 * Strict Firebase authentication middleware: requires a valid Bearer ID token.
 */
export function createRequireFirebaseAuth(verifier: TokenVerifier = createDefaultTokenVerifier()) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const { present, token } = extractBearerToken(req.headers.authorization);
    if (!present || !token) {
      res.status(401).json({ code: 'AUTH_REQUIRED', message: 'Autenticación requerida.' });
      return;
    }
    try {
      req.authUser = await verifier(token);
      next();
    } catch {
      res.status(401).json({ code: 'INVALID_TOKEN', message: 'Token de autenticación inválido o expirado.' });
    }
  };
}
