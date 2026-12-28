import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, RefreshControl, Alert } from 'react-native';
import { db, auth } from '../service/firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Accelerometer, Pedometer } from 'expo-sensors';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = () => {
  const [waterCount, setWaterCount] = useState(0);
  const [stepCount, setStepCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const user = auth.currentUser;

  // Помощна функция за Alert
  const showGuestAlert = () => {
    Alert.alert(
      "Нужна е регистрация",
      "За да запишеш своя прогрес в базата данни, моля създай профил!",
      [{ text: "Разбрах" }]
    );
  };

  const saveToFirebase = async (steps: number, water: number) => {
    if (user && !user.isAnonymous) { // Само за реални акаунти, не за гост
      try {
        await setDoc(doc(db, "users", user.uid), {
          steps,
          water,
          lastUpdate: new Date().toISOString()
        }, { merge: true });
      } catch (e) { console.log("Firebase Error:", e); }
    }
  };

  const addWater = () => {
    if (user?.isAnonymous) { return showGuestAlert(); } // Ако е гост - Alert
    const newValue = waterCount + 250;
    setWaterCount(newValue);
    saveToFirebase(stepCount, newValue);
  };

  const removeWater = () => {
    if (user?.isAnonymous) { return showGuestAlert(); } // Ако е гост - Alert
    const newValue = waterCount >= 250 ? waterCount - 250 : 0;
    setWaterCount(newValue);
    saveToFirebase(stepCount, newValue);
  };

  // Твоите сензори (запазени непроменени от снимка 8090a444...)
  useEffect(() => {
    let pedometerSub: any;
    let accelSub: any;

    const startTracking = async () => {
      const { status } = await Pedometer.requestPermissionsAsync();
      if (status === 'granted' && await Pedometer.isAvailableAsync()) {
        pedometerSub = Pedometer.watchStepCount(result => setStepCount(result.steps));
      }
    };

    Accelerometer.setUpdateInterval(100);
    accelSub = Accelerometer.addListener(data => {
      const magnitude = Math.sqrt(data.x**2 + data.y**2 + data.z**2);
      if (magnitude > 1.08) {
        setStepCount(prev => {
          const newSteps = prev + 1;
          if (newSteps % 10 === 0 && user) saveToFirebase(newSteps, waterCount);
          return newSteps;
        });
      }
    });

    startTracking();
    return () => { pedometerSub?.remove(); accelSub?.remove(); };
  }, [user, waterCount]);

  const onRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (userDoc.exists()) {
      setStepCount(userDoc.data().steps || 0);
      setWaterCount(userDoc.data().water || 0);
    }
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7df9ff" />}>
        
        <View style={styles.header}>
          {/* ТУК Е ЕДИНСТВЕНАТА ПРОМЯНА ЗА РЕЖИМИТЕ */}
        <Text style={styles.title}>
  {user?.isAnonymous ? 'Режим: Гост' : `Здравей, ${user?.email?.split('@')[0].replace(/[0-9]/g, '') || 'потребител'}!`}
</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Ionicons name="walk" size={40} color="#7df9ff" />
            <Text style={styles.statValue}>{stepCount}</Text>
            <Text style={styles.statLabel}>Крачки</Text>
          </View>

          <View style={styles.statBox}>
            <Ionicons name="flame" size={40} color="#ff4500" />
            <Text style={styles.statValue}>{(stepCount * 0.04).toFixed(1)}</Text>
            <Text style={styles.statLabel}>Кал.</Text>
          </View>
        </View>

        <View style={styles.waterSection}>
          <Text style={styles.waterTitle}>Вода: {waterCount} мл</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: '#FF4444' }]} onPress={removeWater}>
              <Text style={styles.btnText}>-250мл</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btn} onPress={addWater}>
              <Text style={styles.btnText}>+250мл</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

// Твоите стилове (запазени на 100% без промяна)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 60 },
  header: { padding: 20, alignItems: 'center', marginTop: 40 },
  title: { color: '#ffffff', fontSize: 24, fontWeight: 'bold' },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 30 },
  statBox: { alignItems: 'center', backgroundColor: '#111111', padding: 20, borderRadius: 15, width: '45%' },
  statValue: { color: '#ffffff', fontSize: 22, fontWeight: 'bold' },
  statLabel: { color: '#888888' },
  waterSection: { alignItems: 'center', marginTop: 20 },
  waterTitle: { color: '#ffffff', fontSize: 20, marginBottom: 15 },
  buttonRow: { flexDirection: 'row', gap: 15 },
  btn: { backgroundColor: '#7df9ff', padding: 15, borderRadius: 10, width: 120, alignItems: 'center' },
  btnText: { color: '#000000', fontWeight: 'bold' }
});

export default HomeScreen;