// services/config.js
// API base URL configuration.
//
// PRODUCTION: Set EXPO_PUBLIC_API_URL in your EAS project environment variables:
//   https://expo.dev → Project → Environment variables
//   Name: EXPO_PUBLIC_API_URL
//   Value: https://your-project.vercel.app/api
//
// LOCAL DEVELOPMENT: Edit LOCAL_API_URL below to match your computer's IP:
//   - Android emulator: http://10.0.2.2:3000/api
//   - iOS simulator:    http://localhost:3000/api
//   - Real phone (same Wi-Fi): http://<your-local-IP>:3000/api

const LOCAL_API_URL = 'http://10.254.200.203:3000/api';

// EXPO_PUBLIC_ variables are inlined at build time by Expo.
// Falls back to LOCAL_API_URL when not set.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || LOCAL_API_URL;
