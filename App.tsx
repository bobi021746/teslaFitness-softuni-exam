import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigation from './src/navigation/AppNavigation';
import LoginScreen from './src/screens/LoginScreen';
import { auth } from './src/service/firebaseConfig';
import { onAuthStateChanged, User } from 'firebase/auth';
import { View, ActivityIndicator } from 'react-native';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true); // За Splash Screen ефекта

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Това е твоят "Екран за зареждане" (Loading)
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#7df9ff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {/* Ако има потребител ИЛИ е влязъл като гост, пускаме навигацията */}
      {user || isGuest ? (
        <AppNavigation />
      ) : (
        <LoginScreen onGuestEntry={() => setIsGuest(true)} />
      )}
    </NavigationContainer>
  );
}