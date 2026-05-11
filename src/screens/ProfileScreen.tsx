import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { auth } from '../service/firebaseConfig';
import { signOut } from 'firebase/auth';

export default function ProfileScreen() {
  const user = auth.currentUser;

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert("Грешка", "Неуспешен изход.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Моят Профил</Text>
      
      <View style={styles.infoCard}>
        <Text style={styles.label}>Статус на акаунта:</Text>
        <Text style={styles.value}>
          {user?.isAnonymous ? "Влезли сте като ГОСТ" : `Имейл: ${user?.email}`}
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>ИЗХОД ОТ ПРОФИЛА</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, paddingTop: 60 },
  title: { color: '#7df9ff', fontSize: 28, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  infoCard: { backgroundColor: '#111', padding: 20, borderRadius: 15, borderWidth: 1, borderColor: '#333', marginBottom: 40 },
  label: { color: '#888', fontSize: 14, marginBottom: 5 },
  value: { color: '#fff', fontSize: 16, fontWeight: '600' },
  logoutButton: { backgroundColor: 'transparent', padding: 15, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#ff4444' },
  logoutText: { color: '#ff4444', fontWeight: 'bold', fontSize: 16 }
});