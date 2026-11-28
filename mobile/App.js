// App.js
// Sets up React Navigation with a native stack.
// Stack: Home → BusList → BusDetails

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen      from './screens/HomeScreen';
import BusListScreen   from './screens/BusListScreen';
import BusDetailsScreen from './screens/BusDetailsScreen';

// createNativeStackNavigator() returns two components:
//   Stack.Navigator — wraps all the screens and manages history
//   Stack.Screen    — defines each screen with a name and component
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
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
