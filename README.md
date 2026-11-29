# Real-Time Vehicle Tracking System

A college project (7-day build) that tracks simulated PMPML bus locations across Pune city.
All bus routes, timings, GPS positions and traffic conditions are **simulated demo data** — not official PMPML live data.
Includes a web dashboard, a Node.js backend, and a React Native mobile app.

---

## Technologies

| Layer    | Technology |
|----------|-----------|
| Backend  | Node.js, Express.js |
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

## How to Run

### Backend

```bash
cd backend
npm install
npm start          # production
npm run dev        # auto-restart on file changes (Node --watch)
```

Server starts at **http://localhost:3000**
The web dashboard opens automatically at that URL.

### Mobile App

```bash
cd mobile
npm install
npx expo start
```

**Configure your IP first** — edit `mobile/services/config.js` and set `API_URL` to your computer's local IP address (see comments in that file).
The backend server must be running and on the same Wi-Fi network as your phone.

For the **Android emulator**: use `http://10.0.2.2:3000/api`
For a **real phone**: use `http://<your-computer-local-IP>:3000/api`

Scan the QR code with **Expo Go** on your phone (Android or iOS).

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
- Simulated bus movement along routes (Haversine path stepping)
- Automatic GPS updates every 10 seconds (setInterval)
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
