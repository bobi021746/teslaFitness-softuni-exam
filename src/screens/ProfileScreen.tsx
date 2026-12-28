import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView, Image, ActionSheetIOS, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../service/firebaseConfig';
import { signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

export default function ProfileScreen() {
  const user = auth.currentUser;
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Определяме динамичното приветствие спрямо това дали е Гост или Редовен потребител
 const welcomeMessage = user?.isAnonymous ? 'Гост' : (firstName ? firstName : (user?.email?.split('@')[0].replace(/[0-9]/g, '') || 'Потребител'));
 
  useEffect(() => {
    const fetchUserData = async () => {
      if (user && !user.isAnonymous) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFirstName(data.firstName || '');
          setLastName(data.lastName || '');
          setAge(data.age || '');
          setWeight(data.weight || '');
          setHeight(data.height || '');
          setProfileImage(data.profileImage || null);
        }
      }
    };
    fetchUserData();
  }, [user]);

  const handleImagePicked = async (pickerResult: ImagePicker.ImagePickerResult) => {
    if (!pickerResult.canceled) {
      const selectedUri = pickerResult.assets[0].uri;
      setProfileImage(selectedUri);
      
      if (user && !user.isAnonymous) {
        await setDoc(doc(db, "users", user.uid), { profileImage: selectedUri }, { merge: true });
      }
    }
  };

  const pickFromGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Грешка', 'Нужен е достъп до галерията!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    handleImagePicked(result);
  };

  const takeWithCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Грешка', 'Нужен е достъп до камерата!');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    handleImagePicked(result);
  };

  const showImagePickerOptions = () => {
    if (user?.isAnonymous) {
      Alert.alert('Режим Гост', 'Гостите не могат да сменят профилната си снимка.');
      return;
    }

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Отказ', '📸 Камера', '🖼️ Галерия'],
          cancelButtonIndex: 0,
        },
        buttonIndex => {
          if (buttonIndex === 1) {
            takeWithCamera();
          } else if (buttonIndex === 2) {
            pickFromGallery();
          }
        }
      );
    } else {
      Alert.alert(
        'Промени снимката',
        'Изберете източник:',
        [
          { text: 'Отказ', style: 'cancel' },
          { text: '📸 Камера', onPress: takeWithCamera },
          { text: '🖼️ Галерия', onPress: pickFromGallery },
        ],
        { cancelable: true }
      );
    }
  };

  const handleSaveProfile = async () => {
    if (user?.isAnonymous) {
      Alert.alert('Режим Гост', 'В режим Гост профилът не може да се запазва.');
      return;
    }
    if (user) {
      await setDoc(doc(db, "users", user.uid), {
        firstName,
        lastName,
        age,
        weight,
        height
      }, { merge: true });
      Alert.alert('Успех', 'Профилът е запазен успешно!');
    }
  };

  const handleLogout = () => {
    signOut(auth).catch(err => console.log(err));
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Внимание!",
      "Сигурни ли сте, че искате да изтриете профила си напълно? Това действие е необратимо.",
      [
        { text: "ОТКАЗ", style: "cancel" },
        {
          text: "ИЗТРИЙ",
          style: "destructive",
          onPress: async () => {
            if (user) {
              try {
                if (!user.isAnonymous) {
                  await deleteDoc(doc(db, "users", user.uid));
                }
                await user.delete();
                Alert.alert("Успех", "Профилът ви беше изтрит успешно.");
              } catch (error: any) {
                Alert.alert("Грешка", error.message);
              }
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* ДИНАМИЧНО ПРИВЕТСТВИЕ */}
      <Text style={styles.title}>{welcomeMessage}</Text>

      {/* АВАТАР - кликаем за избор на снимка */}
      <View style={styles.avatarRow}>
        <TouchableOpacity onPress={showImagePickerOptions} style={styles.avatarCircle}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatarImage} />
          ) : (
            // ВЪРНАТ СИЛУЕТ
            <Ionicons name="person" size={50} color="#555555" />
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={showImagePickerOptions} style={styles.changePictureButton}>
          <Text style={styles.changePictureText}>Промени снимката</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Име:</Text>
        <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} placeholder="Въведете име" placeholderTextColor="#555" editable={!user?.isAnonymous} />

        <Text style={styles.label}>Фамилия:</Text>
        <TextInput style={styles.input} value={lastName} onChangeText={setLastName} placeholder="Въведете фамилия" placeholderTextColor="#555" editable={!user?.isAnonymous} />

        <Text style={styles.label}>Възраст:</Text>
        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" placeholder="Въведете години" placeholderTextColor="#555" editable={!user?.isAnonymous} />

        <Text style={styles.label}>Тегло (кг):</Text>
        <TextInput style={styles.input} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="Въведете тегло" placeholderTextColor="#555" editable={!user?.isAnonymous} />

        <Text style={styles.label}>Височина (см):</Text>
        <TextInput style={styles.input} value={height} onChangeText={setHeight} keyboardType="numeric" placeholder="Въведете височина" placeholderTextColor="#555" editable={!user?.isAnonymous} />

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
          <Text style={styles.saveButtonText}>ЗАПАЗИ ПРОФИЛ</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>ИЗХОД ОТ ПРОФИЛА</Text>
      </TouchableOpacity>

      {user && !user.isAnonymous && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.deleteButtonText}>ИЗТРИЙ АКАУНТА</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 15 },
  avatarRow: { alignItems: 'center', marginBottom: 25 },
  avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#1c1c1e', overflow: 'hidden', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333333' },
  avatarImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  changePictureButton: { marginTop: 10 },
  changePictureText: { color: '#d4ff00', fontWeight: 'bold', fontSize: 14 },
  card: { backgroundColor: '#111111', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#222222', marginBottom: 20 },
  label: { color: '#888888', fontSize: 14, marginTop: 10, marginBottom: 5 },
  input: { backgroundColor: '#1c1c1e', color: '#ffffff', padding: 12, borderRadius: 12, fontSize: 16, marginBottom: 5 },
  saveButton: { backgroundColor: '#d4ff00', padding: 15, borderRadius: 20, alignItems: 'center', marginTop: 20 },
  saveButtonText: { color: '#000000', fontWeight: 'bold', fontSize: 16 },
  logoutButton: { backgroundColor: '#111111', padding: 15, borderRadius: 20, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#ff3b30' },
  logoutButtonText: { color: '#ff3b30', fontWeight: 'bold', fontSize: 16 },
  deleteButton: { backgroundColor: '#111111', padding: 15, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#444444' },
  deleteButtonText: { color: '#777777', fontWeight: 'bold', fontSize: 16 }
});