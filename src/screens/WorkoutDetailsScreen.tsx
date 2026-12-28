import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const WORKOUTS_DATA = [
  { id: '1', title: 'Кардио Хийт', duration: '20 мин', icon: 'heart-outline', color: '#ffad4d', description: 'Интензивно кардио за изгаряне...' },
  { id: '2', title: 'Силова тренировка', duration: '45 мин', icon: 'barbell-outline', color: '#7df9ff', description: 'Упражнения за сила...' },
  { id: '3', title: 'Бягане на пътека', duration: '30 мин', icon: 'walk-outline', color: '#ccff00', description: 'Поддържане на издръжливост...' },
  { id: '4', title: 'Стречинг & Йога', duration: '15 мин', icon: 'body-outline', color: '#da70d6', description: 'Възстановяване на мускулите...' },
];

const WorkoutsScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const workout = route.params?.workout;

  const [activeWorkout, setActiveWorkout] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prevSeconds) => prevSeconds + 1);
      }, 1000);
    } else if (!isActive && seconds !== 0 && interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const startWorkout = (id: string, title: string) => {
    setActiveWorkout(id);
    setSeconds(0);
    setIsActive(true);
    Alert.alert('Старт!', `Започнахте тренировка: ${title}`);
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setSeconds(0);
    setActiveWorkout(null);
  };

  // Master-detail изглед, когато отворим тренировка от MyProgressScreen
  if (workout) {
    const isCardio = workout.type === 'Кардио';
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.headerTitle}>Детайли за тренировка</Text>
        <Text style={styles.subHeader}>{isCardio ? '🏃 Кардио' : '🏋️ Сила'}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Тип: {workout.type || 'Тренировка'}</Text>
          {isCardio ? (
            <>
              <Text style={styles.cardDescription}>Скорост: {workout.speed ?? 'N/A'} км/ч</Text>
              <Text style={styles.cardDescription}>Време: {workout.time ?? 'N/A'} мин</Text>
            </>
          ) : (
            <>
              <Text style={styles.cardDescription}>Мускулна група: {workout.group ?? 'N/A'}</Text>
              <Text style={styles.cardDescription}>Тежест: {workout.weight ?? 'N/A'} кг</Text>
              <Text style={styles.cardDescription}>Повторения: {workout.reps ?? 'N/A'}</Text>
            </>
          )}
          {workout.createdAt && (
            <Text style={styles.cardDuration}>
              Записана на: {new Date(workout.createdAt).toLocaleString('bg-BG')}
            </Text>
          )}
        </View>

        <TouchableOpacity style={styles.startBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.startBtnText}>НАЗАД</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  const renderWorkoutItem = ({ item }: { item: (typeof WORKOUTS_DATA)[0] }) => {
    const isCurrent = activeWorkout === item.id;
    return (
      <View style={[styles.card, isCurrent && styles.activeCard]}>
        <View style={styles.cardHeader}>
          <Ionicons name={item.icon as any} size={28} color={item.color} />
          <View style={styles.titleContainer}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDuration}>{item.duration}</Text>
          </View>
        </View>
        <Text style={styles.cardDescription}>{item.description}</Text>

        {isCurrent ? (
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>{formatTime(seconds)}</Text>
            <View style={styles.timerButtons}>
              <TouchableOpacity style={styles.pauseBtn} onPress={toggleTimer}>
                <Ionicons name={isActive ? 'pause' : 'play'} size={20} color="#000" />
                <Text style={styles.btnText}>{isActive ? 'Пауза' : 'Пусни'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.resetBtn} onPress={resetTimer}>
                <Ionicons name="stop" size={20} color="#fff" />
                <Text style={[styles.btnText, { color: '#fff' }]}>Край</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.startBtn, activeWorkout !== null && styles.disabledBtn]}
            onPress={() => startWorkout(item.id, item.title)}
            disabled={activeWorkout !== null}
          >
            <Text style={styles.startBtnText}>СТАРТИРАЙ</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Персонални Тренировки</Text>
      {activeWorkout && (
        <Text style={styles.subHeader}>Активна тренировка в момента...</Text>
      )}
      <FlatList
        data={WORKOUTS_DATA}
        keyExtractor={(item) => item.id}
        renderItem={renderWorkoutItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingHorizontal: 20, paddingTop: 40 },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginBottom: 5, textAlign: 'center' },
  subHeader: { color: '#ccff00', fontSize: 14, textAlign: 'center', marginBottom: 15, fontWeight: '500' },
  card: { backgroundColor: '#111', padding: 16, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: '#222' },
  activeCard: { borderColor: '#7df9ff', borderWidth: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  titleContainer: { marginLeft: 12 },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  cardDuration: { color: '#666', fontSize: 14, marginTop: 6 },
  cardDescription: { color: '#aaa', fontSize: 14, marginBottom: 10 },
  startBtn: { backgroundColor: '#7df9ff', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  disabledBtn: { backgroundColor: '#333' },
  startBtnText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
  timerContainer: { backgroundColor: '#222', padding: 12, borderRadius: 10, marginTop: 6 },
  timerText: { color: '#fff', fontSize: 24, fontWeight: 'bold', fontFamily: 'monospace', marginBottom: 10, textAlign: 'center' },
  timerButtons: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  pauseBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#7df9ff', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 8, gap: 6 },
  resetBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ff4d4d', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 8, gap: 6 },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 14 },
});

export default WorkoutsScreen;