// src/navigation/MainStack.js

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/feed/HomeScreen';
import GroupStack from './GroupStack'; // Import GroupStack

const Stack = createNativeStackNavigator();

export default function MainStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="GroupStack"
        component={GroupStack}
        options={{ headerShown: false }} // hide nested stack header
      />
    </Stack.Navigator>
  );
}
