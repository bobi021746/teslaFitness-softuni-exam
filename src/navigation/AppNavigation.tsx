import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Импортираме твоите екрани
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen'; 
import MyProgressScreen from '../screens/MyProgressScreen'; // Това ще е 3-тият таб

const Tab = createBottomTabNavigator();

export default function AppNavigation() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000',
          borderTopColor: '#7df9ff',
          height: 60,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: '#7df9ff',
        tabBarInactiveTintColor: '#555',
      })}
    >
      <Tab.Screen 
        name="Начало" 
        component={HomeScreen} 
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={24} color={color} />
          ),
        }}
      />
      
      <Tab.Screen 
        name="Профил" 
        component={ProfileScreen} 
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="person" size={24} color={color} />
          ),
        }}
      />

      <Tab.Screen 
        name="Тренировки" 
        component={MyProgressScreen} 
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="fitness" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}