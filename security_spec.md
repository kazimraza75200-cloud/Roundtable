# Security Specification — Fatmiyah Roundtable Diniyat Classes

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied for all reads and writes.
2. **Verified Admin Gate**: Official content (`classes`, `announcements`, `public_lineup`, `settings`) can only be created, updated, or deleted by verified administrators (`email_verified == true` and either bootstrapped owner email `kazimraza75200@gmail.com` or an existing `/admins/{uid}` document).
3. **No Client-Writable Admin Registry**: `/admins/{adminUid}` cannot be created, updated, or deleted from client SDKs.
4. **PII Isolation (Split Collection)**: `/registrations/{registrationId}` contains guardian phone numbers and emails. Public visitors cannot read or list `/registrations`. Only the submitting owner (`resource.data.ownerUid == request.auth.uid`) or a verified administrator can read or list matching registrations. Public recitation schedules live separately in `/public_lineup/{entryId}` with zero contact PII.
5. **Anti-Update-Gap & Strict Keys**: Every write validates exact allowed keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), strict types, length bounds, enum allowlists, and `request.time` server timestamps.
6. **Immutable Ownership & Terminal Locking**: `ownerUid`, `createdBy`, and `createdAt` cannot be changed after creation. Once a registration reaches `Completed` or `Withdrawn`, non-admin owners cannot mutate it.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof**: User with matching email but `email_verified: false` tries to create `/classes/cls1` -> **DENIED**.
2. **Self-Assigned Admin Record**: Signed-in user attempts `setDoc('/admins/' + uid, { role: 'admin', email: 'x@y.com' })` -> **DENIED**.
3. **Shadow Field Injection on Registration**: Applicant includes `{ ..., isVerified: true }` when creating `/registrations/reg1` -> **DENIED**.
4. **Self-Approved Registration**: Applicant creates `/registrations/reg1` with `{ ..., status: 'Confirmed' }` -> **DENIED**.
5. **Identity Spoofing on Registration**: Applicant sets `ownerUid` to another user's UID -> **DENIED**.
6. **PII Blanket Read**: Signed-in non-admin tries to `get('/registrations/otherReg')` -> **DENIED**.
7. **PII Unfiltered List Scrape**: Non-admin runs `collection('registrations')` without `where('ownerUid', '==', uid)` -> **DENIED**.
8. **Backdated Timestamp Poisoning**: User supplies a hardcoded past date for `createdAt` instead of `serverTimestamp()` -> **DENIED**.
9. **Oversized Document ID Poisoning**: Request targets a 200-char or special-character document ID -> **DENIED**.
10. **Value Poisoning on Update**: Owner updates `status` to `'Confirmed'` or `pieceTitle` to a 5,000-char string -> **DENIED**.
11. **Terminal State Bypass**: Owner attempts to modify a registration whose status is already `'Completed'` -> **DENIED**.
12. **Public Lineup Tampering**: Non-admin attempts to create or delete `/public_lineup/entry1` -> **DENIED**.
