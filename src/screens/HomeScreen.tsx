import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, db } from '../service/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

const HomeScreen = () => {
  const [userName, setUserName] = useState('ТЕСЛА Атлет');
  const [water, setWater] = useState(0);
  const [steps, setSteps] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const isGuest = auth.currentUser?.isAnonymous;

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user && !isGuest) {
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            // Ако има записано име, го използваме, иначе остава "ТЕСЛА Атлет"
            if (data.name) setUserName(data.name);
          }
        } catch (e) {
          console.error("Грешка при четене на името:", e);
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, [isGuest]);

  const addWater = () => {
    if (isGuest) {
      Alert.alert(
        "Tesla Fitness ⚡",
        "Трябва ти регистрация, за да записваш вода! Данните на гостите не се пазят.",
        [{ text: "ОК" }, { text: "РЕГИСТРАЦИЯ", onPress: () => auth.signOut() }]
      );
      return;
    }
    setWater(prev => prev + 250);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#deff9a" size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Здравей,</Text>
        <Text style={styles.name}>{isGuest ? 'Гост' : userName} ⚡</Text>
      </View>

      {/* КАРТА КРАЧКИ */}
      <View style={styles.statCard}>
        <Ionicons name="footsteps" size={40} color="#deff9a" />
        <View style={styles.statInfo}>
          <Text style={styles.statLabel}>ДНЕШНИ КРАЧКИ</Text>
          <Text style={styles.statValue}>{isGuest ? '---' : '1,240'}</Text>
          {isGuest && <Text style={styles.guestHint}>Влез в профила си за брояч</Text>}
        </View>
      </View>

      {/* КАРТА ВОДА */}
      <View style={styles.statCard}>
        <MaterialCommunityIcons name="water" size={40} color="#deff9a" />
        <View style={styles.statInfo}>
          <Text style={styles.statLabel}>ХИДРАТАЦИЯ</Text>
          <Text style={styles.statValue}>{water} ml</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={addWater}>
          <Ionicons name="add" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      {/* Tesla Motivation */}
      <View style={styles.motivationCard}>
        <Text style={styles.motivationTitle}>Дневен статус</Text>
        <Text style={styles.motivationText}>
          {isGuest 
            ? "Регистрирай се, за да отключиш пълния потенциал на Tesla Fitness и да следиш напредъка си към върха!" 
            : "Ти си в движение! Продължавай да тренираш и не забравяй да записваш резултатите си."}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  centered: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  header: { marginTop: 50, marginBottom: 30 },
  welcome: { fontSize: 20, color: '#666', fontWeight: '500' },
  name: { fontSize: 32, color: '#deff9a', fontWeight: 'bold' },
  statCard: { 
    backgroundColor: '#111', 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 25, 
    borderRadius: 25, 
    marginBottom: 20,
    borderWidth: 1, 
    borderColor: '#222' 
  },
  statInfo: { flex: 1, marginLeft: 15 },
  statLabel: { color: '#666', fontSize: 12, fontWeight: 'bold' },
  statValue: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  guestHint: { color: '#deff9a', fontSize: 10, marginTop: 4 },
  addButton: { backgroundColor: '#deff9a', padding: 10, borderRadius: 15 },
  motivationCard: { backgroundColor: '#1a1a1a', padding: 20, borderRadius: 25, marginTop: 10, borderLeftWidth: 4, borderLeftColor: '#deff9a' },
  motivationTitle: { color: '#deff9a', fontWeight: 'bold', fontSize: 18 },
  motivationText: { color: '#fff', fontSize: 14, marginTop: 5, opacity: 0.8 }
});

export default HomeScreen;