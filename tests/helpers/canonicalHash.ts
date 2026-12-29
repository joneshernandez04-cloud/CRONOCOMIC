import crypto from 'node:crypto';
import fs from 'node:fs';

/**
 * Computes a platform-independent SHA-256 hash for UTF-8 text content by normalizing
 * Windows CRLF line endings to LF without altering spaces, comments, or logical content.
 */
export function sha256CanonicalTextString(content: string): string {
  const normalized = content.replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex');
}

export function sha256CanonicalText(filePath: string): string {
  return sha256CanonicalTextString(fs.readFileSync(filePath, 'utf8'));
}

/**
 * Exact byte-for-byte SHA-256 for binary assets (JPG, WebP, PNG, etc.).
 * Never normalizes line endings.
 */
export function sha256ExactBytes(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}
