import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { auth, db } from '../service/firebaseConfig';
import { signInWithEmailAndPassword, signInAnonymously, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

export default function LoginScreen() {
  // Състояние, което определя дали показваме Вход или Регистрация
  const [isRegistering, setIsRegistering] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  // Функция за Логин
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Грешка', 'Моля, попълнете имейл и парола.');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      Alert.alert('Грешка при вход', error.message);
    }
  };

  // Функция за Регистрация
  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert('Грешка', 'Моля, попълнете всички полета.');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        name: name,
        age: 0,
        weight: 0,
        height: 0,
        weeklyGoal: 50000,
        steps: 0,
        createdAt: new Date()
      });

      Alert.alert('Успех!', 'Профилът е създаден успешно!');
      setIsRegistering(false); // Връщаме потребителя към екрана за вход
    } catch (error: any) {
      Alert.alert('Грешка при регистрация', error.message);
    }
  };

  // Функция за Вход като Гост
  const handleGuestLogin = async () => {
    try {
      await signInAnonymously(auth);
    } catch (error: any) {
      Alert.alert('Грешка при вход като гост', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>
        {isRegistering ? "Регистрация" : "Добре дошли"}
      </Text>

      <View style={styles.card}>
        {isRegistering && (
          <>
            <Text style={styles.label}>Име:</Text>
            <TextInput
              style={styles.input}
              placeholder="Въведете вашето име"
              placeholderTextColor="#555"
              value={name}
              onChangeText={setName}
            />
          </>
        )}

        <Text style={styles.label}>Имейл:</Text>
        <TextInput
          style={styles.input}
          placeholder="example@mail.com"
          placeholderTextColor="#555"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Парола:</Text>
        <TextInput
          style={styles.input}
          placeholder="********"
          placeholderTextColor="#555"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {isRegistering ? (
          <TouchableOpacity style={styles.btn} onPress={handleRegister}>
            <Text style={styles.btnText}>СЪЗДАЙ ПРОФИЛ</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.btn} onPress={handleLogin}>
            <Text style={styles.btnText}>ВХОД</Text>
          </TouchableOpacity>
        )}
      </View>

      {!isRegistering && (
        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: '#222', borderWidth: 1, borderColor: '#333' }]} 
          onPress={handleGuestLogin}
        >
          <Text style={[styles.btnText, { color: '#fff' }]}>ПРОДЪЛЖИ КАТО ГОСТ</Text>
        </TouchableOpacity>
      )}

      {/* ОПРАВЕН ЛИНК: Вече сменя състоянието, без да вика навигация */}
      <TouchableOpacity style={styles.linkBtn} onPress={() => setIsRegistering(!isRegistering)}>
        <Text style={styles.linkText}>
          {isRegistering ? "Вече имаш профил? Влез тук" : "Нямате профил? Регистрирайте се тук"}
        </Text>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 80 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 35, textAlign: 'center' },
  card: { backgroundColor: '#111111', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#222222', marginBottom: 20 },
  label: { color: '#888888', fontSize: 14, marginTop: 10, marginBottom: 5 },
  input: { backgroundColor: '#1c1c1e', color: '#ffffff', padding: 12, borderRadius: 12, fontSize: 16 },
  btn: { backgroundColor: '#d4ff00', padding: 15, borderRadius: 20, alignItems: 'center', marginTop: 15, marginBottom: 10 },
  btnText: { color: '#000000', fontWeight: 'bold', fontSize: 16 },
  linkBtn: { alignItems: 'center', marginTop: 20 },
  linkText: { color: '#d4ff00', fontSize: 14, fontWeight: '600' }
});