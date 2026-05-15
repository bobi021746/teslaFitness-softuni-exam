import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { db, auth } from '../service/firebaseConfig';
import { collection, query, where, onSnapshot, addDoc, doc, setDoc, Timestamp } from 'firebase/firestore';

interface DayData {
  steps: number;
  cardiores: string;
  strengthres: string;
}

const initialHistoryData: Record<string, DayData> = {
  'Пн': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
  'ВТ': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
  'Ср': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
  'Чт': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
  'Пт': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
  'Сб': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
  'Нд': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
};

export default function MyProgressScreen() {
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [realHistory, setRealHistory] = useState<Record<string, DayData>>(initialHistoryData);
  const [selectedDay, setSelectedDay] = useState<string>('Пт');

  // Цели и прогрес
  const [weeklyGoal, setWeeklyGoal] = useState(50000);
  const [totalWeeklySteps, setTotalWeeklySteps] = useState(0);
  const [remainingGoal, setRemainingGoal] = useState(50000);

  // Стейт за управление на Модала (прозореца за целта)
  const [isGoalModalVisible, setIsGoalModalVisible] = useState(false);
  const [inputGoalValue, setInputGoalValue] = useState('');

  const daysConfig = [
    { key: 'Пн', label: 'П', index: 1 },
    { key: 'ВТ', label: 'В', index: 2 },
    { key: 'Ср', label: 'С', index: 3 },
    { key: 'Чт', label: 'Ч', index: 4 },
    { key: 'Пт', label: 'П', index: 5 },
    { key: 'Сб', label: 'С', index: 6 },
    { key: 'Нд', label: 'Н', index: 0 },
  ];

  // Форми за кардио и сила
  const [treadmillSpeed, setTreadmillSpeed] = useState('');
  const [treadmillTime, setTreadmillTime] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState('Гръб');
  const [strengthWeight, setStrengthWeight] = useState('');
  const [strengthReps, setStrengthReps] = useState('');

  // Задаване на днешния ден по подразбиране при старт
  useEffect(() => {
    const currentDayIndex = new Date().getDay();
    const currentDayConfig = daysConfig.find(d => d.index === currentDayIndex);
    if (currentDayConfig) {
      setSelectedDay(currentDayConfig.key);
    }
  }, []);

  // Слушател за крачките и целта от колекция "users"
  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (userSnap) => {
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const liveSteps = userData.steps || 0;
        const liveGoal = userData.weeklyGoal || 50000;

        setTotalWeeklySteps(liveSteps);
        setWeeklyGoal(liveGoal);
        setRemainingGoal(liveGoal - liveSteps < 0 ? 0 : liveGoal - liveSteps);
      }
    }, (error: any) => {
      console.log("User Snapshot Error:", error.message);
    });

    return () => unsubscribeUser();
  }, [user]);

  // Слушател за тренировките (История за деня)
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const currentDayIndex = new Date().getDay();
    const currentDayConfig = daysConfig.find(d => d.index === currentDayIndex);
    const todayKey = currentDayConfig ? currentDayConfig.key : 'Пт';

    const q = query(collection(db, 'workouts'), where('userId', '==', user.uid));
    
    const unsubscribeWorkouts = onSnapshot(q, (snapshot) => {
      const updatedHistory: Record<string, DayData> = {
        'Пн': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
        'ВТ': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
        'Ср': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
        'Чт': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
        'Пт': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
        'Сб': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
        'Нд': { steps: 0, cardiores: 'Няма', strengthres: 'Няма' },
      };

      updatedHistory[todayKey].steps = totalWeeklySteps;

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.createdAt) {
          const date = data.createdAt.toDate();
          const dayIndex = date.getDay();
          const dayConfig = daysConfig.find(d => d.index === dayIndex);

          if (dayConfig) {
            const dayKey = dayConfig.key;
            if (data.cardioText && data.cardioText !== 'Няма') {
              updatedHistory[dayKey].cardiores = data.cardioText;
            }
            if (data.strengthText && data.strengthText !== 'Няма') {
              updatedHistory[dayKey].strengthres = data.strengthText;
            }
          }
        }
      });

      setRealHistory(updatedHistory);
      setLoading(false);
    }, (error: any) => {
      console.log("Workouts Error:", error.message);
      setLoading(false);
    });

    return () => unsubscribeWorkouts();
  }, [user, totalWeeklySteps]);

  // Запис на Кардио
  const handleSaveCardio = async () => {
    if (!user) return;
    if (!treadmillSpeed || !treadmillTime) {
      Alert.alert('Грешка', 'Моля, въведете скорост и време за бягане.');
      return;
    }

    const cardioText = `Бягаща пътека: ${treadmillSpeed} км/ч за ${treadmillTime} мин`;

    try {
      await addDoc(collection(db, 'workouts'), {
        userId: user.uid,
        cardioText: cardioText,
        strengthText: 'Няма',
        steps: 0,
        createdAt: Timestamp.now(),
      });
      Alert.alert('Успех!', `Кардиото е записано успешно:\n${cardioText}`);
      setTreadmillSpeed('');
      setTreadmillTime('');
    } catch (error: any) {
      Alert.alert('Грешка при запис', error.message || 'Възникна проблем');
    }
  };

  // Запис на Сила
  const handleSaveStrength = async () => {
    if (!user) return;
    if (!strengthWeight || !strengthReps) {
      Alert.alert('Грешка', 'Моля, въведете тежест и повторения.');
      return;
    }

    const strengthText = `${selectedMuscle}: ${strengthWeight} кг, ${strengthReps} повт.`;

    try {
      await addDoc(collection(db, 'workouts'), {
        userId: user.uid,
        cardioText: 'Няма',
        strengthText: strengthText,
        steps: 0,
        createdAt: Timestamp.now(),
      });
      Alert.alert('Успех!', `Силовата тренировка е записана:\n${strengthText}`);
      setStrengthWeight('');
      setStrengthReps('');
    } catch (error: any) {
      Alert.alert('Грешка при запис', error.message || 'Възникна проблем');
    }
  };

  // Отваряне на модала и зареждане на текущата цел в инпута
  const openGoalSettings = () => {
    setInputGoalValue(weeklyGoal.toString());
    setIsGoalModalVisible(true);
  };

  // Запазване на новата цел във Firebase
  const handleSaveGoal = async () => {
    const num = parseInt(inputGoalValue, 10);
    if (isNaN(num) || num <= 0) {
      Alert.alert('Грешка', 'Моля, въведете валидно число за цел.');
      return;
    }

    setWeeklyGoal(num);
    setIsGoalModalVisible(false);

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), { weeklyGoal: num }, { merge: true });
        Alert.alert('Успех!', 'Новата цел е запазена успешно.');
      } catch (e: any) {
        console.log("Грешка при запис на цел:", e.message);
      }
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#d4ff00" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Моят Прогрес (Реални данни)</Text>

      {/* Седмична графика */}
      <View style={styles.statCard}>
        <Text style={styles.statLabel}>Седмична активност (Крачки + Кардио)</Text>
        <View style={styles.barContainer}>
          {daysConfig.map((d, i) => {
            const dayData = realHistory[d.key] || { steps: 0 };
            const heightFactor = Math.min(Math.max((dayData.steps / (weeklyGoal / 7 || 7000)) * 70, 15), 120);
            const isSelected = d.key === selectedDay;

            return (
              <TouchableOpacity key={i} onPress={() => setSelectedDay(d.key)} style={{ alignItems: 'center' }}>
                <View style={[styles.bar, { height: heightFactor, backgroundColor: isSelected ? '#d4ff00' : '#333' }]} />
                <Text style={{ color: isSelected ? '#d4ff00' : '#888', marginTop: 5, fontSize: 12, fontWeight: 'bold' }}>{d.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.hint}>Днес е най-силният ти ден!</Text>
      </View>

      {/* Подробна история за деня */}
      <View style={[styles.statCard, { borderColor: '#d4ff00', borderWidth: 1 }]}>
        <Text style={[styles.statLabel, { color: '#fff', fontWeight: 'bold' }]}>История за деня ({selectedDay})</Text>
        <Text style={{ color: '#fff', fontSize: 15, marginTop: 10 }}>🐾 Общо крачки: {realHistory[selectedDay]?.steps || 0}</Text>
        <Text style={{ color: '#fff', fontSize: 15, marginTop: 5 }}>🏃 Реално Кардио: {realHistory[selectedDay]?.cardiores || 'Няма'}</Text>
        <Text style={{ color: '#fff', fontSize: 15, marginTop: 5 }}>💪 Реална Сила: {realHistory[selectedDay]?.strengthres || 'Няма'}</Text>
      </View>

      {/* Карта за целта със зъбно колело */}
      <View style={styles.goalCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.goalText}>Оставаща цел до края на седмицата:</Text>
          <TouchableOpacity onPress={openGoalSettings}>
            <Ionicons name="settings-outline" size={24} color="black" />
          </TouchableOpacity>
        </View>
        <Text style={styles.goalNum}>{remainingGoal.toLocaleString()} крачки</Text>
        <Text style={{ fontSize: 12, color: '#333' }}>Прогрес: {totalWeeklySteps.toLocaleString()} / {weeklyGoal.toLocaleString()}</Text>
      </View>

      {/* НОВ СТИЛЕН МОДАЛ ЗА ПРОМЯНА НА ЦЕЛТА (За Android и iOS) */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isGoalModalVisible}
        onRequestClose={() => setIsGoalModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Промяна на целта</Text>
            <Text style={{ color: '#888', marginBottom: 10, textAlign: 'center' }}>Въведете нова седмична цел за крачки:</Text>
            
            <TextInput
              style={[styles.input, { width: '100%', textAlign: 'center', marginBottom: 20, fontSize: 18 }]}
              placeholder="Например: 50000"
              placeholderTextColor="#555"
              value={inputGoalValue}
              onChangeText={setInputGoalValue}
              keyboardType="numeric"
            />

            <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#222' }]} onPress={() => setIsGoalModalVisible(false)}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>ОТКАЗ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: '#d4ff00' }]} onPress={handleSaveGoal}>
                <Text style={{ color: '#000', fontWeight: 'bold' }}>ЗАПАЗИ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Кардио Форма */}
      <View style={styles.statCard}>
        <Text style={styles.statLabel}>🏃 Кардио (Бягаща пътека)</Text>
        
        <Text style={{ color: '#888', marginTop: 10 }}>Скорост на бягаща пътека (км/ч):</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например: 12.5" 
          placeholderTextColor="#555"
          value={treadmillSpeed}
          onChangeText={setTreadmillSpeed}
          keyboardType="numeric"
        />

        <Text style={{ color: '#888', marginTop: 10 }}>Време на бягане (минути):</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например: 20" 
          placeholderTextColor="#555"
          value={treadmillTime}
          onChangeText={setTreadmillTime}
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveCardio}>
          <Text style={styles.saveBtnText}>ЗАПИШИ КАРДИО</Text>
        </TouchableOpacity>
      </View>

      {/* Силова Форма */}
      <View style={styles.statCard}>
        <Text style={styles.statLabel}>🏋️ Показатели за Сила</Text>

        <Text style={{ color: '#888', marginTop: 10 }}>Избери мускулна група:</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 5 }}>
          {['Гръб', 'Трицепс', 'Бедра', 'Плочки'].map((muscle) => (
            <TouchableOpacity 
              key={muscle} 
              onPress={() => setSelectedMuscle(muscle)}
              style={[styles.muscleBtn, selectedMuscle === muscle && styles.muscleBtnSelected]}
            >
              <Text style={[styles.muscleBtnText, selectedMuscle === muscle && styles.muscleBtnTextSelected]}>{muscle}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ color: '#888', marginTop: 15 }}>Вдигната тежест (Макс кг):</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например: 80" 
          placeholderTextColor="#555"
          value={strengthWeight}
          onChangeText={setStrengthWeight}
          keyboardType="numeric"
        />

        <Text style={{ color: '#888', marginTop: 10 }}>Брой чисти повторения:</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Например: 12" 
          placeholderTextColor="#555"
          value={strengthReps}
          onChangeText={setStrengthReps}
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveStrength}>
          <Text style={styles.saveBtnText}>ЗАПИШИ РЕЗУЛТАТИТЕ</Text>
        </TouchableOpacity>
      </View>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 25 },
  statCard: { backgroundColor: '#111111', padding: 25, borderRadius: 25, borderWidth: 1, borderColor: '#222', marginBottom: 20 },
  statLabel: { fontSize: 16, color: '#888888', marginBottom: 5 },
  barContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 140, marginTop: 15 },
  bar: { width: 32, borderRadius: 8 },
  hint: { textAlign: 'center', color: '#d4ff00', fontWeight: 'bold', fontSize: 14, marginTop: 15 },
  goalCard: { marginTop: 5, padding: 25, backgroundColor: '#d4ff00', borderRadius: 25, marginBottom: 20 },
  goalText: { color: '#000000', fontSize: 15, fontWeight: '600', flex: 1 },
  goalNum: { color: '#000000', fontSize: 28, fontWeight: '900', marginTop: 5 },
  input: { backgroundColor: '#1c1c1e', color: '#fff', padding: 12, borderRadius: 10, marginTop: 5, fontSize: 16 },
  saveBtn: { backgroundColor: '#d4ff00', padding: 15, borderRadius: 20, alignItems: 'center', marginTop: 20 },
  saveBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  muscleBtn: { backgroundColor: '#222', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12 },
  muscleBtnSelected: { backgroundColor: '#d4ff00' },
  muscleBtnText: { color: '#fff', fontWeight: '600' },
  muscleBtnTextSelected: { color: '#000' },
  
  // Стилове за изскачащия прозорец (Modal)
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#111', padding: 25, borderRadius: 25, width: '100%', maxWidth: 340, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  modalBtn: { flex: 1, padding: 15, borderRadius: 15, alignItems: 'center', marginTop: 10 }
});