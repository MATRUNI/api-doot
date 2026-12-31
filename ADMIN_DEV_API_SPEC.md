# APIDoot Backend Spec — Roles (`user`, `dev`, `admin`) & Admin/Dev Endpoints

Reference guide for implementing role-based publishing (**Dev Studio**) and platform moderation (**Admin Panel**) on the APIDoot backend.

---

## 1. Schema Additions

### User Model
```js
role: {
  type: String,
  enum: ['user', 'dev', 'admin'],
  default: 'user',
  index: true
},
isBanned: {
  type: Boolean,
  default: false
}
```
> Ensure `GET /api/users/me` and login responses include `role` (and `isBanned`) while excluding `password` and tokens.

### API Model (Summary Card shown in `GET /api`)
```js
ownerId: {
  type: ObjectId,
  ref: 'User',
  required: true,
  index: true
},
status: {
  type: String,
  enum: ['draft', 'pending', 'published', 'rejected'],
  default: 'published', // switch to 'pending' if you want admin review before listing
  index: true
}
```
> **Public `GET /api` filter:** Only return `{ status: 'published' }` so drafts, pending, and rejected APIs stay hidden from regular users.

### ConfigAPI Model (Detail Doc shown in `GET /config/api/:id`)
- Share the **exact same `_id`** as its parent `API` document (`config._id = api._id`), or store `apiId` with a unique index. Sharing `_id` keeps `GET /config/api/:id` working with zero frontend changes.

---

## 2. Middleware

1. **`requireAuth`**
   - Verifies JWT / session cookie.
   - Rejects with `401` if unauthenticated or `403` if `user.isBanned === true`.
2. **`requireRole(...allowedRoles)`**
   - Checks `allowedRoles.includes(req.user.role)`.
   - Rejects with `403 Forbidden` otherwise.
3. **Ownership Check (for `/api/dev/*` `:id` routes)**
   ```js
   if (req.user.role !== 'admin' && api.ownerId.toString() !== req.user.id) {
     return res.status(403).json({ error: 'FORBIDDEN_NOT_OWNER' });
   }
   ```

---

## 3. User Role Transition Endpoint

### `POST /api/users/become-dev`
- **Access:** `requireAuth` (`user`)
- **Purpose:** Lets a normal user unlock the `dev` role (either instant self-upgrade or creates a pending request).
- **Body (optional):** `{ "bio": "...", "githubUrl": "..." }`
- **Response (`200`):**
  ```json
  { "message": "DEV_ROLE_GRANTED", "role": "dev" }
  ```

---

## 4. Developer Studio Endpoints (`/api/dev/apis`)
**Access:** `requireAuth`, `requireRole('dev', 'admin')`  
All mutations update **both** `API` and `ConfigAPI` atomically (using a Mongoose session/transaction, or manual rollback if `ConfigAPI` fails).

### `GET /api/dev/apis`
- **Purpose:** List only the logged-in developer's own APIs (`ownerId: req.user.id`).
- **Query Params:** `?search=&status=&page=1&limit=20`
- **Response (`200`):**
  ```json
  {
    "items": [
      {
        "_id": "6a12029144f4da94dea58add",
        "name": "GitHub Profile API",
        "method": "GET",
        "endpoint": "https://api.github.com/users/:username",
        "category": "Developer",
        "status": "published",
        "hasConfig": true,
        "endpointCount": 4,
        "updatedAt": "2026-12-30T14:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1
  }
  ```

### `GET /api/dev/apis/:id`
- **Purpose:** Fetch both `api` and `config` for editing in one request (enforces ownership).
- **Response (`200`):**
  ```json
  {
    "api": { "_id": "...", "name": "...", "description": "...", "method": "GET", "endpoint": "...", "category": "...", "status": "published" },
    "config": { "_id": "...", "title": "...", "baseUrl": "...", "endpoints": [] }
  }
  ```

### `POST /api/dev/apis`
- **Purpose:** Atomically create a new `API` + `ConfigAPI` pair (`ownerId` forced to `req.user.id`).
- **Body:**
  ```json
  {
    "api": {
      "name": "GitHub Profile API",
      "description": "Retrieve public GitHub user & repo data",
      "method": "GET",
      "endpoint": "https://api.github.com/users/octocat",
      "category": "Developer",
      "status": "published"
    },
    "config": {
      "title": "GitHub Profile API",
      "baseUrl": "https://api.github.com",
      "endpoints": [
        {
          "id": "get-github-user",
          "method": "GET",
          "path": "/users/:username",
          "description": "Retrieve public profile data",
          "defaultParams": { "username": "octocat" },
          "queryParams": [],
          "response": {}
        }
      ]
    }
  }
  ```
- **Responses:** `201 Created` `{ api, config }`, `400` validation error, `409` duplicate.

### `PUT /api/dev/apis/:id`
- **Purpose:** Atomically update both `API` and `ConfigAPI` (enforces ownership; uses `upsert: true` on `ConfigAPI`).
- **Body:** `{ "api": { ... }, "config": { ... } }` (devs cannot set `ownerId`; optionally restrict devs from setting `status: 'published'` directly if moderation is enabled).
- **Response (`200`):** `{ api, config }`

### `DELETE /api/dev/apis/:id`
- **Purpose:** Atomically delete both `API` and `ConfigAPI` (enforces ownership).
- **Response (`200`):** `{ "deleted": true, "id": "..." }`

### `POST /api/dev/apis/import-dootfile`
- **Purpose:** Import a `.doot` JSON (`DOOTFILE_SPEC.md` format) and create/upsert both `API` and `ConfigAPI` in one shot.
- **Body:** `{ "dootfile": { ... }, "category": "Developer" }`
- **Response (`201`):** `{ api, config }`

---

## 5. Admin Panel Endpoints (`/api/admin`)
**Access:** `requireAuth`, `requireRole('admin')`

### A. Global API Moderation (`/api/admin/apis`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/apis` | List **all** APIs across all devs (`?search=&status=&ownerId=&page=1&limit=20`), populated with owner `username` |
| `GET` | `/api/admin/apis/:id` | Load any `{ api, config }` pair regardless of owner |
| `PUT` | `/api/admin/apis/:id` | Edit any `{ api, config }` pair |
| `PATCH` | `/api/admin/apis/:id/status` | Approve/reject/unpublish: `{ "status": "published" \| "rejected" \| "pending" \| "draft" }` |
| `DELETE` | `/api/admin/apis/:id` | Delete any `API` + its `ConfigAPI` |

### B. User & Role Management (`/api/admin/users`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/users` | Paginated user list (`?search=&role=&isBanned=&page=1&limit=20`), excluding passwords/tokens |
| `PATCH` | `/api/admin/users/:id/role` | Change role: `{ "role": "user" \| "dev" \| "admin" }` *(block self-demotion)* |
| `PATCH` | `/api/admin/users/:id/status` | Ban/unban or verify: `{ "isBanned": boolean, "isVerified": boolean }` |

### C. Platform Telemetry (`/api/admin/stats`)

#### `GET /api/admin/stats`
- **Response (`200`):**
  ```json
  {
    "apis": {
      "total": 42,
      "published": 38,
      "pending": 3,
      "missingConfig": 1,
      "totalEndpoints": 215
    },
    "users": {
      "total": 310,
      "devs": 24,
      "admins": 2,
      "banned": 1
    },
    "shares": {
      "total": 85
    },
    "system": {
      "dbStatus": "connected",
      "uptimeSeconds": 86400
    }
  }
  ```

### D. Shared Config Moderation (`/api/admin/shares`) *(Optional)*

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/shares` | Inspect recent shared configs (`?page=1&limit=20`) |
| `DELETE` | `/api/admin/shares/:id` | Delete a shared config |

---

## 6. Standard Error Codes

| Status | Meaning |
| :---: | :--- |
| `400` | Validation error / invalid payload / self-demotion blocked |
| `401` | Missing or invalid auth token |
| `403` | Insufficient role (`user` hitting `/dev` or `/admin`, `dev` hitting `/admin`), banned user, or not owner |
| `404` | API or user ID not found |
| `409` | Duplicate API name/slug |
