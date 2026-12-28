# Dootfile Specification (`v1.0`)

A **Dootfile** (`*.doot.json` / `Dootfile`) is APIDoot's flat, human-readable API specification format.

## Core Rule: `!key` vs `?key`
One consistent rule applies everywhere across Dootfile structure, parameters, and headers:
- **`!key`** — **Required** key/field
- **`?key`** — **Optional** key/field

---

## Top-Level Structure

```json
{
  "!dootfile": "1.0",
  "!title": "GitHub Profile API",
  "?description": "Public GitHub user and repository endpoints.",
  "!baseUrl": "https://api.github.com",
  "?auth": {
    "!type": "bearer",
    "?in": "header",
    "?name": "Authorization",
    "?prefix": "Bearer",
    "!envKey": "GITHUB_TOKEN"
  },
  "?headers": {
    "?Accept": "application/vnd.github+json"
  },
  "!endpoints": []
}
```

### Top-Level Keys
- `!dootfile` *(required)*: Spec version string (`"1.0"`).
- `!title` *(required)*: Human-readable API name.
- `?description` *(optional)*: Short summary of the API.
- `!baseUrl` *(required)*: Base URL without trailing slash (e.g. `"https://api.github.com"`).
- `?auth` *(optional)*: Default auth config for all endpoints (unless overridden).
- `?headers` *(optional)*: Default headers map (`!Header` required, `?Header` optional).
- `!endpoints` *(required)*: Array of endpoint objects.

---

## Auth Rules (`?auth`)
**Never store raw secrets in a Dootfile.** Reference an environment variable name via `!envKey` so Dootfiles are safe to commit to Git.

```json
{
  "!type": "none | bearer | apiKey | basic | inherit",
  "?in": "header | query",
  "?name": "Authorization",
  "?prefix": "Bearer",
  "!envKey": "API_TOKEN"
}
```
- Root `?auth` sets the API default (`"none"` if omitted).
- Endpoint `?auth` inherits the root `?auth` if omitted, or can override with `{ "!type": "none" }` for public routes like `/health` or `/login`.

---

## Endpoint Structure

```json
{
  "!id": "create-issue",
  "!method": "POST",
  "!path": "/repos/:owner/:repo/issues",
  "?tags": ["issues"],
  "?description": "",
  "?auth": { "!type": "inherit" },
  "?defaultParams": {
    "!owner": "octocat",
    "!repo": "Hello-World"
  },
  "?queryParams": {
    "!q": "bug",
    "?sort": "created | updated",
    "?dry_run": "true | false"
  },
  "?headers": {
    "?X-Request-Id": "uuid"
  },
  "?body": {
    "!contentType": "application/json",
    "!example": {
      "title": "Bug report",
      "body": "Steps to reproduce..."
    }
  },
  "?response": {
    "id": 1,
    "number": 42,
    "state": "open"
  }
}
```

### Endpoint Keys
- `!id` *(required)*: Unique slug identifier (e.g. `"get-github-user"`).
- `!method` *(required)*: HTTP verb (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`).
- `!path` *(required)*: Route path relative to `!baseUrl`, using `:param` for path params.
- `?description` *(optional)*: Endpoint summary (left `""` when auto-generated).
- `?tags` *(optional)*: Grouping tags for docs/UI.
- `?auth` *(optional)*: Per-endpoint auth override.
- `?defaultParams` *(optional)*: Map of `:pathParam` → default example value.
- `?queryParams` *(optional)*: Map of `!param` (required) / `?param` (optional) → placeholder/example value.
- `?headers` *(optional)*: Map of `!Header` (required) / `?Header` (optional) → placeholder/example value.
- `?body` *(optional)*: Request payload `{ "!contentType", "!example" }` (for non-`GET` methods).
- `?response` *(optional)*: Representative `200` response example (arrays collapsed to 1 sample item).
