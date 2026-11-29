# StudioSpace

**Peer-to-Peer Creative Workspace & Production Studio Sharing Platform**

StudioSpace is a full-stack marketplace where creative professionals can list their studios, discover spaces that fit a shoot, reserve hourly slots, and manage booking requests in real time. Hosts list photography studios, sound stages, podcast lounges, music suites and workshops; creators browse, filter, book and track their reservations.

---

## Live Website URL

> **TODO — add the deployed URL before submission.**
>
> No deployed URL is configured anywhere in the project (the committed configuration only contains local development URLs). Replace this note with the real live link, for example on Vercel or Render.

Local development URL: `http://localhost:3000`

---

## Project Overview

StudioSpace connects studio owners with creators who need production space. The platform provides:

- A public marketplace for discovering and exploring studios with pricing, location, ratings and availability.
- A private host area for listing, editing and removing studios, and for reviewing incoming booking requests.
- A booking workflow with pending, confirmed, cancelled and completed states, status synchronization between guest and host, and downloadable PDF invoices.
- Authentication through Better Auth (email/password and Google OAuth) with JWT-secured Express API routes and MongoDB persistence.

---

## Key Features

- **Authentication and protected routes** — Email/password signup and login, Google OAuth, Better Auth session persistence, and middleware-guarded private routes (`/add-studio`, `/my-listings`, `/my-bookings`, `/host-bookings`, `/studios/edit/*`).
- **Dynamic home page** — Swiper hero slider built from live studio data, MongoDB-backed Featured Studios section (`.limit(6)`), five browsable studio categories that deep-link into the explore page with the category pre-selected, plus "How It Works" and "Host Guarantee" sections.
- **Explore studios** — Grid listing with live search, category chips, price-range filter, sorting and pagination; each card shows image, category badge, title, hourly rate, rating and location.
- **Studio CRUD and My Listings** — Add and edit studios through a form with title, category, rates, capacity, location, amenities, overview and read-only host details; delete through a confirmation dialog; all changes are persisted in MongoDB.
- **Booking flow** — Studio details page with hourly slot selection and a client-side availability check, bookings saved with `status: "Pending"`, status badges, cancellation of pending slots, and clear empty states.
- **Host booking management** — Host Bookings page lists incoming requests with Confirm and Reject actions; both the host notification record and the customer's booking record are updated together so statuses stay in sync.
- **PDF invoices** — Downloadable receipt for confirmed or completed bookings, generated in the browser with jsPDF.
- **JWT-secured API** — Express endpoints for studios and bookings verify tokens with `jose` against Better Auth's JWKS endpoint; public listing endpoints remain unauthenticated.
- **Polished UI** — Toast notifications for auth, CRUD and booking actions, branded skeleton loaders, custom 404 page, responsive layouts for mobile/tablet/desktop, and a persisted light/dark theme.

---

## Technology Stack

| Layer                          | Technologies                                                                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend                       | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Base UI / shadcn components, Swiper, jsPDF, Lucide icons, React Compiler, Turbopack |
| Authentication & Authorization | Better Auth with MongoDB adapter, Better Auth JWT plugin, Google OAuth, JWT verification with `jose` and a remote JWKS                            |
| Backend                        | Express.js 5, CORS, dotenv, Node.js (ES modules)                                                                                                    |
| Database                       | MongoDB (studios collection, bookings collection, and Better Auth collections)                                                                      |

---

## Local Setup Instructions

### 1. Clone both repositories

```bash
git clone https://github.com/Grontho-Roy-Nirob/B14-A8-Cat_Harry_Frontend.git
git clone https://github.com/Grontho-Roy-Nirob/B14-A8-Cat_Harry_Backend.git
```

The two projects are siblings in this workspace:

```text
B14-A8-Cat_Harry_Frontend/
B14-A8-Cat_Harry_Backend/
```

### 2. Start the backend

```bash
cd B14-A8-Cat_Harry_Backend
npm install
# create .env (see Environment Variables below)
nodemon index.js      # nodemon, or: npm start
```

The API listens on port `8000` by default (override with `PORT`).

### 3. Start the frontend

In a second terminal:

```bash
cd B14-A8-Cat_Harry_Frontend
npm install
# create .env (see Environment Variables below)
npm run dev
```

Open `http://localhost:3000`.

### 4. Production checks

```bash
npm run build && npm start   # frontend
npm run lint                 # frontend lint
```

> Both servers must run at the same time: the frontend requires the API at `NEXT_PUBLIC_API_URL`, and the backend resolves the JWT JWKS from `CLIENT_URL`.

---

## Environment Variables

Never commit `.env` files. Values below are descriptions only — no secrets are included.

### Frontend (`B14-A8-Cat_Harry_Frontend/.env`)

| Variable                   | Description                                                           |
| -------------------------- | --------------------------------------------------------------------- |
| `MONGODB_URI`            | MongoDB connection string used by Better Auth                         |
| `MONGODB_DB`             | Database name used by Better Auth (e.g. `studiospace`)              |
| `BETTER_AUTH_SECRET`     | Secret used to sign/verify Better Auth cookies and tokens             |
| `BETTER_AUTH_URL`        | Browser-facing origin of the frontend, e.g. `http://localhost:3000` |
| `GOOGLE_CLIENT_ID`       | Google OAuth client ID                                                |
| `GOOGLE_CLIENT_SECRET`   | Google OAuth client secret                                            |
| `NEXT_PUBLIC_API_URL`    | Base URL of the Express API, e.g. `http://localhost:8000`           |
| `NEXT_PUBLIC_CLIENT_URL` | Present in the local config; currently not consumed by `src/`       |

### Backend (`B14-A8-Cat_Harry_Backend/.env`)

| Variable        | Description                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------- |
| `MONGODB_URI` | MongoDB connection string used by the Express API                                            |
| `CLIENT_URL`  | Frontend origin used to fetch the JWKS at `/api/auth/jwks`, e.g. `http://localhost:3000` |
| `PORT`        | Optional API port; defaults to `8000`                                                      |
| `DB_NAME`     | Optional API database name; defaults to `studiospace`                                      |

The backend `.env` may also contain copied frontend variables; only the ones listed above are read by the server code.

---

## Examiner Test Credentials

| Account       | Email           | Password    |
| ------------- | --------------- | ----------- |
| Test Account  | siyam@gmail.com | Siyam1234   |

Suggested checks with the test accounts:

1. Register or log in, then confirm the avatar dropdown appears in the navbar.
2. Add a studio via `/add-studio` and verify it appears in `/my-listings`.
3. Open `/studios`, filter by category, and open a studio detail page.
4. Book an hourly slot; verify the booking appears as **Pending** in `/my-bookings`.
5. Log in as the host and confirm/reject the request from `/host-bookings`; verify the guest's status changes too.
6. Download the PDF invoice from a confirmed booking and toggle the light/dark theme.

---

## Notes

- Studio photos are downscaled in the browser and stored in MongoDB as compact data URLs; there is no separate image-hosting upload endpoint.
- Overlap checking for busy hours currently runs in the client before a booking is submitted.
