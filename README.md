# Real-Time Vehicle Tracking System

Real-Time Vehicle Tracking System is a smart transportation application that helps passengers check bus availability, upcoming timings, current bus locations, estimated arrival times and nearby bus stops.

The system also provides traffic delay information, fuel types, emission standards, favourite buses and arrival alerts.

The project uses Node.js, Express.js, JavaScript, React Native, Expo and PostgreSQL. The backend is deployed on Render, and the Android application is available as an APK.

Pune is used as the prototype city, with simulated GPS and traffic data to demonstrate the proposed transportation system.

> **Note:** All bus routes, timings, GPS positions and traffic conditions are **simulated demo data** — not official PMPML live data.

---

## Technologies

| Layer    | Technology |
|----------|-----------|
| Backend  | Node.js, Express.js |
| Database | PostgreSQL (Supabase) |
| Website  | HTML, CSS, Vanilla JavaScript |
| Mobile   | React Native, Expo (JavaScript) |

---

## Folder Structure

```
real-time-vehicle-tracking-system/
├── backend/
│   ├── server.js         # Express server — all API routes
│   ├── eta.js            # Haversine ETA + traffic delay calculations
│   ├── simulation.js     # Bus movement simulation
│   ├── data/
│   │   ├── buses.json    # 6 sample PMPML-inspired Pune buses
│   │   ├── stops.json    # 18 Pune bus stops with GPS coordinates
│   │   ├── routes.json   # 5 routes linking buses to stops
│   │   ├── locations.json # Simulated GPS positions (reset to demo values)
│   │   ├── schedules.json # 7 sample timetables
│   │   └── traffic.json  # Simulated traffic conditions per route
│   └── package.json
├── frontend/
│   ├── index.html        # Single-page web dashboard
│   ├── style.css
│   └── script.js         # Bus listing, search, filters, map, ETA display
├── mobile/
│   ├── App.js            # React Navigation stack (Home → BusList → BusDetails)
│   ├── screens/          # HomeScreen, BusListScreen, BusDetailsScreen
│   ├── components/       # ArrivalAlerts, NearbyStops, LiveLocation, Favourites
│   ├── services/         # API client, notifications, storage, config
│   ├── utils/            # Haversine distance helper
│   └── package.json
├── .gitignore
└── README.md
```

---

## How to Run (Local Development)

### Backend

```bash
cd backend
npm install
npm run dev
```

Server starts at **http://localhost:3000** with automatic simulation.

### Mobile App

Edit `mobile/services/config.js` and set `LOCAL_API_URL` to your machine's IP:
- Android emulator: `http://10.0.2.2:3000/api`
- Real phone (same Wi-Fi): `http://<your-local-IP>:3000/api`

Then:
```bash
cd mobile
npm install
npx expo start
```
Scan the QR code with **Expo Go**.

---

## Deployment Guide

### 1. Supabase (Database)

1. Create a free project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** and run `backend/supabase/schema.sql` (creates all 6 tables + RLS policies)
3. Run `backend/supabase/seed.sql` (imports all demo data)
4. Go to **Project Settings → Database → Connection string (URI)** and copy it

### 2. Render (Backend + Website)

1. Push this repository to GitHub (already done)
2. Create a new **Web Service** at [render.com](https://render.com)
3. Connect your GitHub repository
4. Set the following:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add these **Environment Variables** in the Render dashboard:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Supabase connection URI from step 1 |
| `NODE_ENV` | `production` |

6. Click **Deploy**

Your API is live at `https://<your-service>.onrender.com/api/buses`

To serve the website from Render too, add a **Static Site** service pointing at the `frontend/` folder, or serve it directly from the Express backend (already configured via `express.static`).

> The simulation runs continuously on Render (persistent process).
> `POST /api/simulate` endpoints are available for manual testing.

### 3. Mobile APK (Expo EAS)

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. In the Expo dashboard, add the environment variable:
   - **Name:** `EXPO_PUBLIC_API_URL`
   - **Value:** `https://<your-service>.onrender.com/api`
4. Build:
```bash
cd mobile
eas build --platform android --profile preview
```
Download the APK from the EAS build page and install on your phone.

> **Never** commit `.env` files or database keys. The `.gitignore`
> already excludes them. Only `DATABASE_URL` is needed server-side
> (Render environment variables) — no keys are embedded in the
> mobile or web code.

---

## Key API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/buses` | All buses with journey status |
| GET | `/api/buses/:id` | Single bus |
| GET | `/api/buses/:id/route` | Bus route with ordered stops |
| GET | `/api/buses/:id/location` | Simulated GPS location |
| GET | `/api/buses/:id/eta` | Traffic-adjusted ETA to upcoming stops |
| GET | `/api/buses/:id/traffic` | Traffic conditions for the bus route |
| GET | `/api/buses/:id/schedules` | Timetables for a bus |
| GET | `/api/stops` | All bus stops |
| GET | `/api/stops/:id/upcoming-buses` | Buses arriving at a stop today |
| GET | `/api/routes` | All routes with stop details |
| GET | `/api/schedules` | All timetables |
| GET | `/api/traffic` | All simulated traffic records |
| GET | `/api/locations` | All simulated GPS locations |
| POST | `/api/simulate/:busId` | Move one bus one step |
| POST | `/api/simulate` | Move all buses one step |

---

## Features Implemented

**Backend**
- Express REST API with 16 endpoints
- Production: Supabase (PostgreSQL) via `db.js`; Development: local JSON files
- Deterministic per-request GPS simulation in production (no background timers)
- Automatic GPS updates every 10 seconds in local development
- Traffic-adjusted ETA calculations
- Bus schedule and timetable data
- Upcoming bus queries by stop and time (IST-aware)
- Startup validation for all data files

**Web Dashboard**
- Live bus cards with journey status badges
- Search and filter by source, destination, fuel type, status
- View route with ordered stops
- View simulated GPS location on OpenStreetMap
- Traffic-adjusted ETA table with auto-refresh
- Upcoming buses at stop selector
- Dynamic summary statistics
- Responsive layout (mobile + desktop)

**Mobile App**
- Stack navigation: Home → Bus List → Bus Details
- Nearby stops using device GPS
- Bus arrival notifications
- Favourite buses (local storage)
- Live location display
- Traffic-adjusted ETA display

---

## Important Notes

- All GPS data is **simulated** — not real HRTC tracking
- All schedules are **sample demo data** — not official PMPML timetables
- Traffic conditions are **simulated** — not from real traffic systems
- The system is a college project demonstrating the architecture of a real-time tracking system

---

## Project Progress

- [x] Day 1 — Project setup, bus data API, search, filters, dashboard UI
- [x] Day 2 — Bus stops, routes, simulated GPS, location API, map display
- [x] Day 3 — Bus movement simulation, automatic updates, ETA calculations
- [x] Day 4 — Schedules, traffic, sustainability data, journey status
- [x] Day 5 — Dashboard stats, React Native mobile app with navigation
