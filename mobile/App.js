// App.js
// Main entry point for the React Native mobile app.
//
// HomeScreen is preserved as an import for future navigation
// (a Navigator will be added in a later commit).

import React from 'react';
import { StatusBar } from 'expo-status-bar';

// Screens — HomeScreen will be used again when navigation is added
// import HomeScreen from './screens/HomeScreen';
import BusListScreen from './screens/BusListScreen';

export default function App() {
  return (
    <>
      <StatusBar style="dark" />
      <BusListScreen />
    </>
  );
}
