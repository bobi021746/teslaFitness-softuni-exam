import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { db, auth } from '../service/firebaseConfig';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

export default function AddWorkoutScreen() {
  const [workoutType, setWorkoutType] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState<string | null>(null);

  // Функция за избор на снимка от галерията
  const pickImage = async () => {
    // ЖЕЛЯЗНА ПРОВЕРКА ЗА ГОСТ
    if (auth.currentUser?.isAnonymous) {
      Alert.alert('Режим Гост', 'Ако искате да добавяте снимки към тренировките си, трябва да се регистрирате!');
      return;
    }

    // Искане на разрешение за достъп до галерията
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Грешка', 'Необходим е достъп до галерията, за да изберете снимка!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Функция за записване на тренировката във Firestore
  const handleSaveWorkout = async () => {
    // ЖЕЛЯЗНА ПРОВЕРКА ЗА ГОСТ
    if (auth.currentUser?.isAnonymous) {
      Alert.alert('Режим Гост', 'За да запазвате тренировки в профила си, трябва да се регистрирате!');
      return;
    }

    if (!workoutType || !duration) {
      Alert.alert('Грешка', 'Моля, въведете вид тренировка и времетраене.');
      return;
    }

    try {
      await addDoc(collection(db, 'workouts'), {
        userId: auth.currentUser?.uid,
        workoutType: workoutType,
        duration: duration,
        notes: notes,
        imageUri: image || null,
        createdAt: Timestamp.now(),
      });

      Alert.alert('Успех!', 'Тренировката е запазена успешно.');
      
      // Изчистване на полетата след успешен запис
      setWorkoutType('');
      setDuration('');
      setNotes('');
      setImage(null);
    } catch (error: any) {
      Alert.alert('Грешка при запис', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Добави Тренировка</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Вид тренировка:</Text>
        <TextInput
          style={styles.input}
          placeholder="Напр. Бягане, Силова"
          placeholderTextColor="#555"
          value={workoutType}
          onChangeText={setWorkoutType}
        />

        <Text style={styles.label}>Времетраене (минути):</Text>
        <TextInput
          style={styles.input}
          placeholder="Напр. 45"
          placeholderTextColor="#555"
          value={duration}
          onChangeText={setDuration}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Бележки / Упражнения:</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Опиши тренировката си..."
          placeholderTextColor="#555"
          value={notes}
          onChangeText={setNotes}
          multiline={true}
          numberOfLines={4}
        />

        {/* Бутон за снимка */}
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <Text style={styles.imageButtonText}>
            {image ? 'Промени снимката' : 'Добави снимка от галерията'}
          </Text>
        </TouchableOpacity>

        {/* ВИЗУАЛЕН ПРЕГЛЕД НА СНИМКАТА (Ако има избрана такава) */}
        {image && (
          <Image source={{ uri: image }} style={styles.previewImage} />
        )}

        {/* Бутон за запис */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveWorkout}>
          <Text style={styles.saveButtonText}>ЗАПАЗИ ТРЕНИРОВКА</Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 15 },
  card: { backgroundColor: '#111111', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#222222', marginBottom: 20 },
  label: { color: '#888888', fontSize: 14, marginTop: 10, marginBottom: 5 },
  input: { backgroundColor: '#1c1c1e', color: '#ffffff', padding: 12, borderRadius: 12, fontSize: 16 },
  textArea: { height: 100, textAlignVertical: 'top' },
  imageButton: { backgroundColor: '#222222', padding: 15, borderRadius: 20, alignItems: 'center', marginTop: 15, borderWidth: 1, borderColor: '#333333' },
  imageButtonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  previewImage: { width: '100%', height: 200, borderRadius: 20, marginTop: 15, resizeMode: 'cover' },
  saveButton: { backgroundColor: '#d4ff00', padding: 15, borderRadius: 20, alignItems: 'center', marginTop: 25 },
  saveButtonText: { color: '#000000', fontWeight: 'bold', fontSize: 16 }
});