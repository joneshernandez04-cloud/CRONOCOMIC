/**
 * Bounded, TTL-expiring action ID ledger preventing unbounded memory growth
 * while preserving idempotency and never silently evicting active/recent action IDs.
 */
export class ActionIdLedger {
  private readonly entries = new Map<string, number>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private readonly now: () => number;

  constructor(options: { maxEntries?: number; ttlMs?: number; now?: () => number } = {}) {
    this.maxEntries = options.maxEntries ?? 512;
    this.ttlMs = options.ttlMs ?? 60 * 60 * 1000;
    this.now = options.now ?? Date.now;
  }

  public purgeExpired(ts: number = this.now()): number {
    let removed = 0;
    for (const [id, expiresAt] of this.entries) {
      if (expiresAt <= ts) {
        this.entries.delete(id);
        removed += 1;
      }
    }
    return removed;
  }

  public has(actionId: string): boolean {
    const ts = this.now();
    const expiresAt = this.entries.get(actionId);
    if (expiresAt === undefined) return false;
    if (expiresAt <= ts) {
      this.entries.delete(actionId);
      return false;
    }
    return true;
  }

  /**
   * Attempts to record an actionId.
   * Returns false if the ledger is at capacity with non-expired entries (fail-closed).
   */
  public tryAdd(actionId: string): boolean {
    const ts = this.now();
    if (this.has(actionId)) return true;
    if (this.entries.size >= this.maxEntries) {
      this.purgeExpired(ts);
      if (this.entries.size >= this.maxEntries) {
        return false;
      }
    }
    this.entries.set(actionId, ts + this.ttlMs);
    return true;
  }

  public get size(): number {
    return this.entries.size;
  }
}
