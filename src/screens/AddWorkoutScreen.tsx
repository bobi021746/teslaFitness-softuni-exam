import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function AddWorkoutScreen() {
  const [amount, setAmount] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Добави Данни</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Количество (напр. 0.5л или 500 ккал)" 
        placeholderTextColor="#555"
        value={amount}
        onChangeText={setAmount}
      />
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>ЗАПИШИ В TESLA CLOUD</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 20 },
  title: { color: '#7df9ff', fontSize: 24, textAlign: 'center', marginBottom: 20, fontWeight: 'bold' },
  input: { backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#7df9ff', marginBottom: 20 },
  button: { backgroundColor: '#7df9ff', padding: 18, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
});