// Navigation stack for group-related screens

// src/navigation/GroupStack.js
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import GroupListScreen from '../screens/group/GroupListScreen';
import CreateGroupScreen from '../screens/group/CreateGroupScreen';
import GroupFeedScreen from '../screens/group/GroupFeedScreen';

const Stack = createStackNavigator();

export default function GroupStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Groups" component={GroupListScreen} />
      <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
      <Stack.Screen name="GroupFeed" component={GroupFeedScreen} />
    </Stack.Navigator>
  );
}
