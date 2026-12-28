import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Pedometer } from 'expo-sensors';
import { db, auth } from '../service/firebaseConfig';
import { doc, setDoc, getDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

const getDayDocumentName = () => {
  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const currentDayIndex = new Date().getDay();
  return days[currentDayIndex];
};

export default function MyProgressScreen() {
  const navigation = useNavigation<any>();
  const user = auth.currentUser;
  const isGuest = !user || user.isAnonymous;

  const [stepCount, setStepCount] = useState<number>(0);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const [cardioSpeed, setCardioSpeed] = useState<string>('');
  const [cardioTime, setCardioTime] = useState<string>('');
  const [muscleGroup, setMuscleGroup] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [reps, setReps] = useState<string>('');

  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);

  const [weeklyDbData, setWeeklyDbData] = useState<{ [key: string]: { steps: number; workout: string } }>({
    mon: { steps: 0, workout: 'Няма записана тренировка' },
    tue: { steps: 0, workout: 'Няма записана тренировка' },
    wed: { steps: 0, workout: 'Няма записана тренировка' },
    thu: { steps: 0, workout: 'Няма записана тренировка' },
    fri: { steps: 0, workout: 'Няма записана тренировка' },
    sat: { steps: 0, workout: 'Няма записана тренировка' },
    sun: { steps: 0, workout: 'Няма записана тренировка' },
  });

  const daysConfig = [
    { key: 'mon', label: 'П' },
    { key: 'tue', label: 'В' },
    { key: 'wed', label: 'С' },
    { key: 'thu', label: 'Ч' },
    { key: 'fri', label: 'П' },
    { key: 'sat', label: 'С' },
    { key: 'sun', label: 'Н' },
  ];

  const showGuestAlert = () => {
    Alert.alert(
      'Режим Гост',
      'В режим Гост Вашите резултати не могат да бъдат записани в профила Ви. Моля, регистрирайте се, за да запазвате прогреса си!'
    );
  };

  const handleBarPress = (dayKey: string, dayLabel: string) => {
    const dayInfo = weeklyDbData[dayKey];
    if (isGuest) {
      Alert.alert(
        `Ден ${dayLabel} (Режим Гост)`,
        `Крачки: 0 / 8000\n\nЗа да записвате и преглеждате реални тренировки по дни, трябва да имате профил!`
      );
    } else {
      Alert.alert(
        `Статистика за ден: ${dayLabel}`,
        `Крачки: ${dayInfo?.steps || 0} / 8000\n\nТренировка:\n${dayInfo?.workout || 'Няма записана тренировка'}`
      );
    }
  };

  const fetchWeeklyProgress = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.isAnonymous) return;

    try {
      const querySnapshot = await getDocs(collection(db, 'users', currentUser.uid, 'weekly_progress'));

      const updatedData: any = {
        mon: { steps: 0, workout: 'Почивен или незаписан ден' },
        tue: { steps: 0, workout: 'Почивен или незаписан ден' },
        wed: { steps: 0, workout: 'Почивен или незаписан ден' },
        thu: { steps: 0, workout: 'Почивен или незаписан ден' },
        fri: { steps: 0, workout: 'Почивен или незаписан ден' },
        sat: { steps: 0, workout: 'Почивен или незаписан ден' },
        sun: { steps: 0, workout: 'Почивен или незаписан ден' },
      };

      querySnapshot.forEach((docSnap) => {
        const dayId = docSnap.id;
        if (updatedData[dayId]) {
          updatedData[dayId] = {
            steps: docSnap.data().steps || 0,
            workout: docSnap.data().workout || 'Няма записана тренировка',
          };
        }
      });

      const todayKey = getDayDocumentName();
      if (updatedData[todayKey]) {
        updatedData[todayKey].steps = Math.max(updatedData[todayKey].steps, stepCount);
      }

      setWeeklyDbData(updatedData);
    } catch (e) {
      console.log('Грешка при зареждане на седмичния прогрес:', e);
    }
  };

  const fetchWorkoutHistory = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.isAnonymous) return;

    try {
      const q = query(
        collection(db, 'users', currentUser.uid, 'workouts'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const querySnapshot = await getDocs(q);
      const history: any[] = [];
      querySnapshot.forEach((docSnap) => {
        history.push({ id: docSnap.id, ...docSnap.data() });
      });
      setWorkoutHistory(history);
    } catch (e) {
      console.log('Грешка при историята:', e);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser || currentUser.isAnonymous) return;

      try {
        const docSnap = await getDoc(doc(db, 'users', currentUser.uid));
        if (docSnap.exists()) {
          setStepCount(docSnap.data().steps || 0);
        }
      } catch (e) {
        console.log(e);
      }
    };
    loadInitialData();
    fetchWorkoutHistory();
  }, [user]);

  useEffect(() => {
    fetchWeeklyProgress();
  }, [stepCount, user]);

  const saveStepsToFirebase = async (steps: number) => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.isAnonymous) return;
    const todayKey = getDayDocumentName();

    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          steps,
          lastUpdate: new Date().toISOString(),
        },
        { merge: true }
      );

      await setDoc(
        doc(db, 'users', currentUser.uid, 'weekly_progress', todayKey),
        {
          steps,
        },
        { merge: true }
      );
    } catch (e) {
      console.log('Firebase Error:', e);
    }
  };

  const handleSaveCardio = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.isAnonymous) {
      showGuestAlert();
      return;
    }

    const parsedTime = Number(cardioTime.replace(',', '.'));
    if (!cardioTime.trim() || Number.isNaN(parsedTime) || parsedTime <= 0) {
      Alert.alert('Грешка', 'Моля, въведете валидно време на бягане (положително число).');
      return;
    }

    let speedValue: string | number = 'N/A';
    if (cardioSpeed.trim()) {
      const parsedSpeed = Number(cardioSpeed.replace(',', '.'));
      if (Number.isNaN(parsedSpeed) || parsedSpeed <= 0) {
        Alert.alert('Грешка', 'Скоростта трябва да бъде положително число.');
        return;
      }
      speedValue = parsedSpeed;
    }

    const todayKey = getDayDocumentName();
    const workoutString = `🏃 Кардио: ${speedValue} км/ч | ${parsedTime} мин`;

    try {
      const workoutRef = doc(collection(db, 'users', currentUser.uid, 'workouts'));
      await setDoc(workoutRef, {
        type: 'Кардио',
        speed: speedValue,
        time: parsedTime,
        createdAt: new Date().toISOString(),
      });

      await setDoc(
        doc(db, 'users', currentUser.uid, 'weekly_progress', todayKey),
        {
          workout: workoutString,
          steps: stepCount,
        },
        { merge: true }
      );

      Alert.alert('Успех!', 'Кардио тренировката е записана реално!');
      setCardioSpeed('');
      setCardioTime('');
      fetchWorkoutHistory();
      fetchWeeklyProgress();
    } catch (e) {
      console.log(e);
    }
  };

  const handleSaveStrength = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.isAnonymous) {
      showGuestAlert();
      return;
    }

    const parsedWeight = Number(weight.replace(',', '.'));
    const parsedReps = Number(reps);

    if (!muscleGroup.trim() || !weight.trim() || !reps.trim()) {
      Alert.alert('Грешка', 'Моля, попълнете всички полета за силова тренировка.');
      return;
    }
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      Alert.alert('Грешка', 'Тежестта трябва да бъде положително число.');
      return;
    }
    if (!Number.isInteger(parsedReps) || parsedReps <= 0) {
      Alert.alert('Грешка', 'Повторенията трябва да бъдат цяло положително число.');
      return;
    }

    const todayKey = getDayDocumentName();
    const workoutString = `🏋️ Сила: ${muscleGroup.trim()} | ${parsedWeight} кг | ${parsedReps} повт.`;

    try {
      const workoutRef = doc(collection(db, 'users', currentUser.uid, 'workouts'));
      await setDoc(workoutRef, {
        type: 'Сила',
        group: muscleGroup.trim(),
        weight: parsedWeight,
        reps: parsedReps,
        createdAt: new Date().toISOString(),
      });

      await setDoc(
        doc(db, 'users', currentUser.uid, 'weekly_progress', todayKey),
        {
          workout: workoutString,
          steps: stepCount,
        },
        { merge: true }
      );

      Alert.alert('Успех!', 'Силовата тренировка е записана реално!');
      setMuscleGroup('');
      setWeight('');
      setReps('');
      fetchWorkoutHistory();
      fetchWeeklyProgress();
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    let pedometerSub: any;
    const startTracking = async () => {
      const { status } = await Pedometer.requestPermissionsAsync();
      if (status === 'granted' && (await Pedometer.isAvailableAsync())) {
        pedometerSub = Pedometer.watchStepCount((result) => {
          setStepCount(result.steps);
          saveStepsToFirebase(result.steps);
        });
      }
    };
    startTracking();
    return () => {
      if (pedometerSub) pedometerSub.remove();
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchWorkoutHistory();
    await fetchWeeklyProgress();
    const currentUser = auth.currentUser;
    if (currentUser && !currentUser.isAnonymous) {
      const docSnap = await getDoc(doc(db, 'users', currentUser.uid));
      if (docSnap.exists()) {
        setStepCount(docSnap.data().steps || 0);
      }
    }
    setRefreshing(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#000000' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#d4ff00" />}
      >
        <Text style={styles.title}>Твоят Прогрес</Text>

        <View style={styles.goalCard}>
          <Text style={styles.goalText}>Оставаща цел до края на седмицата:</Text>
         <Text style={styles.stepsCount}>{Math.max(0, 50000 - (isGuest ? 0 : stepCount))} крачки</Text>
          <Text style={styles.progressText}>Прогрес: {isGuest ? 0 : stepCount} / 50 000</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Седмичен прогрес (Крачки)</Text>
          <Text style={styles.infoSubtitle}>* Натисни куличка, за да видиш тренировката</Text>

          <View style={styles.chartContainer}>
            {daysConfig.map((day, index) => {
              const dayData = weeklyDbData[day.key] || { steps: 0, workout: '' };
              const heightPercent = Math.min((dayData.steps / 8000) * 100, 100);

              return (
                <TouchableOpacity
                  key={index}
                  style={styles.barWrapper}
                  onPress={() => handleBarPress(day.key, day.label)}
                  activeOpacity={0.7}
                >
                  <View style={styles.barBackground}>
                    <View style={[styles.barFill, { height: `${heightPercent}%` }]} />
                  </View>
                  <Text style={styles.barLabel}>{day.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏃 Кардио (Бягаща пътека)</Text>
          <Text style={styles.label}>Скорост на бягаща пътека (км/ч):</Text>
          <TextInput
            style={styles.input}
            placeholder="Например: 12.5"
            placeholderTextColor="#555"
            value={cardioSpeed}
            onChangeText={setCardioSpeed}
            keyboardType="numeric"
          />
          <Text style={styles.label}>Време на бягане (минути):</Text>
          <TextInput
            style={styles.input}
            placeholder="Например: 40"
            placeholderTextColor="#555"
            value={cardioTime}
            onChangeText={setCardioTime}
            keyboardType="numeric"
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveCardio}>
            <Text style={styles.saveButtonText}>ЗАПАЗИ КАРДИО</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏋️ Показатели за Сила</Text>
          <Text style={styles.label}>Мускулна група:</Text>
          <TextInput
            style={styles.input}
            placeholder="Напр. Гръб, Трицепс, Бедра"
            placeholderTextColor="#555"
            value={muscleGroup}
            onChangeText={setMuscleGroup}
          />
          <Text style={styles.label}>Вдигната тежест (Макс кг):</Text>
          <TextInput
            style={styles.input}
            placeholder="Например: 80"
            placeholderTextColor="#555"
            value={weight}
            onChangeText={setWeight}
            keyboardType="numeric"
          />
          <Text style={styles.label}>Брой чисти повторения:</Text>
          <TextInput
            style={styles.input}
            placeholder="Например: 12"
            placeholderTextColor="#555"
            value={reps}
            onChangeText={setReps}
            keyboardType="numeric"
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveStrength}>
            <Text style={styles.saveButtonText}>ЗАПАЗИ СИЛА</Text>
          </TouchableOpacity>
        </View>

        {!isGuest && workoutHistory && workoutHistory.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📋 Последни записани тренировки</Text>
            {workoutHistory.map((item: any, index: number) => (
              <TouchableOpacity
                key={item.id || index}
                style={styles.historyItem}
                activeOpacity={0.75}
                onPress={() => navigation.navigate('WorkoutDetails', { workout: item })}
              >
                <Text style={styles.historyType}>
                  {item.type === 'Кардио' ? '🏃 Кардио' : '🏋️ Сила'}
                </Text>
                {item.type === 'Кардио' ? (
                  <Text style={styles.historyDetails}>
                    {item.speed} км/ч | {item.time} мин
                  </Text>
                ) : (
                  <Text style={styles.historyDetails}>
                    {item.group} | {item.weight} кг | {item.reps} повт.
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {isGuest && (
          <View style={[styles.card, { borderColor: '#ff4444' }]}>
            <Text style={{ color: '#ff4444', fontWeight: 'bold', textAlign: 'center' }}>
              ⚠️ Вие сте в режим Гост. За да се запази Вашият седмичен прогрес и тренировки, моля направете си профил!
            </Text>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 15 },
  goalCard: { backgroundColor: '#d4ff00', padding: 20, borderRadius: 25, marginBottom: 20 },
  goalText: { color: '#000000', fontSize: 16, fontWeight: '500' },
  stepsCount: { color: '#000000', fontSize: 32, fontWeight: 'bold', marginVertical: 5 },
  progressText: { color: '#333333', fontSize: 14 },
  card: { backgroundColor: '#111111', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#222222', marginBottom: 20 },
  cardTitle: { color: '#ffffff', fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  infoSubtitle: { color: '#666666', fontSize: 12, marginBottom: 15 },
  label: { color: '#888888', fontSize: 14, marginTop: 10, marginBottom: 5 },
  input: { backgroundColor: '#1c1c1e', color: '#ffffff', padding: 12, borderRadius: 12, fontSize: 16, marginBottom: 5 },
  saveButton: { backgroundColor: '#d4ff00', padding: 12, borderRadius: 15, alignItems: 'center', marginTop: 15 },
  saveButtonText: { color: '#000000', fontWeight: 'bold', fontSize: 15 },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 150, paddingTop: 10 },
  barWrapper: { alignItems: 'center', flex: 1, paddingVertical: 5 },
  barBackground: { width: 12, height: 100, backgroundColor: '#222222', borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', backgroundColor: '#d4ff00', borderRadius: 6 },
  barLabel: { color: '#888888', fontSize: 12, marginTop: 8 },
  historyItem: { backgroundColor: '#1c1c1e', padding: 12, borderRadius: 12, marginVertical: 4, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyType: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  historyDetails: { color: '#aaaaaa', fontSize: 14 },
});