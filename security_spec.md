# CRONOCOMIC — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Zero Hidden Dates in Firestore**: Player hands, draw decks, and unrevealed historical years NEVER reside in Firestore. They live strictly on the authoritative Node.js server.
2. **Owner-Only Profile Isolation**: `/users/{userId}` can only be read, created, or updated by the verified user whose `request.auth.uid == userId`. No blanket list or cross-user read is allowed.
3. **Strict Room Ownership & Terminal Locking**: `/rooms/{roomCode}` must use a 6-character uppercase alphanumeric code (`^[A-Z0-9]{6}$`), must start in `LOBBY`, can only be updated while `existing().status != 'FINISHED'`, and restricts list/get queries strictly to `hostUid` or `participantUids`.
4. **Immutable Match Archives**: `/matchHistory/{matchId}` records can only be created, listed, read, or deleted by `ownerUid == request.auth.uid`, and can NEVER be updated after creation.
5. **Server Timestamps & Strict Key Allowlists**: Every document creation requires `createdAt == request.time`, every update requires `updatedAt == request.time`, and every write enforces exact `keys().hasAll(...) && keys().hasOnly(...)` plus `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Shadow Field Injection on Profile Create**: Creating `/users/u1` with extra ghost field `isAdmin: true`.
2. **Cross-User Profile Spoofing**: User `u2` attempting to read or create `/users/u1` with `uid: "u1"`.
3. **Unverified Email Write**: User with `email_verified: false` attempting to create `/users/u1`.
4. **Profile Immutable Field Mutation**: Owner updating `/users/u1` while modifying `createdAt` or `uid`.
5. **Resource Poisoning via Oversized Nickname**: Creating `/users/u1` with 200-char `nickname`.
6. **Invalid Room Code ID Poisoning**: Creating `/rooms/invalid_123456789` that fails `^[A-Z0-9]{6}$`.
7. **State Shortcutting on Room Create**: Creating `/rooms/ABC123` directly with `status: "FINISHED"`.
8. **Terminal State Violation on Room Update**: Host updating `/rooms/ABC123` after `status` is already `"FINISHED"`.
9. **Unauthorized Room Mutation**: Non-host participant changing `status` or `winnerNickname` on `/rooms/ABC123`.
10. **Bounded Array Overflow**: Updating `/rooms/ABC123` with 10 entries in `participantUids` (exceeds max 6).
11. **Match History Tampering**: Owner attempting to `update` an immutable `/matchHistory/m1` record.
12. **Blanket Query Scraping**: Signed-in user querying all `/matchHistory` or `/rooms` documents without owner/participant filter.
