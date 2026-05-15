import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { auth, db } from '../service/firebaseConfig';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

const LoginScreen = (props: any) => {
  // С това състояние определяме дали сме на "login" или на "register"
  const [screenMode, setScreenMode] = useState<'login' | 'register'>('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // Само за регистрация

  // Логика за Вход
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Грешка", "Моля въведете имейл и парола!");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      Alert.alert("Грешка", "Грешен имейл или парола!");
    }
  };

  // Логика за Регистрация
  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("Грешка", "Моля попълнете всички полета!");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Грешка", "Паролите не съвпадат!");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Създаваме празен профил в Firestore за новия потребител
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        createdAt: new Date()
      });

      Alert.alert("Успех", "Регистрацията е успешна!");
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert("Грешка", "Този имейл вече се използва!");
      } else {
        Alert.alert("Грешка", "Неуспешна регистрация.");
      }
    }
  };

  // 1. ИЗГЛЕД ЗА РЕГИСТРАЦИЯ
  if (screenMode === 'register') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Регистрация</Text>
        
        <TextInput style={styles.input} placeholder="Имейл" placeholderTextColor="#666" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Парола" placeholderTextColor="#666" value={password} onChangeText={setPassword} secureTextEntry />
        <TextInput style={styles.input} placeholder="Повтори Парола" placeholderTextColor="#666" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />

        <TouchableOpacity style={styles.btn} onPress={handleRegister}>
          <Text style={styles.btnText}>РЕГИСТРИРАЙ СЕ</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setScreenMode('login')} style={{ marginTop: 20 }}>
          <Text style={{ color: '#7df9ff', textAlign: 'center' }}>Вече имате акаунт? Влез тук</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 2. ИЗГЛЕД ЗА ВХОД (ОРИГИНАЛНИЯ ТИ ДИЗАЙН)
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Вход</Text>
      
      <TextInput style={styles.input} placeholder="Имейл" placeholderTextColor="#666" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Парола" placeholderTextColor="#666" value={password} onChangeText={setPassword} secureTextEntry />

      <TouchableOpacity style={styles.btn} onPress={handleLogin}>
        <Text style={styles.btnText}>ВЛЕЗ</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.guestBtn} onPress={props.onGuestEntry}>
        <Text style={styles.guestBtnText}>Продължи без регистрация</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setScreenMode('register')} style={{ marginTop: 20 }}>
        <Text style={{ color: '#7df9ff', textAlign: 'center' }}>Нямате акаунт? Регистрирай се</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 20 },
  title: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginBottom: 40, textAlign: 'center' },
  input: { backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, borderWidth: 1, borderColor: '#222' },
  btn: { backgroundColor: '#7df9ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  guestBtn: { marginTop: 20, alignItems: 'center' },
  guestBtnText: { color: '#666', fontSize: 16 }
});

export default LoginScreen;