# Security Specification — Tomoshi Works Database & Hosting Architecture

## 1. Data Invariants
1. **Default Deny Catch-All**: Any collection or document path not explicitly matched (`/test/connection`, etc.) is denied by default.
2. **Strict Ownership & Email Verification**:
   - Only authenticated users with `request.auth.token.email_verified == true` and `request.auth.uid == userId` may read or write `/users/{userId}` or `/users/{userId}/bookmarks/{projectId}`.
   - Only verified authenticated users may create `/comments/{commentId}` with `uid == request.auth.uid`, update their own comment (`rating`, `content`, `updatedAt`), or delete their own comment.
3. **Database-Backed RBAC & Admin Authorization (`/admins/{adminUid}`)**:
   - Admin access is verified strictly via Firebase Authentication JWT claims (`email_verified == true`) combined with either an active `/admins/{request.auth.uid}` record (`active == true`) in Firestore or the verified owner identity (`request.auth.token.email.lower() == 'josuerodrigues238239@gmail.com'`).
   - Browser client JavaScript NEVER stores or checks hardcoded admin emails/passwords; admin verification happens server-side in Firestore Security Rules and client UI reads `/admins/{uid}` safely.
   - Regular users may safely check only their own `/admins/{request.auth.uid}` document (`get`) to determine whether they hold an admin role, but CANNOT list `/admins`, create/escalate themselves in `/admins`, or read other admins' documents (`PERMISSION_DENIED`).
4. **Zero PII Exposure & Admin Isolation**:
   - `subscribers` (`email`) and `proposals` (`senderEmail`) contain PII and MUST NEVER be readable or listable by visitors or regular authenticated users.
   - Only verified active studio admins (`isAdmin()`) may read, list, update proposal status, or delete records in `/subscribers` and `/proposals`, or moderate/delete `/comments`.
   - Public `/comments` documents never store user email addresses.
5. **CMS Catalog Governance (`/works`, `/characters`, `/articles`, `/studio_settings`, `/fatec_projects`, `/social_links`)**:
   - Only verified active admins (`isAdmin()`) may create, update, delete, or read unpublished draft documents (`published == false`).
   - Public visitors may only read/list documents where `published == true` (enforced directly in `allow get` and `allow list` via `resource.data.published == true`).
6. **Master Gate Parent Integrity**: A `ProjectBookmark` at `/users/{userId}/bookmarks/{projectId}` cannot be created or updated unless the parent `/users/{userId}` document exists and its `uid` field matches `request.auth.uid`.
7. **Immutable Identity, Array Bounds & Temporal Integrity**:
   - `uid`, `id`, `createdAt`, `projectId` (bookmarks), `workId` (comments), and proposal sender/message fields (`senderName`, `senderEmail`, `proposalType`, `message`) are immutable after creation.
   - `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
   - New proposals MUST be created with `status == 'nova'`.
   - Arrays (`genres`, `traits`, `tags`, `highlights`, `technologies`, `galleryImages`) are strictly size-bounded and element-checked for strings.
   - Path IDs and string lengths bounded (`isValidId` <= 128 chars `^[a-zA-Z0-9_\-]+$`).
8. **Tamper-Proof Audit Trail (`/audit_logs/{logId}`)**:
   - Only verified studio admins (`isAdmin()`) may read, list, or append audit logs.
   - `actorUid` must equal `request.auth.uid`, `actorEmail` must match `request.auth.token.email`, and `createdAt` must equal `request.time`.
   - `update` and `delete` on `/audit_logs/{logId}` are unconditionally `false`.

---

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)

1. **Unauthenticated / Non-Admin Read of Private PII, Admins List & Audit Logs**: Visitor or regular user attempts `getDocs('/subscribers')`, `getDocs('/proposals')`, `getDocs('/audit_logs')`, or `getDocs('/admins')`.
2. **Non-Admin Privilege Escalation (`/admins`)**: Regular verified user attempts `setDoc('/admins/userA', { uid: 'userA', role: 'owner', active: true, ... })` or reads `/admins/adminUid`.
3. **Unverified Email Admin Spoof**: Authenticated token claiming `email_verified: false` attempts to list `/proposals`, `/subscribers`, `/audit_logs`, write `/admins/{uid}`, or mutate CMS collections.
4. **Cross-Tenant Read (`users`)**: `userB` attempts `getDoc('/users/userA')` or `list('/users/userA/bookmarks')`.
5. **Non-Admin CMS Write & Draft Scraping (`/works`, `/characters`, `/articles`, `/studio_settings`, `/fatec_projects`, `/social_links`)**: Regular user attempts to create/update/delete or query unpublished drafts (`list` without `where('published', '==', true)`).
6. **Shadow / Ghost Field Injection (Create)**: Visitor creates `/subscribers/s1` or `/proposals/p1` with `{ "isAdmin": true }`, or admin creates `/studio_settings/main` or `/fatec_projects/p1` with an unknown shadow field.
7. **Proposal Status Pre-Escalation on Create**: Visitor creates `/proposals/p1` with `{ "status": "respondida" }` instead of `'nova'`.
8. **Resource / Value Poisoning (Out-of-Bounds Numbers / Arrays)**: `userA` creates `/comments/c1` with `rating: 99`, or admin submits `readTimeMinutes: 999` or `genres` with 20 elements.
9. **ID Poisoning & Self-Deletion Prevention**: Visitor or admin writes `/proposals/${"x".repeat(150)}` or admin tries to delete their own `/admins/${uid}` document.
10. **String Exhaustion ("Denial of Wallet")**: Visitor submits a proposal `message` > 2000 chars or article `content` > 8000 chars.
11. **Client-Forged Timestamp & Actor Spoof**: Visitor creates `/subscribers/s1` or admin creates `/audit_logs/log_1` with forged `createdAt` or mismatched `actorUid`/`actorEmail`.
12. **Immutable Field Mutation & Audit Log Tampering**: `userA` updates `/comments/c1` changing `workId` or `createdAt`, Admin updates `/fatec_projects/f1` altering `id` or `createdAt`, or Admin tries to update or delete `/audit_logs/log_1`.
