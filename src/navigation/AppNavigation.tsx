import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import AddWorkoutScreen from '../screens/AddWorkoutScreen';
import MyProgressScreen from '../screens/MyProgressScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigation() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#000' },
        tabBarActiveTintColor: '#7df9ff',
      }}
    >
      <Tab.Screen 
        name="Табло" 
        component={HomeScreen} 
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="flash" size={24} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Добави" 
        component={AddWorkoutScreen} 
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="add-circle" size={24} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Прогрес" 
        component={MyProgressScreen} 
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="stats-chart" size={24} color={color} />
        }} 
      />
    </Tab.Navigator>
  );
}