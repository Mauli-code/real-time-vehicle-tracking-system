// App.js
// Sets up React Navigation with a native stack.
// Stack: Home → BusList → BusDetails

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { useState as useViewingState } from 'react';
import ArrivalAlertMonitor from './components/ArrivalAlertMonitor';
import NotificationNavigation from './components/NotificationNavigation';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen      from './screens/HomeScreen';
import BusListScreen   from './screens/BusListScreen';
import BusDetailsScreen from './screens/BusDetailsScreen';

// createNativeStackNavigator() returns two components:
//   Stack.Navigator — wraps all the screens and manages history
//   Stack.Screen    — defines each screen with a name and component
const Stack = createNativeStackNavigator();

const navigationRef = createNavigationContainerRef();

export default function App() {
  const [viewingBusId, setViewingBusId] = useViewingState(null);

  function updateCurrentScreen() {
    const route = navigationRef.getCurrentRoute();

    setViewingBusId(
      route?.name === 'BusDetails'
        ? route.params?.bus?.id ?? null
        : null
    );
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={updateCurrentScreen}
      onStateChange={updateCurrentScreen}
    >
      <ArrivalAlertMonitor viewingBusId={viewingBusId} />
      <NotificationNavigation navigationRef={navigationRef} />
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle:     { backgroundColor: '#1a73e8' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Bus Tracker' }}
        />
        <Stack.Screen
          name="BusList"
          component={BusListScreen}
          options={{ title: 'All Buses' }}
        />
        <Stack.Screen
          name="BusDetails"
          component={BusDetailsScreen}
          options={{ title: 'Bus Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
