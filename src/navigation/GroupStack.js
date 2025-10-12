// src/navigation/GroupStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import GroupListScreen from '../screens/group/GroupListScreen';
import CreateGroupScreen from '../screens/group/CreateGroupScreen';
import GroupFeedScreen from '../screens/group/GroupFeedScreen';

const Stack = createNativeStackNavigator();

export default function GroupStack() {
  return (
    <Stack.Navigator initialRouteName="GroupList" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
      <Stack.Screen name="GroupFeed" component={GroupFeedScreen} />
    </Stack.Navigator>
  );
}
