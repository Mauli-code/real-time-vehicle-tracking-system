// services/config.js
// Backend API address for the mobile app.
//
// HOW TO SET THIS FOR YOUR DEVICE:
//   1. Find your computer's local IP address:
//      - macOS:   System Settings → Wi-Fi → Details, or run `ipconfig getifaddr en0`
//      - Windows: run `ipconfig` and look for "IPv4 Address"
//   2. Replace the IP below with your computer's IP.
//   3. Make sure the backend server is running (cd backend && npm start).
//
// For the Android emulator you can use: http://10.0.2.2:3000/api
// For the iOS simulator you can use:    http://localhost:3000/api
// For a real phone on the same Wi-Fi:    http://<your-computer-IP>:3000/api

export const API_URL = "http://10.254.200.203:3000/api";
