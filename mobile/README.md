# Bus Tracker - Mobile Application

Mobile application for the Real-Time Vehicle Tracking System.

## Technologies

- React Native
- Expo
- JavaScript
- React Navigation
- AsyncStorage
- Node.js and Express backend

## Features

- Bus listing and details
- Live simulated bus location
- Estimated arrival time
- Traffic information
- Favourite buses
- Device location permission
- Nearby bus stops
- Local notification permissions
- Automatic arrival alerts while the app is active
- Notification tap navigation
- Network error handling and retry

## Run the Application

Install dependencies:

npm install

Start Expo:

npx expo start

The backend must be running and accessible through
the API URL in services/config.js.

## Testing

npm test

npx expo-doctor

## Android APK

npx eas-cli@latest build --platform android --profile preview

## Limitations

- Bus GPS locations use simulated data.
- Arrival times are estimates.
- Arrival monitoring runs while the app is active.
- Internet or local network connectivity is required.
- Sample bus data is not official HRTC information.
