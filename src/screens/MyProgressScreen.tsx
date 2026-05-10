import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MyProgressScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Твоят Прогрес 📈</Text>
      <View style={styles.statBox}>
        <Text style={styles.text}>Общо тренировки: 12</Text>
        <Text style={styles.text}>Изгорени калории: 4,500</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  title: { color: '#7df9ff', fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  statBox: { backgroundColor: '#111', padding: 20, borderRadius: 15, width: '80%', borderWidth: 1, borderColor: '#333' },
  text: { color: '#fff', fontSize: 18, marginVertical: 5 }
});