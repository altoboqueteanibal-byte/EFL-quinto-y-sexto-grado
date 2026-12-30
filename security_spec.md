# Security Specification for MEDUCA EFL Lesson Planner

## 1. Data Invariants
1. **Private Teacher Ownership**: A user document at `/users/{userId}` can only be read or written by the authenticated user whose `request.auth.uid == userId`.
2. **Subcollection Inheritance**: Custom scenarios under `/users/{userId}/customScenarios/{scenarioId}` can only be read or written by the authenticated teacher whose `request.auth.uid == userId`.
3. **No Cross-User Access**: Unauthenticated users or other teachers cannot list, view, modify, or delete another teacher's profile, settings, or custom lessons.
4. **Id Integrity**: Document ID and owner `userId` must match `request.auth.uid`.

## 2. The Dirty Dozen Payloads (Negative Tests)
1. Unauthenticated read of `/users/{userA}` -> PERMISSION_DENIED
2. Unauthenticated write to `/users/{userA}` -> PERMISSION_DENIED
3. User B attempting to read `/users/{userA}` -> PERMISSION_DENIED
4. User B attempting to overwrite `/users/{userA}` -> PERMISSION_DENIED
5. User A writing to `/users/{userA}` with spoofed email of another teacher -> PERMISSION_DENIED
6. User B attempting to list `/users/{userA}/customScenarios` -> PERMISSION_DENIED
7. User B attempting to delete `/users/{userA}/customScenarios/{scen1}` -> PERMISSION_DENIED
8. User A injecting a 2MB payload or huge string into `schoolName` -> PERMISSION_DENIED
9. User A writing to `/users/{userA}/customScenarios/{scen1}` with `userId: "userB"` -> PERMISSION_DENIED
10. Malformed ID containing path traversal characters in `scenarioId` -> PERMISSION_DENIED
11. Blanket unauthenticated query across all users -> PERMISSION_DENIED
12. Catch-all fallback read on root or non-existent collection -> PERMISSION_DENIED

## 3. Security Assertions & Test Runner
All operations strictly gated by `request.auth.uid == userId` and hardened schema validation helpers.
