import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function WorkoutDetailsScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Cloud: Детайли</Text>
      
      <View style={styles.glassCard}>
        <Text style={styles.text}>Статистика за последната тренировка се зарежда...</Text>
      </View>

      <TouchableOpacity 
        style={styles.button} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>ВРЪЩАНЕ КЪМ ТАБЛОТО</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { color: '#7df9ff', fontSize: 24, fontWeight: 'bold', marginBottom: 20, letterSpacing: 1 },
  glassCard: { 
    backgroundColor: 'rgba(125, 249, 255, 0.1)', 
    padding: 30, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(125, 249, 255, 0.3)',
    width: '100%' 
  },
  text: { color: '#fff', textAlign: 'center', fontSize: 16 },
  button: { 
    marginTop: 30, 
    backgroundColor: '#7df9ff', 
    padding: 18, 
    borderRadius: 15, 
    width: '100%', 
    alignItems: 'center' 
  },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 }
});