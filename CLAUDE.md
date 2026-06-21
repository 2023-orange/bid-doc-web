# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Vue 3 + TypeScript frontend for a document management system with department, user, role, and folder management. Backend is Spring Boot with Sa-Token authentication running on localhost:8080.

## Development Commands

```bash
# Install dependencies
pnpm install

# Start dev server (http://localhost:5173)
pnpm dev

# Type check
vue-tsc -b

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## Required Working Protocol

Before making code changes:
- Read this `CLAUDE.md` first, then read the relevant files in `docs/`.
- For API or backend-aligned work, check `docs/api-doc-frontend.md` before changing frontend types or request functions.
- For larger tasks, summarize the current understanding, affected modules, and implementation plan before editing.

While coding:
- Follow the existing Vue 3 + TypeScript + Element Plus patterns in this repository.
- Keep TypeScript DTOs aligned with backend Java DTOs. If the backend returns a new field name, enum value, status code, or ID type, update the matching files in `src/types/`, `src/api/`, constants, and affected views together.
- Add comments only where they clarify non-obvious business rules, backend compatibility, permission logic, or complex UI state. Avoid comments that merely restate the code.
- Preserve existing behavior unless the task explicitly asks to change it.

After code changes:
- Run `pnpm build` before reporting completion. If a narrower check is added later, run that too, but the production build remains the default final gate.
- For UI-visible changes, use the available MCP browser tools to run the app, inspect the changed page or workflow, and check for console/network errors.
- If MCP/browser verification cannot run because the backend, account, permission, or tool is unavailable, state exactly what was not verified and why.
- Report the commands/tools used and the actual result. Do not say a task is done without fresh verification.

## Persistent Project Memory

This file is the long-term working memory for Claude Code in this repository.

- When the user gives a reusable rule, project convention, backend constraint, verification requirement, or recurring pitfall, update this file with a concise durable note.
- Keep durable rules here; keep one-off task details in normal task notes or docs.
- If `docs/` conflicts with actual code, inspect both and explain the mismatch before changing behavior.
- If frontend work reveals a backend contract issue, missing endpoint, inconsistent DTO, unclear permission rule, or inefficient response shape, include a "Backend follow-up" section in the final response with the suggested backend change.
- Prefer improving this file incrementally rather than creating scattered instruction files.

## Backend Integration

**API Proxy**: Vite proxies `/api` to `http://localhost:8080`. Frontend code calls `/v1/auth/login`, which becomes `/api/v1/auth/login` in the browser.

**Authentication**: Backend uses Sa-Token. All authenticated requests require `Authorization: <token>` header. The login response returns the raw token without a `Bearer` prefix; store and send it unchanged. Token is stored in localStorage (key: `BID_DOC_TOKEN`) or sessionStorage based on "Remember Me" preference.

**Response Format**: All backend responses follow this structure:
```typescript
interface ApiResponse<T> {
  code: number      // 0 = success
  message: string
  data: T
  timestamp: string
}
```

**Critical Error Codes**:
- `4011001`: Auth failed → clear token, redirect to `/login`
- `4031001`, `4032001`: Permission denied → redirect to `/403`

**ID Serialization**: Backend serializes all `Long` types as strings to avoid JavaScript precision loss. All IDs in frontend types are `string`, not `number`.

## Architecture

**State Management**: Pinia store at `src/stores/auth.ts` holds current user, token, and role codes. Call `setAuth()` after login, `clearAuth()` on logout.

**Router Guards**: `src/router/guards.ts` handles:
- Redirect to `/login` if not authenticated
- Redirect to `/dashboard` if authenticated user visits `/login`
- Role-based route protection (e.g., `/system/departments` requires `SUPER_ADMIN` or `DEPT_MANAGER`)
- Redirect to `/403` if user lacks required role

**Request Layer**: `src/api/request.ts` is an Axios instance that:
- Automatically injects `Authorization` header from token storage
- Unwraps `ApiResponse<T>` and returns only `data`
- Handles error codes globally (auth failures, permission denials)
- Shows error messages via Element Plus

**Role System**: Four roles defined in `src/constants/role.ts`:
- `SUPER_ADMIN`: Full system access
- `FOLDER_ADMIN`: Folder management
- `DEPT_MANAGER`: Department management
- `EMPLOYEE`: Basic access

## Key Conventions

**Types Mirror Backend DTOs**: All types in `src/types/` match backend Java DTOs exactly. When backend changes a field name or type, update the corresponding TypeScript interface.

**API Functions Return Unwrapped Data**: API functions in `src/api/*.ts` return `T`, not `ApiResponse<T>`. The request interceptor handles unwrapping.

**Token Storage Strategy**:
- "Remember Me" checked → `localStorage` (persistent)
- "Remember Me" unchecked → `sessionStorage` (session-only)
- `getToken()` checks both with priority: localStorage first, then sessionStorage

**Tree Refresh Pattern**: Folder tree uses `treeKey` to force re-render after mutations. Increment `treeKey.value++` after create/rename/update operations to reload tree data.

**Router Navigation After Login**: Use `router.replace()` instead of `router.push()` to prevent back button issues.

## Module-Specific Notes

**Document Management** (`src/views/document/DocumentListView.vue`):
- Left-right layout: folder tree on left, document list on right
- Supports list and grid view modes
- Upload with drag-and-drop, progress tracking, file validation (≤50MB)
- Download uses Blob with `responseType: 'blob'`
- Search uses debounce (300ms) to reduce API calls
- Pagination with configurable page sizes

**Folder Management** (`src/views/folder/FolderTreeView.vue`):
- Uses Element Plus `el-tree` with lazy loading
- Root nodes loaded via `GET /v1/folders/tree/root`
- Child nodes loaded via `GET /v1/folders/children?parentId={id}`
- Create root folder requires `SUPER_ADMIN` role
- Edit operations available to `SUPER_ADMIN` and `FOLDER_ADMIN`

**Department Management** (`src/views/system/DepartmentListView.vue`):
- Backend returns flat list, not tree structure
- `level` field is `1` or `2` only
- `name` field (not `deptName`) matches backend DTO

**User Management**: Backend currently lacks user pagination endpoint. The user list view is a placeholder until `GET /api/v1/users?page=&size=` is implemented.

## Common Pitfalls

**Don't double-prefix API paths**: Write `request.post('/v1/auth/login')`, not `request.post('/api/v1/auth/login')`. The `/api` prefix is added by Vite proxy.

**Don't use `number` for IDs**: Backend serializes Long as string. Use `string` type for all ID fields.

**Don't skip token cleanup on auth failure**: When receiving `4011001` error, always call `clearAuth()` before redirecting to login.

**Don't assume tree auto-refreshes**: After folder mutations, manually increment `treeKey` or call tree reload methods.

## Recent Work Summary

The technical solution document (`bid-doc-frontend-technical-solution.md`) contains detailed session notes. Recent additions include:
- RememberMe functionality with dual storage strategy
- Folder edit properties dialog
- Tree refresh optimization with `treeKey` pattern
- Enhanced 403 page with user context and logout action
- Build error cleanup (all unused imports/variables removed)
