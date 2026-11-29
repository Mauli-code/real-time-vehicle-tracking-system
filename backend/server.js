// server.js
// This is the main backend file.
// It creates an Express web server, serves the frontend files,
// and provides API routes for the application.

const express = require('express'); // Load the Express library
const path = require('path');       // Built-in Node.js module for handling file paths
const fs = require('fs');           // Built-in Node.js module for reading files

const app = express(); // Create an Express application
const PORT = 3000;     // The port the server will listen on

// --- Load Bus Data ---
// Read buses.json once when the server starts and store it in memory.
// fs.readFileSync reads the file contents as a string.
// JSON.parse converts that string into a JavaScript array we can work with.
const busesFilePath = path.join(__dirname, 'data', 'buses.json');
const buses = JSON.parse(fs.readFileSync(busesFilePath, 'utf-8'));

// validateBusSustainability()
// Checks fuelType and emissionStandard on every bus at server startup.
// Prints a warning for any problem — does not crash the server.
function validateBusSustainability(busList) {
  const VALID_FUEL_TYPES  = ['Diesel', 'CNG', 'Electric'];
  const VALID_EMISSIONS   = ['BS-IV', 'BS-VI', 'Not Applicable'];

  busList.forEach(function (bus) {
    const label = 'buses.json (id: ' + bus.id + ')';

    // If fuelType is missing, default it to 'Unknown' for safe API responses
    if (!bus.fuelType) {
      console.warn('⚠ WARNING ' + label + ' — missing fuelType, defaulting to Unknown');
      bus.fuelType = 'Unknown';
    } else if (!VALID_FUEL_TYPES.includes(bus.fuelType)) {
      console.warn('⚠ WARNING ' + label + ' — invalid fuelType: ' + bus.fuelType);
    }

    // If emissionStandard is missing, default it to 'Unknown'
    if (!bus.emissionStandard) {
      console.warn('⚠ WARNING ' + label + ' — missing emissionStandard, defaulting to Unknown');
      bus.emissionStandard = 'Unknown';
    } else if (!VALID_EMISSIONS.includes(bus.emissionStandard)) {
      console.warn('⚠ WARNING ' + label + ' — invalid emissionStandard: ' + bus.emissionStandard);
    }

    // Electric buses must use "Not Applicable" — not BS-IV or BS-VI
    if (bus.fuelType === 'Electric' && bus.emissionStandard !== 'Not Applicable') {
      console.warn('⚠ WARNING ' + label + ' — Electric bus should have emissionStandard "Not Applicable"');
    }

    // Diesel and CNG buses must have a real emission standard
    if (
      (bus.fuelType === 'Diesel' || bus.fuelType === 'CNG') &&
      bus.emissionStandard === 'Not Applicable'
    ) {
      console.warn('⚠ WARNING ' + label + ' — Diesel/CNG bus should not use "Not Applicable"');
    }
  });

  console.log('✔ Bus sustainability validation complete (' + busList.length + ' buses checked)');
}

validateBusSustainability(buses);

// --- Load Bus Stops Data ---
// Same approach as buses — read stops.json once at startup and keep it in memory.
const stopsFilePath = path.join(__dirname, 'data', 'stops.json');
const stops = JSON.parse(fs.readFileSync(stopsFilePath, 'utf-8'));

// --- Load Routes Data ---
// Read routes.json once at startup.
// Each route has an ordered array of stopIds that link to stops.json.
const routesFilePath = path.join(__dirname, 'data', 'routes.json');
const routes = JSON.parse(fs.readFileSync(routesFilePath, 'utf-8'));

// --- Load & Validate GPS Location Data ---
// Read locations.json once at startup and store in memory.
const locationsFilePath = path.join(__dirname, 'data', 'locations.json');
const locations = JSON.parse(fs.readFileSync(locationsFilePath, 'utf-8'));

// --- Load Simulation Module ---
// simulation.js handles bus movement logic.
// It is a separate module loaded with require() — same as Express.
const simulation = require('./simulation');

// --- Load ETA Module ---
// eta.js calculates estimated arrival times from current location and route data.
const eta = require('./eta');

// --- Load & Validate Schedule Data ---
const schedulesFilePath = path.join(__dirname, 'data', 'schedules.json');
const schedules = JSON.parse(fs.readFileSync(schedulesFilePath, 'utf-8'));

// validateSchedules()
// Runs simple checks on schedules.json at server startup.
// Prints a warning for any problem found — does not crash the server.
function validateSchedules(scheduleList, busList, routeList) {
  const TIME_REGEX = /^\d{2}:\d{2}$/; // matches HH:MM format
  const VALID_DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const seenIds = [];

  scheduleList.forEach(function (sch, i) {
    const label = 'schedules.json[' + i + '] (id: ' + sch.id + ')';

    // Check 1: unique ID
    if (seenIds.includes(sch.id)) {
      console.warn('⚠ WARNING ' + label + ' — duplicate schedule ID');
    } else {
      seenIds.push(sch.id);
    }

    // Check 2: busId exists
    const bus = busList.find(function (b) { return b.id === sch.busId; });
    if (!bus) {
      console.warn('⚠ WARNING ' + label + ' — busId "' + sch.busId + '" not found');
    }

    // Check 3: routeId exists
    const route = routeList.find(function (r) { return r.id === sch.routeId; });
    if (!route) {
      console.warn('⚠ WARNING ' + label + ' — routeId "' + sch.routeId + '" not found');
    }

    // Check 4: schedule route matches bus route
    if (bus && route && bus.routeId !== sch.routeId) {
      console.warn('⚠ WARNING ' + label + ' — routeId does not match bus.routeId');
    }

    // Check 5: departure and arrival time format
    if (!TIME_REGEX.test(sch.departureTime)) {
      console.warn('⚠ WARNING ' + label + ' — invalid departureTime: ' + sch.departureTime);
    }
    if (!TIME_REGEX.test(sch.arrivalTime)) {
      console.warn('⚠ WARNING ' + label + ' — invalid arrivalTime: ' + sch.arrivalTime);
    }

    // Check 6: operating days are valid
    if (Array.isArray(sch.operatingDays)) {
      sch.operatingDays.forEach(function (day) {
        if (!VALID_DAYS.includes(day)) {
          console.warn('⚠ WARNING ' + label + ' — invalid day: ' + day);
        }
      });
    }

    // Check 7: stop timings use valid time format and belong to the route
    if (Array.isArray(sch.stopTimings) && route) {
      sch.stopTimings.forEach(function (st, j) {
        const stLabel = label + ' stopTimings[' + j + ']';
        if (!route.stopIds.includes(st.stopId)) {
          console.warn('⚠ WARNING ' + stLabel + ' — stopId "' + st.stopId + '" not in route');
        }
        if (!TIME_REGEX.test(st.arrivalTime)) {
          console.warn('⚠ WARNING ' + stLabel + ' — invalid arrivalTime: ' + st.arrivalTime);
        }
        if (!TIME_REGEX.test(st.departureTime)) {
          console.warn('⚠ WARNING ' + stLabel + ' — invalid departureTime: ' + st.departureTime);
        }
      });
    }
  });

  console.log('✔ Schedule data validation complete (' + scheduleList.length + ' schedules checked)');
}

validateSchedules(schedules, buses, routes);

// --- Load & Validate Traffic Data ---
const trafficFilePath = path.join(__dirname, 'data', 'traffic.json');
const trafficData = JSON.parse(fs.readFileSync(trafficFilePath, 'utf-8'));

// validateTraffic()
// Runs simple checks on traffic.json at server startup.
// Warns about invalid records — does not crash the server.
function validateTraffic(trafficList, routeList) {
  const VALID_LEVELS = ['light', 'moderate', 'heavy'];
  // Expected delay in minutes for each traffic level
  const EXPECTED_DELAYS = { light: 0, moderate: 5, heavy: 15 };
  const seenRouteIds = [];

  trafficList.forEach(function (record, i) {
    const label = 'traffic.json[' + i + '] (routeId: ' + record.routeId + ')';

    // Check 1: routeId exists
    const routeExists = routeList.find(function (r) { return r.id === record.routeId; });
    if (!routeExists) {
      console.warn('⚠ WARNING ' + label + ' — routeId not found in routes.json');
    }

    // Check 2: no duplicate routeIds
    if (seenRouteIds.includes(record.routeId)) {
      console.warn('⚠ WARNING ' + label + ' — duplicate routeId');
    } else {
      seenRouteIds.push(record.routeId);
    }

    // Check 3: valid traffic level
    if (!VALID_LEVELS.includes(record.trafficLevel)) {
      console.warn('⚠ WARNING ' + label + ' — invalid trafficLevel: ' + record.trafficLevel);
    }

    // Check 4: delay must be a non-negative number
    if (typeof record.delayMinutes !== 'number' || record.delayMinutes < 0) {
      console.warn('⚠ WARNING ' + label + ' — invalid delayMinutes: ' + record.delayMinutes);
    }

    // Check 5: delay matches the traffic level
    if (
      VALID_LEVELS.includes(record.trafficLevel) &&
      typeof record.delayMinutes === 'number' &&
      record.delayMinutes !== EXPECTED_DELAYS[record.trafficLevel]
    ) {
      console.warn('⚠ WARNING ' + label +
        ' — delayMinutes (' + record.delayMinutes + ') does not match expected for ' +
        record.trafficLevel + ' (' + EXPECTED_DELAYS[record.trafficLevel] + ')');
    }
  });

  console.log('✔ Traffic data validation complete (' + trafficList.length + ' records checked)');
}

validateTraffic(trafficData, routes);

// validateLocations(locations, buses)
// Runs simple checks on the locations array when the server starts.
// If any record is invalid, a warning is printed to the console.
// The server still starts — invalid records are logged, not crashed on.
function validateLocations(locationList, busList) {
  const seenBusIds = []; // track bus IDs we have already seen (for duplicate check)

  locationList.forEach(function (loc, index) {
    const label = 'locations.json[' + index + '] (busId: ' + loc.busId + ')';

    // Check 1: busId must match an existing bus
    const busExists = busList.find(function (b) { return b.id === loc.busId; });
    if (!busExists) {
      console.warn('⚠ WARNING ' + label + ' — busId does not match any bus in buses.json');
    }

    // Check 2: latitude must be between -90 and 90
    if (typeof loc.latitude !== 'number' || loc.latitude < -90 || loc.latitude > 90) {
      console.warn('⚠ WARNING ' + label + ' — invalid latitude: ' + loc.latitude);
    }

    // Check 3: longitude must be between -180 and 180
    if (typeof loc.longitude !== 'number' || loc.longitude < -180 || loc.longitude > 180) {
      console.warn('⚠ WARNING ' + label + ' — invalid longitude: ' + loc.longitude);
    }

    // Check 4: speed must be a non-negative number
    if (typeof loc.speed !== 'number' || loc.speed < 0) {
      console.warn('⚠ WARNING ' + label + ' — invalid speed: ' + loc.speed);
    }

    // Check 5: no duplicate busId entries
    if (seenBusIds.includes(loc.busId)) {
      console.warn('⚠ WARNING ' + label + ' — duplicate busId found');
    } else {
      seenBusIds.push(loc.busId);
    }
  });

  console.log('✔ Location data validation complete (' + locationList.length + ' records checked)');
}

// Run validation immediately when the server starts
validateLocations(locations, buses);

// --- Middleware ---

// Serve all files inside the "frontend" folder as static files.
// When someone visits http://localhost:3000, Express looks inside
// ../frontend and sends back index.html automatically.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Allow Express to read JSON from incoming request bodies
app.use(express.json());

// --- API Routes ---

// GET /api/health
// A simple health check route.
// When called, it confirms the server is up and running.
// Returns: { "status": "ok" }
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// getJourneyStatus(bus)
// Returns one of four status strings based on bus availability and location.
//
// Logic:
//   - If bus.available is false → 'unavailable'
//   - If location exists and speed > 0 → 'running'
//   - If ETA module says 'arrived' → 'arrived'
//   - Otherwise → 'scheduled'
//
// Reads locations.json fresh so status reflects the current simulation state.
function getJourneyStatus(bus) {
  if (!bus.available) return 'unavailable';

  // Read the latest location for this bus
  try {
    const freshLocs = JSON.parse(fs.readFileSync(locationsFilePath, 'utf-8'));
    const loc = freshLocs.find((l) => l.busId === bus.id);

    if (loc) {
      // Bus is actively moving
      if (loc.speed > 0) return 'running';

      // Check if the bus has reached its final stop (speed 0 at destination)
      // Use the ETA module's arrived detection
      const etaResult = eta.calculateETA(bus.id);
      if (etaResult && etaResult.status === 'arrived') return 'arrived';
    }
  } catch (err) {
    // If location read fails, fall through to 'scheduled'
  }

  return 'scheduled';
}

// GET /api/buses
// Returns the full list of all buses, enriched with journeyStatus.
app.get('/api/buses', (req, res) => {
  const enriched = buses.map(function (bus) {
    return Object.assign({}, bus, { journeyStatus: getJourneyStatus(bus) });
  });
  res.json(enriched);
});

// GET /api/buses/:id
// Returns a single bus enriched with journeyStatus.
app.get('/api/buses/:id', (req, res) => {
  const busId = req.params.id;
  const bus = buses.find((b) => b.id === busId);

  if (!bus) {
    return res.status(404).json({ error: 'Bus not found' });
  }

  res.json(Object.assign({}, bus, { journeyStatus: getJourneyStatus(bus) }));
});

// --- Bus Stops API Routes ---

// GET /api/stops
// Returns the full list of all bus stops as a JSON array.
// Example response: [ { "id": "STOP001", "name": "Swargate Bus Stop", ... }, ... ]
app.get('/api/stops', (req, res) => {
  // Enrich each stop with the routes that serve it
  const enriched = stops.map(function (stop) {
    const servingRoutes = routes
      .filter(function (r) { return r.stopIds.includes(stop.id); })
      .map(function (r) { return { id: r.id, routeName: r.routeName }; });
    return Object.assign({}, stop, { servingRoutes: servingRoutes });
  });
  res.json(enriched);
});

// GET /api/stops/:id
// Returns a single bus stop whose id matches the value in the URL.
//
// Example: GET /api/stops/STOP001  →  returns Swargate Bus Stop
// Example: GET /api/stops/STOP999  →  returns 404 { "error": "Stop not found" }
app.get('/api/stops/:id', (req, res) => {
  const stopId = req.params.id;                            // Read the id from the URL
  const stop = stops.find((s) => s.id === stopId);         // Search the array for a match

  if (!stop) {
    // No stop matched — send a 404 (Not Found) status with an error message
    return res.status(404).json({ error: 'Stop not found' });
  }

  res.json(stop); // Stop found — send it back as JSON
});

// --- Routes API ---

// getStopsForRoute(route)
// A helper function used by both /api/routes/:id and /api/buses/:id/route.
// Takes a route object and returns the same route but with the full stop
// objects attached, in the order defined by route.stopIds.
//
// route.stopIds is an array like ["STOP001", "STOP004", "STOP006"].
// array.map() loops through each ID and uses array.find() to look up
// the matching stop object from the stops array.
// The result is a new array of full stop objects in travel order.
function getStopsForRoute(route) {
  const orderedStops = route.stopIds.map(function (stopId) {
    return stops.find(function (s) { return s.id === stopId; });
  });

  // Return the route with a new field "stops" containing the full stop details.
  // We use Object.assign to copy all existing route fields and add "stops".
  return Object.assign({}, route, { stops: orderedStops });
}

// GET /api/routes
// Returns all routes. Each route includes the full stop details in order.
app.get('/api/routes', (req, res) => {
  // Build the enriched version of every route and send the array
  const enrichedRoutes = routes.map(getStopsForRoute);
  res.json(enrichedRoutes);
});

// GET /api/routes/:id
// Returns one route by ID, with its ordered stop details included.
//
// Example: GET /api/routes/ROUTE001  →  Swargate-Pune Station route with 4 stops
// Example: GET /api/routes/ROUTE999  →  404 { "error": "Route not found" }
app.get('/api/routes/:id', (req, res) => {
  const routeId = req.params.id;
  const route = routes.find((r) => r.id === routeId);

  if (!route) {
    return res.status(404).json({ error: 'Route not found' });
  }

  res.json(getStopsForRoute(route));
});

// GET /api/buses/:id/route
// Returns the route that belongs to a specific bus, with ordered stop details.
// This is a nested route — the bus ID comes first, then /route at the end.
//
// Example: GET /api/buses/BUS001/route  →  ROUTE001 with 4 stops
// Example: GET /api/buses/BUS999/route  →  404 { "error": "Bus not found" }
// Example: GET /api/buses/BUS001/route  →  404 if bus has no routeId linked
app.get('/api/buses/:id/route', (req, res) => {
  const busId = req.params.id;
  const bus = buses.find((b) => b.id === busId);

  if (!bus) {
    return res.status(404).json({ error: 'Bus not found' });
  }

  // Check whether this bus has a routeId field
  if (!bus.routeId) {
    return res.status(404).json({ error: 'No route assigned to this bus' });
  }

  // Look up the route using the bus's routeId
  const route = routes.find((r) => r.id === bus.routeId);

  if (!route) {
    return res.status(404).json({ error: 'Route not found for this bus' });
  }

  res.json(getStopsForRoute(route));
});

// --- GPS Locations API ---

// buildLocationResponse(location, bus)
// A helper function used by both location endpoints.
// Takes a raw location record and its matching bus object, and returns
// a clean response object that includes busNumber and simulated: true.
//
// We use Object.assign() to copy all fields from the location record,
// then add the extra fields on top. The original location object is
// not modified.
function buildLocationResponse(location, bus) {
  return Object.assign({}, location, {
    busNumber: bus.busNumber,  // pull busNumber from the matching bus record
    simulated: true            // clearly flag this as simulated demo data
  });
}

// GET /api/locations
// Returns the simulated GPS location for every bus.
// Each result includes busId, busNumber, latitude, longitude,
// speed, lastUpdated, and simulated: true.
// Reads locations.json fresh each time so simulation updates are reflected.
app.get('/api/locations', (req, res) => {
  const freshLocations = JSON.parse(fs.readFileSync(locationsFilePath, 'utf-8'));

  const enrichedLocations = freshLocations.map(function (location) {
    const bus = buses.find(function (b) { return b.id === location.busId; });
    if (!bus) {
      return location;
    }
    return buildLocationResponse(location, bus);
  });

  res.json(enrichedLocations);
});

// GET /api/locations/:busId
// Returns the simulated GPS location for one specific bus.
// Reads locations.json fresh each time so simulation updates are reflected.
app.get('/api/locations/:busId', (req, res) => {
  const busId          = req.params.busId;
  const freshLocations = JSON.parse(fs.readFileSync(locationsFilePath, 'utf-8'));
  const location       = freshLocations.find((loc) => loc.busId === busId);

  if (!location) {
    return res.status(404).json({ error: 'Location not found for this bus' });
  }

  const bus = buses.find((b) => b.id === busId);
  if (!bus) {
    return res.status(404).json({ error: 'Bus not found' });
  }

  res.json(buildLocationResponse(location, bus));
});

// GET /api/buses/:id/location
// Returns the simulated GPS location of a specific bus.
// Reads locations.json fresh each time so simulation updates are reflected.
app.get('/api/buses/:id/location', (req, res) => {
  const busId = req.params.id;

  const bus = buses.find((b) => b.id === busId);
  if (!bus) {
    return res.status(404).json({ error: 'Bus not found' });
  }

  const freshLocations = JSON.parse(fs.readFileSync(locationsFilePath, 'utf-8'));
  const location       = freshLocations.find((loc) => loc.busId === busId);
  if (!location) {
    return res.status(404).json({ error: 'No location data found for this bus' });
  }

  res.json(buildLocationResponse(location, bus));
});

// --- Schedule APIs ---

// getISTDateTime()
// Returns the current date and time in Indian Standard Time (IST, UTC+5:30).
// We use Intl.DateTimeFormat to get IST parts reliably on any machine.
function getISTDateTime() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour:    '2-digit',
    minute:  '2-digit',
    hour12:  false
  });
  const parts = fmt.formatToParts(now);
  const get   = (type) => parts.find((p) => p.type === type).value;
  const weekday = get('weekday');
  const hour    = parseInt(get('hour'),   10);
  const minute  = parseInt(get('minute'), 10);
  return { weekday, minutesSinceMidnight: hour * 60 + minute };
}

// parseTime(timeStr)
// Converts "HH:MM" into total minutes since midnight.
// Example: "09:30" → 570
function parseTime(timeStr) {
  const parts = timeStr.split(':');
  return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

// GET /api/stops/:id/upcoming-buses
// Returns buses scheduled to arrive at the given stop later today (IST).
// Excludes arrivals whose scheduled time has already passed.
// Sorted by scheduled arrival time, earliest first.
app.get('/api/stops/:id/upcoming-buses', (req, res) => {
  const stopId = req.params.id;

  // Check the stop exists
  const stop = stops.find((s) => s.id === stopId);
  if (!stop) {
    return res.status(404).json({ error: 'Stop not found' });
  }

  const { weekday, minutesSinceMidnight } = getISTDateTime();

  const upcoming = [];

  // Loop through every schedule and check if it serves this stop today
  schedules.forEach(function (sch) {

    // 1. Does this schedule operate today?
    if (!sch.operatingDays.includes(weekday)) return;

    // 2. Does the route for this schedule pass through this stop?
    const stopTiming = sch.stopTimings.find((st) => st.stopId === stopId);
    if (!stopTiming) return;

    // 3. Has this arrival already passed?
    const arrivalMins = parseTime(stopTiming.arrivalTime);
    if (arrivalMins <= minutesSinceMidnight) return;

    // 4. Look up the bus for extra details
    const bus   = buses.find((b) => b.id === sch.busId);
    const route = routes.find((r) => r.id === sch.routeId);
    if (!bus || !route) return;

    // 5. How many minutes until this bus arrives?
    const minsUntilArrival = arrivalMins - minutesSinceMidnight;

    upcoming.push({
      scheduleId:       sch.id,
      busId:            bus.id,
      busNumber:        bus.busNumber,
      source:           route.source,
      destination:      route.destination,
      scheduledArrival: stopTiming.arrivalTime,
      scheduledDeparture: stopTiming.departureTime,
      minsUntilArrival: minsUntilArrival,
      available:        bus.available,
      note:             'SAMPLE DEMO DATA — not official PMPML schedule'
    });
  });

  // Sort by arrival time (earliest first)
  upcoming.sort(function (a, b) {
    return parseTime(a.scheduledArrival) - parseTime(b.scheduledArrival);
  });

  res.json({
    stopId:   stopId,
    stopName: stop.name,
    city:     stop.city,
    day:      weekday,
    upcoming: upcoming
  });
});

// Returns all bus schedules.
app.get('/api/schedules', (req, res) => {
  res.json(schedules);
});

// GET /api/schedules/:id
// Returns a single schedule by its ID.
// Returns 404 if the schedule does not exist.
app.get('/api/schedules/:id', (req, res) => {
  const schedule = schedules.find((s) => s.id === req.params.id);
  if (!schedule) {
    return res.status(404).json({ error: 'Schedule not found' });
  }
  res.json(schedule);
});

// GET /api/buses/:id/schedules
// Returns all schedules for a specific bus.
// Enriches each schedule with busNumber and routeName for convenience.
// Returns 404 if the bus does not exist.
// Returns an empty array if the bus exists but has no schedules.
app.get('/api/buses/:id/schedules', (req, res) => {
  const busId = req.params.id;
  const bus   = buses.find((b) => b.id === busId);

  if (!bus) {
    return res.status(404).json({ error: 'Bus not found' });
  }

  // Filter schedules that belong to this bus
  const busSchedules = schedules.filter((s) => s.busId === busId);

  // Enrich each schedule with busNumber and routeName
  const enriched = busSchedules.map(function (sch) {
    const route = routes.find((r) => r.id === sch.routeId);
    return Object.assign({}, sch, {
      busNumber: bus.busNumber,
      routeName: route ? route.routeName : null
    });
  });

  res.json({
    busId:     busId,
    busNumber: bus.busNumber,
    schedules: enriched
  });
});

// --- Traffic API ---

// GET /api/traffic
// Returns all simulated traffic records.
app.get('/api/traffic', (req, res) => {
  // Add simulated: true to every record
  const enriched = trafficData.map(function (t) {
    return Object.assign({}, t, { simulated: true });
  });
  res.json(enriched);
});

// GET /api/routes/:id/traffic
// Returns traffic information for a specific route.
// Returns 404 if the route does not exist.
// Returns a clear status if traffic data is unavailable for this route.
app.get('/api/routes/:id/traffic', (req, res) => {
  const routeId = req.params.id;

  // Check the route exists
  const route = routes.find((r) => r.id === routeId);
  if (!route) {
    return res.status(404).json({ error: 'Route not found' });
  }

  // Look for a traffic record for this route
  const traffic = trafficData.find((t) => t.routeId === routeId);

  if (!traffic) {
    // Route exists but no traffic data — return a default "unavailable" response
    return res.json({
      routeId:      routeId,
      routeName:    route.routeName,
      trafficLevel: 'unavailable',
      delayMinutes: 0,
      description:  'No traffic information available for this route.',
      simulated:    true
    });
  }

  res.json(Object.assign({}, traffic, {
    routeName: route.routeName,
    simulated: true
  }));
});

// GET /api/buses/:id/traffic
// Finds the bus, reads its assigned route, and returns that route's traffic.
// Returns 404 if the bus does not exist.
app.get('/api/buses/:id/traffic', (req, res) => {
  const busId = req.params.id;
  const bus   = buses.find((b) => b.id === busId);

  if (!bus) {
    return res.status(404).json({ error: 'Bus not found' });
  }

  if (!bus.routeId) {
    return res.json({
      busId:        busId,
      busNumber:    bus.busNumber,
      trafficLevel: 'unavailable',
      delayMinutes: 0,
      description:  'No route assigned to this bus.',
      simulated:    true
    });
  }

  const route   = routes.find((r) => r.id === bus.routeId);
  const traffic = trafficData.find((t) => t.routeId === bus.routeId);

  if (!traffic) {
    return res.json({
      busId:        busId,
      busNumber:    bus.busNumber,
      routeId:      bus.routeId,
      routeName:    route ? route.routeName : null,
      trafficLevel: 'unavailable',
      delayMinutes: 0,
      description:  'No traffic information available for this route.',
      simulated:    true
    });
  }

  res.json(Object.assign({}, traffic, {
    busId:     busId,
    busNumber: bus.busNumber,
    routeName: route ? route.routeName : null,
    simulated: true
  }));
});

// --- ETA API ---

// GET /api/buses/:id/eta
// Returns estimated arrival times for a bus to reach its upcoming stops.
// Uses the bus's current simulated location and speed from locations.json.
//
// Example: GET /api/buses/BUS001/eta
app.get('/api/buses/:id/eta', (req, res) => {
  const busId = req.params.id;
  const result = eta.calculateETA(busId);

  // If the result contains an 'error' field, something went wrong
  if (result.error) {
    if (result.error === 'Bus not found') {
      return res.status(404).json(result);
    }
    return res.status(400).json(result);
  }

  res.json(result);
});

// --- Simulation API ---
// Moves a single bus one step along its route.
// Returns the movement result — previous and new coordinates.
//
// Example: POST /api/simulate/BUS001
// Use POST (not GET) because this action changes data on the server.
app.post('/api/simulate/:busId', (req, res) => {
  const busId = req.params.busId;

  // Call moveBus() from simulation.js
  const result = simulation.moveBus(busId);

  if (!result) {
    return res.status(404).json({ error: 'Could not simulate movement for bus: ' + busId });
  }

  // Reload the locations data so subsequent GET /api/locations calls
  // return the updated coordinates written by simulation.js
  simulation.reloadData();

  res.json(result);
});

// POST /api/simulate
// Moves ALL buses one step along their routes.
// Returns an array of movement results.
app.post('/api/simulate', (req, res) => {
  const results = simulation.runAllBuses();

  // Reload data so GET /api/locations reflects the new positions
  simulation.reloadData();

  res.json(results);
});

// --- Start the Server ---
// Begin listening for incoming requests on port 3000.
// Once the server is ready, we start the automatic location simulation.

// SIMULATION_INTERVAL controls how often bus positions are updated (in milliseconds).
// 10000 = 10 seconds. Easy to change for testing or demos.
const SIMULATION_INTERVAL = 10000;

// simulationTimer holds the ID returned by setInterval().
// We store it so we can stop the timer cleanly when the server shuts down.
// null means the timer is not running yet.
let simulationTimer = null;

// startSimulation()
// Starts a repeating timer that calls simulation.runAllBuses() every
// SIMULATION_INTERVAL milliseconds.
//
// setInterval(callback, delay) is a built-in Node.js function.
// It runs the callback function repeatedly, waiting 'delay' ms between each run.
// It returns a timer ID that we can pass to clearInterval() to stop it.
//
// We check simulationTimer !== null first to make sure we do not accidentally
// start two timers running at the same time (which would cause double updates).
function startSimulation() {
  if (simulationTimer !== null) {
    console.log('Simulation is already running. Not starting a second timer.');
    return;
  }

  simulationTimer = setInterval(function () {
    // Move every bus one step along its route
    const results = simulation.runAllBuses();

    // Print a short summary to the terminal so you can see it working
    const moving   = results.filter(function (r) { return r.status === 'moving'; }).length;
    const arrived  = results.filter(function (r) { return r.status === 'arrived_at_stop'; }).length;
    const finished = results.filter(function (r) { return r.status === 'at_destination'; }).length;

    console.log(
      '[Simulation] ' + new Date().toLocaleTimeString() +
      ' — moved: ' + moving +
      ', arrived at stop: ' + arrived +
      ', at destination: ' + finished
    );
  }, SIMULATION_INTERVAL);

  console.log('✔ Automatic bus simulation started (interval: ' + SIMULATION_INTERVAL / 1000 + 's)');
  console.log('  NOTE: All location updates are SIMULATED DEMO DATA — not real GPS.');
}

// stopSimulation()
// Stops the repeating timer by passing the timer ID to clearInterval().
// After this call, runAllBuses() will no longer be called automatically.
function stopSimulation() {
  if (simulationTimer !== null) {
    clearInterval(simulationTimer);
    simulationTimer = null;
    console.log('Simulation timer stopped.');
  }
}

// Start the Express server, then start the simulation inside the callback.
// The callback runs only once — after the server has successfully bound to PORT.
// Starting the simulation here ensures the server is ready before updates begin.
const server = app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  startSimulation();
});

// Handle graceful shutdown.
// SIGINT  is sent when you press Ctrl+C in the terminal.
// SIGTERM is sent by process managers (e.g. when deploying to a server).
// We stop the simulation timer and close the HTTP server cleanly before exiting.
function shutdown(signal) {
  console.log('\nReceived ' + signal + '. Shutting down...');
  stopSimulation();
  server.close(function () {
    console.log('HTTP server closed. Goodbye.');
    process.exit(0);
  });
}

process.on('SIGINT',  function () { shutdown('SIGINT');  });
process.on('SIGTERM', function () { shutdown('SIGTERM'); });
