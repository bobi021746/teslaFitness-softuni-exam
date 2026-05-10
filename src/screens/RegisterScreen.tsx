import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { auth } from '../service/firebaseConfig'; // Пътят до твоя нов файл
import { createUserWithEmailAndPassword } from 'firebase/auth';

const RegisterScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (email === '' || password === '') {
      Alert.alert("Внимание", "Моля, попълни всички полета!");
      return;
    }

    try {
      // Това е основната команда, която праща данните към Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      Alert.alert("Успех!", "Профилът е създаден успешно!");
      console.log("Регистриран потребител:", userCredential.user.email);
    } catch (error: any) {
      // Тук показваме ако имейлът вече съществува или паролата е твърде къса
      Alert.alert("Грешка при регистрация", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Fitness - Регистрация</Text>
      
      <TextInput 
        style={styles.input}
        placeholder="Имейл"
        placeholderTextColor="#ccc"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput 
        style={styles.input}
        placeholder="Парола"
        placeholderTextColor="#ccc"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>СЪЗДАЙ ПРОФИЛ</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 20 },
  title: { color: '#fff', fontSize: 24, marginBottom: 30, textAlign: 'center', fontWeight: 'bold' },
  input: { backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

export default RegisterScreen;