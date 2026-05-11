import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { auth } from '../service/firebaseConfig';
import { signInWithEmailAndPassword, signInAnonymously } from 'firebase/auth';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (email === '' || password === '') {
      Alert.alert("Грешка", "Моля, въведете имейл и парола!");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      Alert.alert("Грешка при вход", "Грешен имейл или парола.");
    }
  };

  const handleGuestLogin = async () => {
    try {
      await signInAnonymously(auth);
    } catch (error: any) {
      Alert.alert("Грешка", "В момента не може да влезете като гост. Увери се, че си го пуснал във Firebase!");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Fitness</Text>
      <Text style={styles.subtitle}>Влез в твоя профил</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Имейл" 
        placeholderTextColor="#ccc"
        onChangeText={setEmail}
        value={email}
        autoCapitalize="none"
      />
      <TextInput 
        style={styles.input} 
        placeholder="Парола" 
        placeholderTextColor="#ccc"
        secureTextEntry
        onChangeText={setPassword}
        value={password}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>ВЛЕЗ</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.linkText}>Нямаш профил? Регистрирай се тук.</Text>
      </TouchableOpacity>

      {/* Бутон за Гост - по-дискретен стил */}
      <TouchableOpacity style={styles.guestButton} onPress={handleGuestLogin}>
        <Text style={styles.guestText}>ПРОДЪЛЖИ КАТО ГОСТ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 20 },
  title: { color: '#7df9ff', fontSize: 32, fontWeight: 'bold', textAlign: 'center', letterSpacing: 2 },
  subtitle: { color: '#fff', textAlign: 'center', marginBottom: 30, fontSize: 16 },
  input: { backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  button: { backgroundColor: '#7df9ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  linkText: { color: '#7df9ff', textAlign: 'center', marginTop: 20 },
  guestButton: { marginTop: 40, padding: 15, borderWidth: 1, borderColor: '#444', borderRadius: 10, alignItems: 'center' },
  guestText: { color: '#888', fontWeight: '600' }
});