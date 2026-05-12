import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, FlatList } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { auth } from '../service/firebaseConfig';

const MyProgressScreen = () => {
  const isGuest = auth.currentUser?.isAnonymous;
  const [workout, setWorkout] = useState('');
  const [workoutsList, setWorkoutsList] = useState([
    { id: '1', title: 'Вдигане на тежести', duration: '45 мин', icon: 'weight-lifter' },
    { id: '2', title: 'Бягане (Кардио)', duration: '20 мин', icon: 'run' },
  ]);

  const addWorkout = () => {
    if (workout.trim().length > 0) {
      setWorkoutsList([...workoutsList, { 
        id: Math.random().toString(), 
        title: workout, 
        duration: '0 мин', 
        icon: 'arm-flex' 
      }]);
      setWorkout('');
    }
  };

  if (isGuest) {
    return (
      <View style={styles.centered}>
        <Ionicons name="lock-closed" size={80} color="#deff9a" />
        <Text style={styles.guestTitle}>Заключена функция</Text>
        <Text style={styles.guestText}>Регистрирай се, за да следиш своите тренировки и прогрес!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Моят Прогрес 🏋️</Text>
      
      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input} 
          placeholder="Добави нова тренировка..." 
          placeholderTextColor="#666"
          value={workout}
          onChangeText={setWorkout}
        />
        <TouchableOpacity style={styles.addButton} onPress={addWorkout}>
          <Ionicons name="add" size={30} color="#000" />
        </TouchableOpacity>
      </View>

      <FlatList 
        data={workoutsList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.workoutCard}>
            <MaterialCommunityIcons name={item.icon as any} size={30} color="#deff9a" />
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutTitle}>{item.title}</Text>
              <Text style={styles.workoutDuration}>{item.duration}</Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="checkmark-circle-outline" size={25} color="#deff9a" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  centered: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: { fontSize: 28, color: '#deff9a', fontWeight: 'bold', marginTop: 40, marginBottom: 20 },
  inputContainer: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, backgroundColor: '#1a1a1a', color: '#fff', padding: 15, borderRadius: 12, marginRight: 10 },
  addButton: { backgroundColor: '#deff9a', justifyContent: 'center', alignItems: 'center', padding: 10, borderRadius: 12 },
  workoutCard: { 
    backgroundColor: '#111', 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    borderRadius: 20, 
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333'
  },
  workoutInfo: { flex: 1, marginLeft: 15 },
  workoutTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  workoutDuration: { color: '#666', fontSize: 14 },
  guestTitle: { color: '#deff9a', fontSize: 24, fontWeight: 'bold', marginTop: 20 },
  guestText: { color: '#fff', textAlign: 'center', marginTop: 10, opacity: 0.7 }
});

export default MyProgressScreen;