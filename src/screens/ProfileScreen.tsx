import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../service/firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';

const ProfileScreen = () => {
  const user = auth.currentUser;
  const [image, setImage] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  // Зареждане на данни от Firestore при отваряне
  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFirstName(data.firstName || '');
          setLastName(data.lastName || '');
          setAge(data.age || '');
          setHeight(data.height || '');
          setWeight(data.weight || '');
          setImage(data.profileImage || null);
        }
      }
    };
    fetchUserData();
  }, [user]);

  // Функция за снимка от КАМЕРАТА
  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Грешка", "Не сте дали разрешение за достъп до камерата!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Функция за снимка от ГАЛЕРИЯТА
  const pickImageFromGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Грешка", "Не сте дали разрешение за достъп до галерията!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Меню за избор на източник на снимката
  const showImagePickerOptions = () => {
    Alert.alert(
      "Профилна снимка",
      "Изберете откъде искате да добавите снимка:",
      [
        { text: "Камера", onPress: takePhoto },
        { text: "Галерия", onPress: pickImageFromGallery },
        { text: "Отказ", style: "cancel" }
      ]
    );
  };

  // Запазване на данните в Firestore
  const handleSave = async () => {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), {
        firstName,
        lastName,
        age,
        height,
        weight,
        profileImage: image,
        email: user.email,
        updatedAt: new Date()
      }, { merge: true });
      Alert.alert("Успех", "Данните бяха запазени успешно!");
    } catch (error) {
      Alert.alert("Грешка", "Неуспешно запазване на данните.");
    }
  };

  // Изтриване на акаунт
  const handleDeleteAccount = () => {
    if (!user) return;
    Alert.alert(
      "Изтриване на акаунт",
      "Сигурен ли си, че искаш да изтриеш акаунта си? Всички данни ще бъдат изтрити завинаги!",
      [
        { text: "ОТКАЗ", style: "cancel" },
        { 
          text: "ИЗТРИЙ", 
          style: "destructive", 
          onPress: async () => {
            try {
              await deleteUser(user);
              Alert.alert("Изтрит", "Акаунтът ви беше изтрит.");
            } catch (error) {
              Alert.alert("Грешка", "Моля, логнете се наново, за да изтриете акаунта.");
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Кръгла снимка с иконка-камера над нея */}
      <View style={styles.avatarContainer}>
        <TouchableOpacity onPress={showImagePickerOptions}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons name="person" size={50} color="#666" />
            </View>
          )}
          <View style={styles.cameraIconContainer}>
            <Ionicons name="camera" size={18} color="#000" />
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.emailText}>{user?.email}</Text>

      <TextInput style={styles.input} placeholder="Име" placeholderTextColor="#666" value={firstName} onChangeText={setFirstName} />
      <TextInput style={styles.input} placeholder="Фамилия" placeholderTextColor="#666" value={lastName} onChangeText={setLastName} />
      <TextInput style={styles.input} placeholder="Години" placeholderTextColor="#666" value={age} onChangeText={setAge} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Височина (напр. 1.70)" placeholderTextColor="#666" value={height} onChangeText={setHeight} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Тегло (кг)" placeholderTextColor="#666" value={weight} onChangeText={setWeight} keyboardType="numeric" />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>ЗАПАЗИ ДАННИТЕ</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => auth.signOut()} style={{ marginTop: 20 }}>
        <Text style={{ color: 'red', textAlign: 'center', fontSize: 16 }}>Изход</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleDeleteAccount} style={{ marginTop: 15 }}>
        <Text style={{ color: '#555', textAlign: 'center', fontSize: 14, textDecorationLine: 'underline' }}>Изтрий акаунта</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, justifyContent: 'center' },
  avatarContainer: { alignItems: 'center', marginBottom: 10 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#7df9ff' },
  avatarPlaceholder: { backgroundColor: '#222', justifyContent: 'center', alignItems: 'center' },
  cameraIconContainer: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#7df9ff', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#000' },
  emailText: { color: '#666', textAlign: 'center', marginBottom: 20, fontSize: 16 },
  input: { backgroundColor: '#111', color: '#fff', padding: 12, borderRadius: 10, marginBottom: 12, fontSize: 16, borderWidth: 1, borderColor: '#222' },
  saveBtn: { backgroundColor: '#7df9ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 }
});

export default ProfileScreen;