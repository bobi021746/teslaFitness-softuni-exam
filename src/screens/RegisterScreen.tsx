import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { auth, db } from '../service/firebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';

export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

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
    } catch (error: any) {
      Alert.alert('Грешка при регистрация', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Регистрация</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Име:</Text>
        <TextInput
          style={styles.input}
          placeholder="Въведете вашето име"
          placeholderTextColor="#555"
          value={name}
          onChangeText={setName}
        />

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

        <TouchableOpacity style={styles.btn} onPress={handleRegister}>
          <Text style={styles.btnText}>СЪЗДАЙ ПРОФИЛ</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.linkText}>Вече имаш профил? Влез тук</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginBottom: 25, textAlign: 'center' },
  card: { backgroundColor: '#111111', padding: 20, borderRadius: 25, borderWidth: 1, borderColor: '#222222', marginBottom: 20 },
  label: { color: '#888888', fontSize: 14, marginTop: 10, marginBottom: 5 },
  input: { backgroundColor: '#1c1c1e', color: '#ffffff', padding: 12, borderRadius: 12, fontSize: 16 },
  btn: { backgroundColor: '#d4ff00', padding: 15, borderRadius: 20, alignItems: 'center', marginTop: 25 },
  btnText: { color: '#000000', fontWeight: 'bold', fontSize: 16 },
  linkBtn: { alignItems: 'center', marginTop: 10 },
  linkText: { color: '#d4ff00', fontSize: 14, fontWeight: '600' }
});