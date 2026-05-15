import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../service/firebaseConfig';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

const WorkoutsScreen = () => {
  const navigation = useNavigation<any>();
  const [workouts, setWorkouts] = useState<any[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    // Взимаме тренировките на текущия потребител, сортирани по дата
    const q = query(
      collection(db, "workouts"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const list: any[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setWorkouts(list);
    }, (error) => {
      console.log("Грешка при взимане на тренировки: ", error);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddPress = () => {
    if (!user) {
      Alert.alert("Нужна е регистрация", "Гостите не могат да добавят тренировки!");
      return;
    }
    // Навигираме към твоя екран за добавяне
    navigation.navigate('AddWorkout'); 
  };

  return (
    <View style={styles.container}>
      {/* ХЕДЪР С БУТОН ЗА ДОБАВЯНЕ */}
      <View style={styles.header}>
        <Text style={styles.title}>Моите Тренировки</Text>
        <TouchableOpacity onPress={handleAddPress} style={styles.addButton}>
          <Ionicons name="add-circle" size={35} color="#7df9ff" />
        </TouchableOpacity>
      </View>

      {/* СПИСЪК С ТРЕНИРОВКИ */}
      {workouts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Няма намерени тренировки.</Text>
          <Text style={styles.subEmptyText}>Цъкни на + горе, за да добавиш първата си тренировка!</Text>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.workoutCard}>
              <Text style={styles.workoutType}>{item.type}</Text>
              <Text style={styles.workoutDetails}>Времетраене: {item.duration} мин</Text>
              {item.calories && <Text style={styles.workoutDetails}>Изгорени калории: {item.calories} kcal</Text>}
              <Text style={styles.workoutDate}>
                {item.createdAt?.toDate ? new Date(item.createdAt.toDate()).toLocaleDateString('bg-BG') : ''}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  addButton: { padding: 5 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  subEmptyText: { color: '#666', textAlign: 'center', marginTop: 10, paddingHorizontal: 20 },
  workoutCard: { backgroundColor: '#111', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#222' },
  workoutType: { color: '#7df9ff', fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  workoutDetails: { color: '#fff', fontSize: 14, marginBottom: 2 },
  workoutDate: { color: '#666', fontSize: 12, marginTop: 8, textAlign: 'right' }
});

export default WorkoutsScreen;