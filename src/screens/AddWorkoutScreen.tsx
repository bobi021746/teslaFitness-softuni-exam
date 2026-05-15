import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../service/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const AddWorkoutScreen = () => {
  const navigation = useNavigation();
  const [type, setType] = useState('');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddWorkout = async () => {
    const user = auth.currentUser;
    
    // Валидация - типът и времетраенето са задължителни
    if (!type.trim() || !duration.trim()) {
      Alert.alert("Грешка", "Моля, въведи тип на тренировката и времетраене!");
      return;
    }

    if (!user) {
      Alert.alert("Грешка", "Трябва да сте логнат потребител, за да добавяте тренировки.");
      return;
    }

    setLoading(true);

    try {
      // Записваме данните в колекция "workouts" във Firebase
      await addDoc(collection(db, "workouts"), {
        userId: user.uid,
        type: type.trim(),
        duration: Number(duration),
        calories: calories.trim() ? Number(calories) : null,
        createdAt: serverTimestamp() // Взима текущата дата от сървъра на Firebase
      });

      Alert.alert("Успех", "Тренировката беше добавена успешно!", [
        { 
          text: "ОК", 
          onPress: () => navigation.goBack() // Връща ни автоматично на предния екран (WorkoutsScreen)
        }
      ]);
    } catch (error) {
      console.log("Грешка при добавяне: ", error);
      Alert.alert("Грешка", "Неуспешно записване във Firebase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Нова Тренировка</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Тип тренировка (напр. Бягане, Фитнес)" 
        placeholderTextColor="#666" 
        value={type} 
        onChangeText={setType} 
      />

      <TextInput 
        style={styles.input} 
        placeholder="Времетраене (минути)" 
        placeholderTextColor="#666" 
        keyboardType="numeric"
        value={duration} 
        onChangeText={duration => setDuration(duration.replace(/[^0-300]/g, ''))} // Само цифри
      />

      <TextInput 
        style={styles.input} 
        placeholder="Изгорени калории (по желание)" 
        placeholderTextColor="#666" 
        keyboardType="numeric"
        value={calories} 
        onChangeText={calories => setCalories(calories.replace(/[^0-9]/g, ''))} 
      />

      <TouchableOpacity 
        style={[styles.btnSave, loading && { opacity: 0.6 }]} 
        onPress={handleAddWorkout}
        disabled={loading}
      >
        <Text style={styles.btnSaveText}>{loading ? "ЗАПИСВАНЕ..." : "ЗАПАЗИ ТРЕНИРОВКАТА"}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnCancel} onPress={() => navigation.goBack()}>
        <Text style={styles.btnCancelText}>Отказ</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, paddingTop: 60 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 20, fontSize: 16, borderWidth: 1, borderColor: '#222' },
  btnSave: { backgroundColor: '#7df9ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnSaveText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  btnCancel: { marginTop: 20, alignItems: 'center' },
  btnCancelText: { color: '#666', fontSize: 16 }
});

export default AddWorkoutScreen;