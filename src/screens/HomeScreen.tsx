import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { auth, db } from '../service/firebaseConfig';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Pedometer, Accelerometer } from 'expo-sensors';
import * as Linking from 'expo-linking';

export default function HomeScreen() {
  const [water, setWater] = useState(0.0);
  const [steps, setSteps] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  
  const user = auth.currentUser;
  const userName = user?.email ? user.email.split('@')[0] : 'Гост';

  // 1. СЛУШАТЕЛ FIREBASE - Синхронизира вода и крачки от облака
  useEffect(() => {
    if (user && !user.isAnonymous) {
      const userRef = doc(db, "users", user.uid);
      const unsub = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setWater(data.waterAmount || 0);
          setSteps(data.stepCount || 0);
        }
      });
      return () => unsub();
    }
  }, [user]);

  // 2. ХИБРИДЕН СЕНЗОР (План А: Крачкомер, План Б: Акселерометър)
  useEffect(() => {
    let pedometerSub: Pedometer.Subscription | null = null;
    let accelSub: any = null;

    const startSensors = async () => {
      try {
        const { status } = await Pedometer.requestPermissionsAsync();
        
        if (status === 'granted') {
          console.log("Pedometer работи!");
          pedometerSub = Pedometer.watchStepCount(result => {
            updateStepsInDB(result.steps);
          });
        } else {
          // АКО Е ОТКАЗАНО: Пускаме Акселерометъра
          console.log("Разрешение отказано. Включвам Акселерометъра...");
          Accelerometer.setUpdateInterval(100); 
          
          let lastAcceleration = 0;
          accelSub = Accelerometer.addListener(data => {
            // Формула за засичане на рязко движение (стъпка)
            const acceleration = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
            const delta = Math.abs(acceleration - lastAcceleration);
            lastAcceleration = acceleration;

            if (delta > 0.5) { // Праг на чувствителност - можеш да го промениш
              updateStepsInDB(1);
            }
          });
        }
      } catch (err) {
        console.log("Грешка при сензорите:", err);
      }
    };

    const updateStepsInDB = (newSteps: number) => {
      setSteps(prev => {
        const total = prev + newSteps;
        if (user && !user.isAnonymous) {
          setDoc(doc(db, "users", user.uid), { stepCount: total }, { merge: true });
        }
        return total;
      });
    };

    startSensors();
    return () => {
      pedometerSub?.remove();
      accelSub?.remove();
    };
  }, [user]);

  // 3. ФУНКЦИИ ЗА ВОДА
  const addWater = async () => {
    if (user) await setDoc(doc(db, "users", user.uid), { waterAmount: water + 0.25 }, { merge: true });
  };

  const removeWater = async () => {
    if (user) await setDoc(doc(db, "users", user.uid), { waterAmount: Math.max(0, water - 0.25) }, { merge: true });
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  const healthStats = [
    { id: '1', title: 'Енергия', value: `${(steps * 0.04).toFixed(0)} kcal`, detail: 'Цел: 2,000' },
    { id: '2', title: 'Хидратация', value: `${water.toFixed(2)} / 2.5 L`, detail: 'Натисни за + | Задръж за -' },
    { id: '3', title: 'Активност', value: `${steps} крачки`, detail: 'Цел: 10,000' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Fitness</Text>
      <Text style={styles.welcomeText}>Здравей, <Text style={{color: '#7df9ff'}}>{userName}</Text>!</Text>

      <FlatList
        data={healthStats}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7df9ff" />}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.glassItem} 
            onPress={item.id === '2' ? addWater : undefined}
            onLongPress={item.id === '2' ? removeWater : undefined}
            delayLongPress={500}
          >
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemValue}>{item.value}</Text>
            <Text style={styles.itemDetail}>{item.detail}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#7df9ff', textAlign: 'center', marginBottom: 10, letterSpacing: 2 },
  welcomeText: { color: '#fff', fontSize: 20, textAlign: 'center', marginBottom: 20 },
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
});