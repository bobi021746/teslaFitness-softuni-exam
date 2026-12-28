import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import MyProgressScreen from '../screens/MyProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WorkoutDetailsScreen from '../screens/WorkoutDetailsScreen';
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help';

          if (route.name === 'Начало') {
            iconName = 'home';
          } else if (route.name === 'Прогрес') {
            iconName = 'trending-up';
          } else if (route.name === 'Профил') {
            iconName = 'person';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#d4ff00',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { backgroundColor: '#000000', borderTopColor: '#111111' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Начало" component={HomeScreen} />
      <Tab.Screen name="Прогрес" component={MyProgressScreen} />
      <Tab.Screen name="Профил" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigation() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="WorkoutDetails"
        component={WorkoutDetailsScreen}
        options={{ headerShown: true, title: 'Детайли за тренировка' }}
      />
    </Stack.Navigator>
  );
}