# KaBarangay API — Developer Documentation

This is the developer documentation for people building around (or on top of) the KaBarangay API.
Each route is documented with what it does, the authentication it needs, how to format requests, and what responses to expect.

| | |
|---|---|
| **Version** | 1.0 |
| **Last updated** | 2026-12-05 |
| **Base URL** | `http://localhost:3000` (dev) — port configurable via `PORT` in `.env` |

**Route index**
1. [Health Check — `GET /health`](#1-health-check)
2. [Register — `POST /api/auth/register`](#2-register)
3. [Login — `POST /api/auth/login`](#3-login)
4. [Authenticating requests — `Authorization: Bearer` header](#4-authenticating-requests)
5. [Create Document Request — `POST /api/document-requests`](#5-create-document-request)
6. [List Document Requests — `GET /api/document-requests`](#6-list-document-requests)
7. [Update Document Request — `PATCH /api/document-requests/:id`](#7-update-document-request)
8. [Delete Document Request — `DELETE /api/document-requests/:id`](#8-delete-document-request)
9. [Create Equipment Request — `POST /api/equipment-requests`](#9-create-equipment-request)
10. [List Equipment Requests — `GET /api/equipment-requests`](#10-list-equipment-requests)
11. [Update Equipment Request — `PATCH /api/equipment-requests/:id`](#11-update-equipment-request)
12. [Delete Equipment Request — `DELETE /api/equipment-requests/:id`](#12-delete-equipment-request)
13. [List a Citizen's Document Requests — `GET /api/document-requests/citizen/:citizenId`](#13-list-a-citizens-document-requests)
14. [List a Citizen's Equipment Requests — `GET /api/equipment-requests/citizen/:citizenId`](#14-list-a-citizens-equipment-requests)
15. [Create Complaint — `POST /api/complaints`](#15-create-complaint)
16. [List Complaints — `GET /api/complaints`](#16-list-complaints)
17. [Update Complaint — `PATCH /api/complaints/:id`](#17-update-complaint)
18. [Delete Complaint — `DELETE /api/complaints/:id`](#18-delete-complaint)
19. [Create Announcement — `POST /api/c3RhZmY/announcements`](#19-create-announcement) *(staff only)*
20. [List Announcements — `GET /api/c3RhZmY/announcements`](#20-list-announcements) *(public)*
21. [Update Announcement — `PATCH /api/c3RhZmY/announcements/:id`](#21-update-announcement) *(staff only)*
22. [Delete Announcement — `DELETE /api/c3RhZmY/announcements/:id`](#22-delete-announcement) *(staff only)*

---

## General conventions

Read this once — it applies to every route below.

### Request format

- All requests and responses use **JSON**. Send the header `Content-Type: application/json` on any request with a body.
- Field names are **camelCase** (`firstName`, not `first_name`).

### Response envelope

Every JSON response follows the same shape:

```json
// Success
{
  "success": true,
  "message": "Human-readable description",
  "data": { ... },        // the payload (on endpoints that return one)
  "token": "eyJhbG..."    // only on login
}

// Error
{
  "success": false,
  "message": "Human-readable description of what went wrong"
}
```

Check `success` first, then read `data` (or `token`). The `message` is safe to show to end users — error messages are intentionally generic (e.g. login never reveals whether the email exists).

### Status codes used

| Code | Meaning |
|---|---|
| `200` | OK — request succeeded |
| `201` | Created — a new record was created |
| `400` | Bad Request — missing/invalid fields, or a rule failed (e.g. email taken) |
| `401` | Unauthorized — bad credentials or missing token |
| `403` | Forbidden — account issue (deactivated) or invalid/expired token |
| `500` | Internal Server Error — something broke on our side |

### Setup for local development

1. Copy `.env.example` to `.env` and fill in:
   - `PORT` — defaults to `3000`
   - `MONGO_URI` — defaults to `mongodb://localhost:27017/kabarangay`
   - `JWT_SECRET` — **must** be changed in production; a dev fallback is used if unset
   - `JWT_EXPIRES_IN` — token lifetime, defaults to `7d`
   - `IMAGE_BIN_DIR` — local image storage directory, defaults to `images`
2. `npm install`, then `npm run dev` (nodemon) or `npm start`.
3. A running MongoDB instance is required for register/login to work.

### Image storage

Citizen-uploaded images (receipts) are saved to a local **image bin** directory (`images/` by default, configurable via `IMAGE_BIN_DIR`). Multer processes the raw upload, the file is written to disk under a generated UUID filename, and only the **URL path** (e.g. `/images/<uuid>.jpg`) is stored in MongoDB. The bin is served statically, so the stored path works directly as an image URL: `GET /images/<uuid>.jpg`.

---

## 1. Health Check

```
GET /health
```

**What it does:** Simple uptime probe. Confirms the API is running. Does **not** confirm the database connection.

**Auth required:** None (public)

### Example request

```bash
curl http://localhost:3000/health
```

### Responses

**`200 OK`**

```json
{ "status": "OK" }
```

> Note: this response does **not** use the standard `success` envelope — it's a plain legacy object.

---

## 2. Register

```
POST /api/auth/register
```

**What it does:** Creates a new citizen account. The password is automatically hashed with bcrypt before it is stored — the plain password is never persisted and never returned.

**Auth required:** None (public)

**Code path:** `src/routes/authRoutes.js` → `src/controllers/authController.js` → `src/services/authService.js` → `src/models/citizen.js`

### Request body

| Field | Type | Required | Description |
|---|---|---|---|
| `firstName` | string | ✅ | Citizen's first name |
| `lastName` | string | ✅ | Citizen's last name |
| `email` | string | ✅ | Must be unique. Stored lowercased and trimmed |
| `password` | string | ✅ | Plain password — sent once, hashed server-side |
| `idPath` | string | ❌ | Path/reference to the citizen's uploaded valid ID (file upload handled elsewhere) |

### Example request

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "email": "juan@example.com",
    "password": "securepassword123"
  }'
```

### Responses

**`201 Created`** — account created successfully.

```json
{
  "success": true,
  "message": "Citizen registered successfully",
  "data": {
    "_id": "68c6f1e2f8a9b0c1d2e3f4a5",
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "email": "juan@example.com",
    "isActive": true,
    "isVerified": false
  }
}
```

**`400 Bad Request`** — missing required fields.

```json
{
  "success": false,
  "message": "Please provide all required fields: firstName, lastName, email, password"
}
```

**`400 Bad Request`** — email is already registered.

```json
{
  "success": false,
  "message": "Email is already registered"
}
```

**`500 Internal Server Error`** — unexpected failure (e.g. database down).

```json
{
  "success": false,
  "message": "Internal server error"
}
```

### Notes for client developers

- **Registering does not log the user in** — no token is returned. Call [Login](#3-login) right after registering.
- `isActive` is `true` and `isVerified` is `false` on creation. Verification is a separate future flow (that's what `idPath` is for).
- No password complexity rules are enforced server-side yet — the client should enforce its own minimum requirements.

---

## 3. Login

```
POST /api/auth/login
```

**What it does:** Verifies the citizen's email and password, then returns a **JWT token** with the citizen's ID embedded in the payload. The token is what you send on every authenticated request afterwards.

**Auth required:** None (public — this is how you *get* credentials)

**Code path:** `src/routes/authRoutes.js` → `src/controllers/authController.js` → `src/services/authService.js`

### Request body

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | ✅ | The registered email address |
| `password` | string | ✅ | The plain password |

### Example request

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "securepassword123"
  }'
```

### Responses

**`200 OK`** — credentials valid. This is where you get your token.

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YzZmMWUyZjhhOWIwYzFkMmUzZjRhNSIsImlhdCI6MTc2NDk5MjAwMCwiZXhwIjoxNzY1NTk2ODAwfQ.xxxxx",
  "data": {
    "_id": "68c6f1e2f8a9b0c1d2e3f4a5",
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "email": "juan@example.com",
    "isActive": true,
    "isVerified": false
  }
}
```

**`400 Bad Request`** — missing fields.

```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

**`401 Unauthorized`** — wrong email or wrong password (deliberately the same message for both).

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**`403 Forbidden`** — the account exists and credentials are correct, but the account has been deactivated.

```json
{
  "success": false,
  "message": "Account is deactivated"
}
```

**`500 Internal Server Error`** — unexpected failure.

```json
{
  "success": false,
  "message": "Internal server error"
}
```

### The token

The JWT is signed with `JWT_SECRET` (HS256) and expires after `JWT_EXPIRES_IN` (default **7 days**). Decoding the payload (without verification) gives:

```json
{
  "id": "68c6f1e2f8a9b0c1d2e3f4a5",  // the citizen's MongoDB _id
  "iat": 1764992000,                 // issued at
  "exp": 1765596800                  // expires at
}
```

The server does **not** store sessions — the token is self-contained. Store it securely on the client (e.g. encrypted shared preferences on Android) and re-login when you start receiving `403`s.

---

## 4. Authenticating requests

All protected routes (anything beyond register/login/health) require the JWT from [Login](#3-login) sent in the `Authorization` header:

```
Authorization: Bearer <token>
```

The `Bearer` prefix and the space are required. Enforced by `src/middleware/authMiddleware.js`.

### Example request

```bash
curl http://localhost:3000/api/<protected-route> \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Responses when authentication fails

**`401 Unauthorized`** — header missing or malformed (no `Bearer <token>`).

```json
{
  "success": false,
  "message": "Access token missing or invalid"
}
```

**`403 Forbidden`** — token present but invalid or expired.

```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

When authentication succeeds, the middleware attaches the citizen's ID to the request (`req.citizenId`) before your route handler runs — handlers use this to know which citizen is making the request.

---

## 5. Create Document Request

```
POST /api/document-requests
```

**What it does:** Files a document request on behalf of the authenticated citizen. A **UUID tracking number** is generated for every successfully created request. The attached receipt image is saved to the local **image bin** directory and its URL path is stored in MongoDB (see [Image storage](#image-storage)).

**Auth required:** ✅ **JWT Bearer** — see [Authenticating requests](#4-authenticating-requests)

**Request format:** ⚠️ **MULTI-FORM** (`multipart/form-data`) — not JSON, because of the raw image attachment.

**Code path:** `src/routes/documentRequestRoutes.js` → `src/controllers/documentRequestController.js` → `src/services/documentRequestService.js` → `src/services/storageService.js` (local image bin) → `src/models/documentRequest.js`

### Server-side checks (in order)

1. Bearer token present and valid (`401`/`403` otherwise)
2. Citizen exists (`404` otherwise)
3. Citizen `isVerified === true` (`403` otherwise — unverified citizens cannot file requests)
4. `docType` present (`400` otherwise)
5. `receiptNumber` present (`400` otherwise)
6. Receipt image attached (`400` otherwise)

### Request format

`multipart/form-data` with:

| Field | Type | Required | Description |
|---|---|---|---|
| `docType` | string (form field) | ✅ | Type of document requested (e.g. `Barangay Clearance`) |
| `receiptNumber` | string (form field) | ✅ | Receipt number string from the citizen's payment receipt |
| `sendTo` | string (form field) | ❌ | Email to send the document to. **Defaults to the citizen's registered email** if omitted |
| `receipt` | file (binary) | ✅ | Raw receipt image. Field name must be `receipt`. Accepted: `image/jpeg`, `image/png`, `image/webp`. Max size **5 MB** |

### Example request

```bash
curl -X POST http://localhost:3000/api/document-requests \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -F "docType=Barangay Clearance" \
  -F "receiptNumber=RCP-2026-0001" \
  -F "receipt=@/path/to/receipt.jpg"
```

### Responses

**`201 Created`** — request filed and receipt uploaded. The response returns a focused **creation view**: the tracking UUID, current status, receipt URL, and creation time.

```json
{
  "success": true,
  "message": "Document request created",
  "data": {
    "uuid": "3f8a9c2e-7b1d-4e6f-a5c8-9d2b7e4f1a3c",
    "status": "for validation",
    "receipt": "/images/<uuid>.jpg",
    "createdAt": "2026-12-05T08:00:00.000Z"
  }
}
```

**`401 Unauthorized`** — missing/malformed Bearer header.

```json
{ "success": false, "message": "Access token missing or invalid" }
```

**`403 Forbidden`** — token invalid/expired, **or** citizen is not verified.

```json
{ "success": false, "message": "Citizen is not verified" }
```

**`404 Not Found`** — the citizen ID in the token does not exist.

```json
{ "success": false, "message": "Citizen not found" }
```

**`400 Bad Request`** — missing `docType`, missing `receiptNumber`, or missing receipt image.

```json
{ "success": false, "message": "Receipt image is required" }
```

**`500 Internal Server Error`** — includes image bin write failures (e.g. disk permission issues).

### Notes for client developers

- **Filing a document request requires a verified account** — check `isVerified` from the login response before showing the request form, and route unverified users to the verification flow instead.
- The **`uuid` is the tracking number** citizens use to follow up on their request — show it in the UI after filing.
- New requests start with `status: "for validation"`. Staff move them through `open → processing → closed` (see [Update](#7-update-document-request)).
- Send `sendTo` only when the citizen wants the document emailed somewhere other than their registered address.
- Don't set `Content-Type` manually with curl/SDKs when sending multipart — let the HTTP client set the boundary.

---

## 6. List Document Requests

```
GET /api/document-requests
```

**What it does:** Returns all document requests filed by the authenticated citizen, as JSON.

**Auth required:** ✅ **JWT Bearer**

**Code path:** `src/routes/documentRequestRoutes.js` → `src/controllers/documentRequestController.js` → `src/services/documentRequestService.js`

### Example request

```bash
curl http://localhost:3000/api/document-requests \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Responses

**`200 OK`**

```json
{
  "success": true,
  "message": "Document requests fetched",
  "data": [
    {
      "_id": "60d5ec49f1b2c8112c8e4568",
      "uuid": "3f8a9c2e-7b1d-4e6f-a5c8-9d2b7e4f1a3c",
      "docType": "Barangay Clearance",
      "status": "processing",
      "requestBy": "68c6f1e2f8a9b0c1d2e3f4a5",
      "sendTo": "juan@example.com",
      "receipt": "/images/<uuid>.jpg",
      "processedBy": "staff-object-id-or-null",
      "rejectionReason": null
    }
  ]
}
```

`data` is an array — possibly empty (`[]`) if the citizen has not filed any requests.

**`401 Unauthorized`** / **`403 Forbidden`** — same as [Authenticating requests](#4-authenticating-requests).

---

## 7. Update Document Request

```
PATCH /api/document-requests/:id
```

**What it does:** Partially updates a document request — **only send the fields you want to change**, no need to send the whole object. Intended for staff operations: the common edits are `status`, `processedBy` (claiming a request), and `rejectionReason`.

**Auth required:** ⚠️ **None yet** — the route is currently open. Staff authentication is planned; treat this endpoint as internal until then.

**Request format:** JSON

**Code path:** `src/routes/documentRequestRoutes.js` → `src/controllers/documentRequestController.js` → `src/services/documentRequestService.js`

### Updatable fields (partial — send only what changes)

| Field | Type | Description |
|---|---|---|
| `status` | string | One of: `for validation`, `open`, `processing`, `closed` |
| `processedBy` | string | ObjectId of the **Staff** claiming/processing the request |
| `rejectionReason` | string | Reason string when rejecting a request |

Any other field in the body is ignored.

### Example request

```bash
curl -X PATCH http://localhost:3000/api/document-requests/60d5ec49f1b2c8112c8e4568 \
  -H "Content-Type: application/json" \
  -d '{ "status": "processing", "processedBy": "6f1e2f8a9b0c1d2e3f4a5b6c" }'
```

### Responses

**`200 OK`** — returns the full updated document.

```json
{
  "success": true,
  "message": "Document request updated",
  "data": {
    "_id": "60d5ec49f1b2c8112c8e4568",
    "uuid": "3f8a9c2e-7b1d-4e6f-a5c8-9d2b7e4f1a3c",
    "docType": "Barangay Clearance",
    "status": "processing",
    "requestBy": "68c6f1e2f8a9b0c1d2e3f4a5",
    "sendTo": "juan@example.com",
    "receipt": "/images/<uuid>.jpg",
    "processedBy": "6f1e2f8a9b0c1d2e3f4a5b6c",
    "rejectionReason": null
  }
}
```

**`404 Not Found`** — no document request with that `:id`.

```json
{ "success": false, "message": "Document request not found" }
```

**`500 Internal Server Error`** — e.g. invalid `status` value (fails schema enum validation) or malformed `processedBy` ObjectId.

### Notes for client developers

- The typical staff claim flow: `PATCH` with `{ "status": "processing", "processedBy": "<staffId>" }` — this attaches the staff member to the request ([request process](#5-create-document-request)).
- Setting an invalid `status` string returns `500` (schema enum violation) — stick to the four documented values.

---

## 8. Delete Document Request

```
DELETE /api/document-requests/:id
```

**What it does:** Permanently deletes a document request. **Reserved for actual deletion — not part of the business logic.** The normal lifecycle (reject/close) goes through [PATCH](#7-update-document-request); do not delete to "cancel" a request.

**Auth required:** ⚠️ **None yet** — same as Update; staff authentication is planned.

### Example request

```bash
curl -X DELETE http://localhost:3000/api/document-requests/60d5ec49f1b2c8112c8e4568
```

### Responses

**`200 OK`**

```json
{ "success": true, "message": "Document request deleted" }
```

**`404 Not Found`** — no document request with that `:id`.

```json
{ "success": false, "message": "Document request not found" }
```

---

## Appendix A — Citizen model reference

The object returned in `data` by register/login (shape defined in `src/models/citizen.js`):

| Field | Type | Description |
|---|---|---|
| `_id` | string | MongoDB ObjectId (hex string, 24 chars) — this is the ID embedded in the JWT |
| `firstName` | string | |
| `lastName` | string | |
| `email` | string | Unique, lowercased |
| `isActive` | boolean | `true` by default; `false` blocks login |
| `isVerified` | boolean | `false` by default until ID verification flow runs |
| `password` | string | bcrypt hash — **never returned by the API** |
| `idPath` | string / null | Reference to uploaded valid ID |
| `createdAt` / `updatedAt` | date | Stored in DB (`timestamps: true`), not included in auth responses |

---

## Appendix B — DocumentRequest model reference

The object in `data` for document request routes (shape defined in `src/models/documentRequest.js`):

| Field | Type | Description |
|---|---|---|
| `_id` | string | MongoDB ObjectId |
| `uuid` | string | **Tracking number** — generated with `crypto.randomUUID()` as the last step before saving |
| `docType` | string | Requested document type |
| `receiptNumber` | string | Receipt number string supplied by the citizen at filing |
| `status` | string | `for validation` (default) → `open` → `processing` → `closed` |
| `requestBy` | string | ObjectId ref → Citizen (taken from the JWT, not the body) |
| `sendTo` | string | Delivery email — body value or the citizen's registered email |
| `receipt` | string | URL path of the receipt image in the local image bin (e.g. `/images/<uuid>.jpg`) — fetch it as `<base-url>/images/<uuid>.jpg` |
| `processedBy` | string / null | ObjectId ref → Staff, set when a staff member claims the request |
| `rejectionReason` | string / null | Set when rejecting |
| `createdAt` / `updatedAt` | date | Managed by Mongoose timestamps |

---

## 9. Create Equipment Request

```
POST /api/equipment-requests
```

**What it does:** Files a new equipment request. A **UUID tracking number** is generated for every successfully created request.

**Auth required:** ✅ **JWT Bearer** — and the citizen **must be verified** (`isVerified: true` on the Citizen). Unverified citizens are rejected with `403` before any validation of the body happens.

**Code path:** `src/routes/equipmentRequestRoutes.js` → `src/controllers/equipmentRequestController.js` → `src/services/equipmentRequestService.js` → `src/models/equipmentRequest.js`

### Server-side checks (in order)

1. Bearer token present and valid
2. Citizen exists (`404`)
3. Citizen account must be **active** (`isActive: true`, `403`)
4. Citizen must be **verified** (`isVerified: true`, `403`)
5. `nameOfEquipment`, `purpose`, `bookingDate`, `bookingTime` must be present (`400`)
6. `bookingDate` must parse as a valid date (`400`) — documented format **`YYYY-MM-DD`**
7. `bookingTime` must match 24-hour **`HH:mm`** (`400`)

### Request body

| Field | Type | Required | Description |
|---|---|---|---|
| `nameOfEquipment` | string | ✅ | Name of the equipment to borrow |
| `quantity` | number | ❌ (nullable) | How many units are being requested |
| `purpose` | string | ✅ | What the equipment will be used for |
| `bookingDate` | string | ✅ | Desired date, format **`YYYY-MM-DD`** (e.g. `2026-12-20`) |
| `bookingTime` | string | ✅ | Desired time, 24-hour **`HH:mm`** (e.g. `14:00`) |
| `contactNumber` | string | ❌ (nullable) | Contact number for coordination |

### Example request

```bash
curl -X POST http://localhost:3000/api/equipment-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -d '{
    "nameOfEquipment": "Projector",
    "quantity": 2,
    "purpose": "Barangay assembly presentation",
    "bookingDate": "2026-12-20",
    "bookingTime": "14:00",
    "contactNumber": "09171234567"
  }'
```

### Responses

**`201 Created`**

```json
{
  "success": true,
  "message": "Equipment request created",
  "data": {
    "uuid": "4c9e8d7a-1b2c-3d4e-5f6a-7b8c9d0e1f2a",
    "nameOfEquipment": "Projector",
    "quantity": 2,
    "purpose": "Barangay assembly presentation",
    "bookingDate": "2026-12-20",
    "bookingTime": "14:00",
    "contactNumber": "09171234567",
    "status": "requesting",
    "requestBy": "68c6f1e2f8a9b0c1d2e3f4a5",
    "createdAt": "..."
  }
}
```

**`401 Unauthorized`** — missing/malformed Bearer header.

```json
{ "success": false, "message": "Access token missing or invalid" }
```

**`403 Forbidden`** — account deactivated, or **citizen not verified**.

```json
{ "success": false, "message": "Citizen is not verified" }
```

**`404 Not Found`** — citizen ID in the token does not exist.

```json
{ "success": false, "message": "Citizen not found" }
```

**`400 Bad Request`** — missing/invalid required fields.

```json
{ "success": false, "message": "purpose is required" }
```

```json
{ "success": false, "message": "bookingDate is required in a valid date format (YYYY-MM-DD)" }
```

```json
{ "success": false, "message": "bookingTime is required in 24-hour HH:mm format" }
```

### Notes for client developers

- Like complaints and document requests, **filing an equipment request requires a verified account** — check `isVerified` from the login response before showing the borrow form, and route unverified users to the verification flow instead.
- The `uuid` is the tracking number — display it after filing.

---

## 10. List Equipment Requests

```
GET /api/equipment-requests
```

**What it does:** Returns all equipment requests filed by the authenticated citizen.

**Auth required:** ✅ **JWT Bearer**

**Responses** — same structure as [List Document Requests](#6-list-document-requests).

---

## 11. Update Equipment Request

```
PATCH /api/equipment-requests/:id
```

**What it does:** Partially updates a request. Common staff operations: update `status` and `processedBy`.

**Logic note:** If `status` is set to `returned`, the system **automatically sets `returnedDate`** to the current timestamp. If `status` is changed away from `returned`, `returnedDate` is cleared.

**Auth required:** ⚠️ **None yet** (staff auth pending).

### Updatable fields

| Field | Type | Description |
|---|---|---|
| `status` | string | `requesting` → `borrowing` → `returned` → `rejected` |
| `processedBy` | string | ObjectId of the staff member |
| `rejectionReason` | string | **Important:** If rejecting, populate this field; it is intended to be displayed in the citizen's notification/email. |

### Example request

```bash
curl -X PATCH http://localhost:3000/api/equipment-requests/<id> \
  -H "Content-Type: application/json" \
  -d '{ "status": "rejected", "rejectionReason": "Item already reserved for someone else." }'
```

---

## 12. Delete Equipment Request

```
DELETE /api/equipment-requests/:id
```

**What it does:** Permanently deletes an equipment request.

---

## 13. List a Citizen's Document Requests

```
GET /api/document-requests/citizen/:citizenId
```

**What it does:** Returns all document requests filed by a **specific citizen**, identified by the citizen's ID in the path. Intended for staff/admin views of a single citizen's filing history. `:citizenId` is the citizen's MongoDB `_id` (the same value embedded in the JWT).

**Auth required:** ✅ **JWT Bearer** (any authenticated caller)

**Request format:** No request body — the citizen ID comes from the path, the caller's identity from the token.

**Code path:** `src/routes/documentRequestRoutes.js` → `src/controllers/documentRequestController.js` → `src/services/documentRequestService.js`

### Example request

```bash
curl http://localhost:3000/api/document-requests/citizen/68c6f1e2f8a9b0c1d2e3f4a5 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Responses

**`200 OK`** — with the citizen's requests, or an **empty list** if they have none.

```json
{
  "success": true,
  "message": "Document requests fetched",
  "data": [
    {
      "_id": "60d5ec49f1b2c8112c8e4568",
      "uuid": "3f8a9c2e-7b1d-4e6f-a5c8-9d2b7e4f1a3c",
      "docType": "Barangay Clearance",
      "status": "open",
      "requestBy": "68c6f1e2f8a9b0c1d2e3f4a5",
      "sendTo": "juan@example.com",
      "receipt": "/images/<uuid>.jpg",
      "processedBy": null,
      "rejectionReason": null
    }
  ]
}
```

**Empty case** — valid citizen with no requests is a `200`, not a `404`:

```json
{ "success": true, "message": "Document requests fetched", "data": [] }
```

**`401 Unauthorized`** — missing/malformed Bearer header.

**`500 Internal Server Error`** — malformed `:citizenId` (not a valid ObjectId) or database failure.

> Route note: this endpoint lives at `/citizen/:citizenId` — **not** `/:id` — because `PATCH /:id` and `DELETE /:id` on this resource use `:id` for the *request's* ID. Keeping the two apart avoids ambiguity.

---

## 14. List a Citizen's Equipment Requests

```
GET /api/equipment-requests/citizen/:citizenId
```

**What it does:** Returns all equipment requests filed by a **specific citizen**, identified by the citizen's ID in the path. Staff-facing counterpart of [entry 13](#13-list-a-citizens-document-requests).

**Auth required:** ✅ **JWT Bearer**

**Request format:** No request body.

### Example request

```bash
curl http://localhost:3000/api/equipment-requests/citizen/68c6f1e2f8a9b0c1d2e3f4a5 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Responses

**`200 OK`** — citizen's equipment requests, or an **empty list** (`"data": []`) if none.

```json
{
  "success": true,
  "message": "Equipment requests fetched",
  "data": [
    {
      "_id": "60d5ec49f1b2c8112c8e4569",
      "uuid": "4c9e8d7a-1b2c-3d4e-5f6a-7b8c9d0e1f2a",
      "nameOfEquipment": "Projector",
      "status": "borrowing",
      "requestBy": "68c6f1e2f8a9b0c1d2e3f4a5",
      "processedBy": null,
      "returnedDate": null,
      "rejectionReason": null
    }
  ]
}
```

**`401 Unauthorized`** — missing/malformed Bearer header.

**`500 Internal Server Error`** — malformed `:citizenId` (not a valid ObjectId) or database failure.

---

## 15. Create Complaint

```
POST /api/complaints
```

**What it does:** Files a complaint on behalf of the authenticated citizen. A **UUID tracking number** is generated for every successfully created complaint. The citizen's registered email is automatically stored as the contact `email` — clients do not send it.

**Auth required:** ✅ **JWT Bearer** — and the citizen **must be verified** (`isVerified: true` on the Citizen). Unverified citizens are rejected with `403` before any validation of the body happens.

**Code path:** `src/routes/complaintRoutes.js` → `src/controllers/complaintController.js` → `src/services/complaintService.js` → `src/models/complaint.js`

### Server-side checks (in order)

1. Bearer token present and valid (`401`/`403`)
2. Citizen exists (`404`)
3. Citizen **`isVerified === true`** (`403` otherwise)
4. `complaintType` present (`400`)
5. `description` present (`400`)

### Request body

| Field | Type | Required | Description |
|---|---|---|---|
| `complaintType` | string | ✅ | Category of the complaint (e.g. `Noise`, `Stray Animals`) |
| `description` | string | ✅ | Full complaint narrative |

### Example request

```bash
curl -X POST http://localhost:3000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -d '{
    "complaintType": "Noise",
    "description": "Loud videoke every night past midnight at the corner house."
  }'
```

### Responses

**`201 Created`**

```json
{
  "success": true,
  "message": "Complaint created",
  "data": {
    "_id": "60d5ec49f1b2c8112c8e4570",
    "uuid": "8a2b4c6d-0e1f-2a3b-4c5d-6e7f8a9b0c1d",
    "complaintType": "Noise",
    "description": "Loud videoke every night past midnight at the corner house.",
    "status": "open",
    "requestBy": "68c6f1e2f8a9b0c1d2e3f4a5",
    "processedBy": null,
    "email": "juan@example.com"
  }
}
```

**`401 Unauthorized`** — missing/malformed Bearer header.

```json
{ "success": false, "message": "Access token missing or invalid" }
```

**`403 Forbidden`** — citizen not verified (verification flag on the Citizen record is `false`).

```json
{ "success": false, "message": "Citizen is not verified" }
```

**`404 Not Found`** — citizen ID in the token does not exist.

```json
{ "success": false, "message": "Citizen not found" }
```

**`400 Bad Request`** — missing `complaintType` or `description`.

```json
{ "success": false, "message": "complaintType is required" }
```

### Notes for client developers

- Like document requests, **filing a complaint requires a verified account** — check `isVerified` from the login response before showing the complaint form, and route unverified users to the verification flow instead.
- New complaints start with `status: "open"`.
- The `uuid` is the tracking number — display it after filing.
- `email` is set server-side from the citizen's registered email; anything the client sends for it is ignored.

---

## 16. List Complaints

```
GET /api/complaints
```

**What it does:** Returns all complaints filed by the authenticated citizen, as JSON.

**Auth required:** ✅ **JWT Bearer**

### Example request

```bash
curl http://localhost:3000/api/complaints \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Responses

**`200 OK`** — `data` is an array of complaints (possibly empty `[]`), same shape as the `201` example above.

**`401 Unauthorized`** — missing/malformed Bearer header.

---

## 17. Update Complaint

```
PATCH /api/complaints/:id
```

**What it does:** Partially updates a complaint — send only the fields that change. The intended staff operations are claiming a complaint (`processedBy`) and moving it through its status flow.

**Auth required:** ⚠️ **None yet** — staff authentication is planned; treat this endpoint as internal until then.

**Request format:** JSON

### Updatable fields (partial — send only what changes)

| Field | Type | Description |
|---|---|---|
| `status` | string | One of: `open`, `processing`, `processed`, `closed` |
| `processedBy` | string | ObjectId of the **Staff** member claiming/working the complaint |

Any other field in the body is ignored — `complaintType`, `description`, `requestBy`, and `email` are immutable through this endpoint.

### Example request

```bash
curl -X PATCH http://localhost:3000/api/complaints/60d5ec49f1b2c8112c8e4570 \
  -H "Content-Type: application/json" \
  -d '{ "status": "processing", "processedBy": "6f1e2f8a9b0c1d2e3f4a5b6c" }'
```

### Responses

**`200 OK`** — returns the full updated complaint (same shape as the `201` example above).

**`404 Not Found`** — no complaint with that `:id`.

```json
{ "success": false, "message": "Complaint not found" }
```

**`500 Internal Server Error`** — invalid `status` value (schema enum) or malformed `processedBy` ObjectId.

---

## 18. Delete Complaint

```
DELETE /api/complaints/:id
```

**What it does:** Permanently deletes a complaint. **Reserved for actual deletion — not part of the business logic.** Closing or resolving a complaint goes through [PATCH](#17-update-complaint).

**Auth required:** ⚠️ **None yet** — same as Update.

### Responses

**`200 OK`**

```json
{ "success": true, "message": "Complaint deleted" }
```

**`404 Not Found`** — no complaint with that `:id`.

```json
{ "success": false, "message": "Complaint not found" }
```

---

## Appendix C — EquipRequest model reference

(shape defined in `src/models/equipmentRequest.js`)

| Field | Type | Description |
|---|---|---|
| `_id` | string | ObjectId |
| `uuid` | string | **Tracking number** — generated with `crypto.randomUUID()` |
| `nameOfEquipment` | string | |
| `quantity` | number / null | Units requested — nullable |
| `purpose` | string | Stated use for the equipment |
| `bookingDate` | string | Requested date, `YYYY-MM-DD` |
| `bookingTime` | string | Requested time, 24-hour `HH:mm` |
| `contactNumber` | string / null | Coordination contact — nullable |
| `status` | string | `requesting` (default) → `borrowing` → `returned` → `rejected` |
| `returnedDate` | date / null | **Automatically set** when status → `returned` |
| `requestBy` | string | ObjectId ref → Citizen |
| `processedBy` | string / null | ObjectId ref → Staff |
| `rejectionReason` | string / null | Display this to the citizen in your notification flow |
| `createdAt` / `updatedAt` | date | Mongoose timestamps |

---

## 19. Create Announcement *(staff only)*

```
POST /api/c3RhZmY/announcements
```

**What it does:** Publishes a barangay announcement. **Staff only** — enforced by a staff JWT (`authenticateStaff` middleware), which validates the token *and* confirms the referenced Staff account exists and is active.

**Auth required:** ✅ **Staff JWT Bearer** — a citizen token will be rejected (citizen IDs don't resolve to a Staff record).

**Code path:** `src/app.js` → `src/routes/announcementRoutes.js` → `src/controllers/announcementController.js` → `src/services/announcementService.js` → `src/models/Announcement.js`

> **Route note:** write operations live under the base64-obfuscated prefix `/api/c3RhZmY/announcements` (`c3RhZmY` = base64 of `staff`, padding `=` stripped since it decodes identically) to keep staff endpoints out of casual sight. This is **obfuscation, not security** — the actual gate is the staff JWT. Numbers and mixed case are fine in URL path segments.

### Request body

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | string | ✅ | Announcement headline |
| `body` | string | ❌ | Full announcement text |

### Example request

```bash
curl -X POST http://localhost:3000/api/c3RhZmY/announcements \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <staff-jwt>" \
  -d '{
    "title": "Road Closure",
    "body": "Main street will be closed on Saturday for repairs."
  }'
```

### Responses

**`201 Created`**

```json
{
  "success": true,
  "message": "Announcement created",
  "data": {
    "_id": "60d5ec49f1b2c8112c8e4571",
    "uuid": "b3d9f2a1-4c5e-6f70-8a9b-0c1d2e3f4a5b",
    "title": "Road Closure",
    "body": "Main street will be closed on Saturday for repairs.",
    "postedBy": "60d5ec49f1b2c8112c8e4599"
  }
}
```

**`401 Unauthorized`** — no Bearer header.

```json
{ "success": false, "message": "Staff token missing" }
```

**`403 Forbidden`** — token invalid/expired, or the ID resolves to no active Staff account.

```json
{ "success": false, "message": "Unauthorized staff" }
```

**`400 Bad Request`** — missing `title`.

```json
{ "success": false, "message": "title is required" }
```

---

## 20. List Announcements *(public)*

```
GET /api/c3RhZmY/announcements
```

**What it does:** Returns all announcements, newest first. **No authentication** — staff + citizens + anyone can read.

**Auth required:** ❌ None

### Example request

```bash
curl http://localhost:3000/api/c3RhZmY/announcements
```

### Responses

**`200 OK`**

```json
{
  "success": true,
  "message": "Announcements fetched",
  "data": [
    {
      "_id": "60d5ec49f1b2c8112c8e4571",
      "uuid": "b3d9f2a1-4c5e-6f70-8a9b-0c1d2e3f4a5b",
      "title": "Road Closure",
      "body": "Main street will be closed on Saturday for repairs.",
      "postedBy": "60d5ec49f1b2c8112c8e4599"
    }
  ]
}
```

---

## 21. Update Announcement *(staff only)*

```
PATCH /api/c3RhZmY/announcements/:id
```

**What it does:** Simple partial edit — send only the fields that change (`title` and/or `body`).

**Auth required:** ✅ **Staff JWT Bearer**

### Example request

```bash
curl -X PATCH http://localhost:3000/api/c3RhZmY/announcements/60d5ec49f1b2c8112c8e4571 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <staff-jwt>" \
  -d '{ "body": "Closure extended through Sunday." }'
```

### Responses

**`200 OK`** — full updated announcement.

**`401 Unauthorized`** — no Bearer header.

**`403 Forbidden`** — invalid token or not an active staff account.

**`404 Not Found`**

```json
{ "success": false, "message": "Announcement not found" }
```

---

## 22. Delete Announcement *(staff only)*

```
DELETE /api/c3RhZmY/announcements/:id
```

**What it does:** Hard delete of an announcement.

**Auth required:** ✅ **Staff JWT Bearer**

### Responses

**`200 OK`**

```json
{ "success": true, "message": "Announcement deleted" }
```

**`401 Unauthorized`** — no Bearer header.

**`403 Forbidden`** — invalid token or not an active staff account.

**`404 Not Found`**

```json
{ "success": false, "message": "Announcement not found" }
```

---

## Appendix D — Complaint model reference

The object in `data` for complaint routes (shape defined in `src/models/complaint.js`):

| Field | Type | Description |
|---|---|---|
| `_id` | string | MongoDB ObjectId |
| `uuid` | string | **Tracking number** — generated with `crypto.randomUUID()` as the last step before saving |
| `complaintType` | string | Category of the complaint |
| `description` | string | Full complaint narrative |
| `status` | string | `open` (default) → `processing` → `processed` → `closed` |
| `requestBy` | string | ObjectId ref → Citizen (taken from the JWT, not the body) |
| `processedBy` | string / null | ObjectId ref → Staff, set when a staff member claims the complaint |
| `email` | string | Citizen's registered email, set server-side at creation |
| `createdAt` / `updatedAt` | date | Managed by Mongoose timestamps |

---

## Appendix E — Announcement model reference

The object in `data` for announcement routes (shape defined in `src/models/Announcement.js`):

| Field | Type | Description |
|---|---|---|
| `_id` | string | MongoDB ObjectId |
| `uuid` | string | Tracking number — generated with `crypto.randomUUID()` |
| `title` | string | Announcement headline (required) |
| `body` | string | Full announcement text |
| `postedBy` | string | ObjectId ref → Staff, set from the staff JWT at creation |
| `createdAt` / `updatedAt` | date | Managed by Mongoose timestamps (replaced the old `dateCreated` field) |
