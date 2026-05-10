import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const healthStats = [
  { id: '1', title: 'Енергия', value: '1,240 kcal', detail: 'Цел: 2,000' },
  { id: '2', title: 'Хидратация', value: '1.5 / 2.5 L', detail: 'Още 4 чаши' },
  { id: '3', title: 'Активност', value: '6,432 крачки', detail: '85% от целта' },
];

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tesla Fitness</Text>
      
      <FlatList
        data={healthStats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.glassItem}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemValue}>{item.value}</Text>
            <Text style={styles.itemDetail}>{item.detail}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#7df9ff',
    textAlign: 'center',
    marginBottom: 30,
    letterSpacing: 2,
  },
  glassItem: {
    backgroundColor: 'rgba(125, 249, 255, 0.1)',
    padding: 25,
    marginVertical: 10,
    marginHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(125, 249, 255, 0.3)',
  },
  itemTitle: {
    color: '#7df9ff',
    fontSize: 16,
    fontWeight: '600',
  },
  itemValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 5,
  },
  itemDetail: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
    marginTop: 5,
  },
});