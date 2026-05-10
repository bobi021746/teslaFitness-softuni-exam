import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { auth } from '../service/firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';

const LoginScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (email === '' || password === '') {
      Alert.alert("Грешка", "Моля, въведи имейл и парола!");
      return;
    }

    try {
      // Тук използваме signIn вместо createUser
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert("Успех", "Добре дошъл отново!");
      // Тук ще те прехвърли към началния екран (HomeScreen)
      navigation.replace('MainTabs'); 
    } catch (error: any) {
      Alert.alert("Грешка при вход", "Грешен имейл или парола.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Fitness - Вход</Text>
      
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

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>ВЛЕЗ</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={{ color: '#007AFF', marginTop: 20, textAlign: 'center' }}>
          Нямаш профил? Регистрирай се тук.
        </Text>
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

export default LoginScreen;