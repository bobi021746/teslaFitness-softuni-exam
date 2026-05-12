import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigation() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let icon = route.name === 'Начало' ? 'home' : 'person';
          return <Ionicons name={icon as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#deff9a',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { backgroundColor: '#000', borderTopColor: '#333' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Начало" component={HomeScreen} />
      <Tab.Screen name="Профил" component={ProfileScreen} />
    </Tab.Navigator>
  );
}