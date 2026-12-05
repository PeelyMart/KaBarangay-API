# KaBarangay-API

A supplementary API for the KaBarangay Android app — citizen accounts, document requests, equipment bookings, complaints, and announcements.

This guide gets you from zero to a running local API so you can point your client (app, script, Postman collection) at it and simulate real usage.

---

## Prerequisites

| Tool | Version | Check with | Install |
|---|---|---|---|
| **Node.js** | 20+ (LTS recommended) | `node --version` | [nodejs.org](https://nodejs.org) or `brew install node` |
| **npm** | ships with Node | `npm --version` | — |
| **MongoDB** | 7.0+ | `mongod --version` | see next section |
| **Git** | any recent | `git --version` | — |

## 1. Get a local MongoDB running

The API stores everything in MongoDB. Pick whichever option matches your machine:

### Option A — macOS via Homebrew (what the team uses)

```bash
brew tap mongodb/brew
brew install mongodb-community@7.0

# start it now and on every login:
brew services start mongodb-community@7.0

# (or run it just for this session, Ctrl+C to stop:)
# mongod --config /opt/homebrew/etc/mongod.conf
```

Check it's alive:

```bash
brew services list | grep mongo
# mongodb-community@7.0 started
```

### Option B — Docker

```bash
docker run -d --name kabarangay-mongo \
  -p 27017:27017 \
  -v kabarangay-mongo-data:/data/db \
  mongo:7

# later: docker start kabarangay-mongo
# stop:  docker stop kabarangay-mongo
```

### Option C — Windows / direct download

1. Download **MongoDB Community Server** from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Run the installer (default options are fine; uncheck "Install MongoDB Compass" if you don't want a GUI)
3. MongoDB installs as a Windows service and starts automatically

### Verify the connection

MongoDB listens on `mongodb://localhost:27017` by default. Quick check:

```bash
# if you have mongosh installed:
mongosh --eval "db.runCommand({ ping: 1 })"
# expected: { ok: 1 }
```

No `mongosh`? Just start the API — it prints a clear error if it can't reach MongoDB (see step 3).

---

## 2. Get the project

```bash
git clone https://github.com/PeelyMart/KaBarangay-API.git
cd KaBarangay-API
npm install
```

## 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` — the defaults work out of the box for local testing:

```ini
PORT=3000
MONGO_URI=mongodb://localhost:27017/kabarangay
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Local image storage (image bin directory)
IMAGE_BIN_DIR=images
```

| Variable | What it does | Do you need to change it? |
|---|---|---|
| `PORT` | HTTP port the API listens on | Only if 3000 is taken |
| `MONGO_URI` | Where MongoDB lives | Change the **database name** (`kabarangay`) if you want your own sandbox DB — e.g. `kabarangay-juan` — so teammates don't collide |
| `JWT_SECRET` | Signs login tokens | Leave as-is locally; any string works |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` is fine for testing |
| `IMAGE_BIN_DIR` | Folder where uploaded receipt images are saved | Defaults to `images/` in the project root (auto-created, gitignored) |

## 4. Start the server

```bash
# development — auto-restarts on file changes:
npm run dev

# or plain:
npm start
```

Expected output:

```
Connected to MongoDB successfully
Server running on port 3000
```

> **If you see `MongoDB connection error`** — MongoDB isn't running. Go back to step 1 and start it, then restart the server. (The server still boots without MongoDB so you can check `/health`, but every database-backed route will return `500`.)

### Smoke test

```bash
curl http://localhost:3000/health
# {"status":"OK"}
```

The API base URL is now **`http://localhost:3000`** — point your client at it.

---

## 5. First API walkthrough (2 minutes)

This is the exact flow a client goes through. Run these in order:

### 5.1 Register a citizen

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "email": "juan@example.com",
    "password": "password123"
  }'
```

You get `201` with the citizen's `_id`. **New citizens are `isVerified: false`** — keep this in mind for step 5.4.

### 5.2 Login (get your JWT)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "email": "juan@example.com", "password": "password123" }'
```

Response contains `"token": "eyJ..."`. Every authenticated call needs the header:

```
Authorization: Bearer <token>
```

### 5.3 Try filing a document request

```bash
curl -X POST http://localhost:3000/api/document-requests \
  -H "Authorization: Bearer <token>" \
  -F "docType=Barangay Clearance" \
  -F "receiptNumber=RCP-2026-0001" \
  -F "receipt=@/path/to/any-image.jpg"
```

You'll get **`403 "Citizen is not verified"`** — that's correct behavior (see below).

### 5.4 Verify your test citizen

Verification normally happens through a separate flow that isn't built yet, so for local testing flip the flag directly in MongoDB:

```bash
mongosh kabarangay --eval \
  'db.citizens.updateOne({ email: "juan@example.com" }, { $set: { isVerified: true } })'
```

Now retry step 5.3 — you'll get `201` with the tracking UUID, status, receipt URL, and creation time. The uploaded image is saved to `./images/` and served back at `http://localhost:3000/images/<file>`.

### 5.5 Other requests work the same way

```bash
# Equipment booking (verified citizen required)
curl -X POST http://localhost:3000/api/equipment-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "nameOfEquipment": "Projector",
    "quantity": 1,
    "purpose": "Assembly presentation",
    "bookingDate": "2026-12-20",
    "bookingTime": "14:00",
    "contactNumber": "09171234567"
  }'

# Complaint (verified citizen required)
curl -X POST http://localhost:3000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{ "complaintType": "Noise", "description": "Loud music at night" }'

# List everything you filed
curl http://localhost:3000/api/document-requests -H "Authorization: Bearer <token>"
curl http://localhost:3000/api/equipment-requests -H "Authorization: Bearer <token>"
curl http://localhost:3000/api/complaints -H "Authorization: Bearer <token>"

# Public announcements
curl http://localhost:3000/api/c3RhZmY/announcements
```

---

## 6. Running the test suite

```bash
npm test
```

All tests run against mocked data — no MongoDB needed. Expected: `58 passed`.

## 7. Resetting your local data

Test data lives in the database named in `MONGO_URI`. Nuke and start fresh anytime:

```bash
mongosh kabarangay --eval "db.dropDatabase()"
```

Uploaded images pile up in `./images/` — safe to delete the whole folder; it's recreated on the next upload.

## 8. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `MongoDB connection error` on startup | MongoDB not running | Start it (step 1), restart the server |
| Every POST returns `500` | Same — server booted without a DB connection | Restart the server after starting MongoDB |
| `403 Citizen is not verified` on requests/complaints | New citizens are unverified by design | Flip the flag (step 5.4) |
| `401 Access token missing or invalid` | Missing/malformed auth header | Header must be exactly `Authorization: Bearer <token>` |
| `403 Invalid or expired token` | Token expired (7 days) or `JWT_SECRET` changed since login | Log in again |
| Port already in use | Something else on 3000 | Change `PORT` in `.env` |
| Image URL 404s | The `images/` folder was deleted | Images are re-created on next upload; old ones are gone |
| `EADDRINUSE` | same as port-in-use | `lsof -ti:3000 \| xargs kill` then restart |

---

## More documentation

**Full route-by-route API reference** — every endpoint, request format, response body, and error case — lives in [`devDocumentation.md`](./devDocumentation.md). Read that before wiring up a client; this README only covers setup and a smoke-test walkthrough.
