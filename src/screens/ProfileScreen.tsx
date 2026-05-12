import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator, Image } from 'react-native';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../service/firebaseConfig';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

const ProfileScreen = () => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [bmi, setBmi] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  
  const isGuest = auth.currentUser?.isAnonymous;

  useEffect(() => {
    const loadProfile = async () => {
      const user = auth.currentUser;
      if (user && !isGuest) {
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || '');
            setAge(data.age?.toString() || '');
            setWeight(data.weight?.toString() || '');
            setHeight(data.height?.toString() || '');
            setGoal(data.goal || '');
            setImage(data.profileImage || null);
            if (data.bmi) setBmi(data.bmi);
          }
        } catch (e) { console.error(e); }
      }
      setLoading(false);
    };
    loadProfile();
  }, [isGuest]);

  // ФУНКЦИЯ ЗА ИЗБОР НА СНИМКА (КАМЕРА ИЛИ ГАЛЕРИЯ)
  const pickImage = async () => {
    if (isGuest) {
      Alert.alert("Tesla Fitness", "Регистрирай се, за да сложиш профилна снимка!");
      return;
    }

    Alert.alert(
      "Профилна снимка",
      "Избери източник:",
      [
        {
          text: "Камера",
          onPress: async () => {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (permission.granted) {
              let result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.5,
              });
              if (!result.canceled) setImage(result.assets[0].uri);
            } else {
              Alert.alert("Грешка", "Нямаме достъп до камерата.");
            }
          }
        },
        {
          text: "Галерия",
          onPress: async () => {
            let result = await ImagePicker.launchImageLibraryAsync({
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.5,
            });
            if (!result.canceled) setImage(result.assets[0].uri);
          }
        },
        { text: "Отказ", style: "cancel" }
      ]
    );
  };

  const handleSave = async () => {
    if (isGuest) {
      Alert.alert("Tesla Fitness", "Режимът за гости не позволява записване на данни.");
      return;
    }
    
    let numHeight = parseFloat(height.replace(',', '.'));
    if (numHeight < 3) numHeight = numHeight * 100; 
    const numWeight = parseFloat(weight.replace(',', '.'));
    const heightInMeters = numHeight / 100;
    const calculatedBmi = parseFloat((numWeight / (heightInMeters * heightInMeters)).toFixed(1));

    try {
      const user = auth.currentUser;
      if (user) {
        await setDoc(doc(db, 'users', user.uid), {
          name, age: parseInt(age), weight: numWeight, height: numHeight, 
          bmi: calculatedBmi, goal, profileImage: image,
          updatedAt: new Date()
        }, { merge: true });
        setBmi(calculatedBmi);
        Alert.alert("Tesla Fitness", "Профилът е обновен! ⚡");
      }
    } catch (e) { Alert.alert("Грешка", "Проблем при записването."); }
  };

  if (loading) return <View style={styles.centered}><ActivityIndicator color="#deff9a" size="large" /></View>;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Моят Профил</Text>

      <View style={styles.imageContainer}>
        <TouchableOpacity onPress={pickImage} style={styles.imageWrapper}>
          {image ? (
            <Image source={{ uri: image }} style={styles.profileImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera" size={40} color="#deff9a" />
            </View>
          )}
          <View style={styles.editIcon}><Ionicons name="pencil" size={15} color="#000" /></View>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>ЛИЧНИ ДАННИ</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Име" placeholderTextColor="#666" />
        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" placeholder="Възраст" />
        <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <TextInput style={[styles.input, {width: '48%'}]} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="кг" />
            <TextInput style={[styles.input, {width: '48%'}]} value={height} onChangeText={setHeight} keyboardType="numeric" placeholder="см" />
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSave}><Text style={styles.buttonText}>ЗАПАЗИ</Text></TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.outlineButton]} onPress={() => signOut(auth)}><Text style={[styles.buttonText, { color: '#deff9a' }]}>ИЗХОД</Text></TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  centered: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 32, color: '#deff9a', fontWeight: 'bold', marginTop: 40, marginBottom: 20 },
  imageContainer: { alignItems: 'center', marginBottom: 30 },
  imageWrapper: { width: 120, height: 120, borderRadius: 60, position: 'relative' },
  profileImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: '#deff9a' },
  imagePlaceholder: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#deff9a' },
  editIcon: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#deff9a', padding: 5, borderRadius: 10 },
  card: { backgroundColor: '#111', padding: 15, borderRadius: 20, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#deff9a' },
  label: { color: '#deff9a', fontSize: 12, fontWeight: 'bold', marginBottom: 10 },
  input: { backgroundColor: '#1a1a1a', color: '#fff', padding: 15, borderRadius: 12, marginBottom: 10 },
  button: { backgroundColor: '#deff9a', padding: 18, borderRadius: 15, alignItems: 'center' },
  outlineButton: { backgroundColor: '#1a1a1a', marginTop: 15, borderWidth: 1, borderColor: '#deff9a' },
  buttonText: { color: '#000', fontSize: 16, fontWeight: 'bold' },
});

export default ProfileScreen;