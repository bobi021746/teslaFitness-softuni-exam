import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { auth, db } from '../service/firebaseConfig';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Pedometer } from 'expo-sensors';
import * as Linking from 'expo-linking';

export default function HomeScreen() {
  const [water, setWater] = useState(0.0);
  const [steps, setSteps] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  
  const user = auth.currentUser;
  const userName = user?.email ? user.email.split('@')[0] : 'Гост';

  // 1. Слушател за данни от Firebase (Вода и Крачки)
  useEffect(() => {
    if (user && !user.isAnonymous) {
      const userRef = doc(db, "users", user.uid);
      const unsub = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          // Важно: Вземаме старите крачки от базата данни при зареждане
          setWater(data.waterAmount || 0);
          setSteps(data.stepCount || 0);
        }
      });
      return () => unsub();
    }
  }, [user]);

  // 2. Брояч на крачки с активна заявка за разрешение
  useEffect(() => {
    let subscription: Pedometer.Subscription | null = null;

    const subscribeSteps = async () => {
      try {
        const isAvailable = await Pedometer.isAvailableAsync();
        if (!isAvailable) {
          console.log("Сензорът не е наличен на това устройство");
          return;
        }

        // Питаме за разрешение
        const { status } = await Pedometer.requestPermissionsAsync();
        console.log("Статус на разрешението:", status);

        if (status === 'granted') {
          // Ако е разрешено, започваме да следим
          subscription = Pedometer.watchStepCount(result => {
            setSteps(prevSteps => {
              const newTotal = prevSteps + result.steps;
              
              // Синхронизираме веднага с Firebase
              if (user && !user.isAnonymous) {
                setDoc(doc(db, "users", user.uid), { stepCount: newTotal }, { merge: true });
              }
              return newTotal;
            });
          });
        }
      } catch (error) {
        console.log("Грешка при Pedometer:", error);
      }
    };

    subscribeSteps();
    // Чистим абонамента, когато излизаме от екрана
    return () => subscription?.remove();
  }, [user]);

  const addWater = async () => {
    if (user && !user.isAnonymous) {
      await setDoc(doc(db, "users", user.uid), { waterAmount: water + 0.25 }, { merge: true });
    }
  };

  const removeWater = async () => {
    if (user && !user.isAnonymous) {
      await setDoc(doc(db, "users", user.uid), { waterAmount: Math.max(0, water - 0.25) }, { merge: true });
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  const healthStats = [
    { 
      id: '1', 
      title: 'Енергия', 
      value: `${(steps * 0.04).toFixed(0)} kcal`, 
      detail: 'Цел: 2,000',
      isCompleted: (steps * 0.04) >= 2000
    },
    { 
      id: '2', 
      title: 'Хидратация', 
      value: `${water.toFixed(2)} / 2.5 L`, 
      detail: 'Натисни за + | Задръж за -',
      isCompleted: water >= 2.5
    },
    { 
      id: '3', 
      title: 'Активност', 
      value: `${steps} крачки`, 
      detail: 'Цел: 10,000',
      isCompleted: steps >= 10000
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Fitness</Text>
      <Text style={styles.welcomeText}>
        Здравей, <Text style={{color: '#7df9ff'}}>{userName}</Text>!
      </Text>

      <FlatList
        data={healthStats}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7df9ff" />}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.glassItem} 
            onPress={item.id === '2' ? addWater : undefined}
            onLongPress={item.id === '2' ? removeWater : undefined}
            delayLongPress={500}
            activeOpacity={0.7}
          >
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={[styles.itemValue, item.isCompleted && { color: '#4ade80' }]}>
              {item.value}
            </Text>
            <Text style={styles.itemDetail}>{item.detail}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Помощен бутон, ако не отчита */}
      <TouchableOpacity onPress={() => Linking.openSettings()} style={styles.settingsButton}>
        <Text style={styles.settingsText}>
          {steps === 0 ? "⚠️ Не отчита крачки? Цъкни тук за Настройки" : "Всичко е синхронизирано ✅"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#7df9ff', textAlign: 'center', marginBottom: 10, letterSpacing: 2 },
  welcomeText: { color: '#fff', fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  glassItem: { 
    backgroundColor: 'rgba(125, 249, 255, 0.1)', 
    padding: 25, 
    marginVertical: 10, 
    borderRadius: 25, 
    borderWidth: 1, 
    borderColor: 'rgba(125, 249, 255, 0.3)' 
  },
  itemTitle: { color: '#7df9ff', fontSize: 16, fontWeight: '600' },
  itemValue: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginTop: 5 },
  itemDetail: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 14, marginTop: 5 },
  settingsButton: { marginTop: 10, marginBottom: 30, padding: 10 },
  settingsText: { color: 'rgba(125, 249, 255, 0.5)', textAlign: 'center', fontSize: 12 }
});