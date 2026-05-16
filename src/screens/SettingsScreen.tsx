import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert } from 'react-native';

const SettingsScreen = () => {
  const [dark, setDark] = useState(true);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Настройки</Text>
      <View style={styles.row}>
        <Text style={styles.text}>Тъмен режим</Text>
        <Switch value={dark} onValueChange={setDark} trackColor={{ true: '#d4ff00' }} />
      </View>
      <TouchableOpacity style={styles.delBtn} onPress={() => Alert.alert("Изтриване на акаунт")}>
        <Text style={styles.delText}>Изтриване на акаунт</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, paddingTop: 50 },
  title: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginBottom: 40 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  text: { color: '#fff', fontSize: 18 },
  delBtn: { marginTop: 50, padding: 15, backgroundColor: '#1a0000', borderRadius: 12, alignItems: 'center' },
  delText: { color: '#ff4444', fontWeight: 'bold' }
});
export default SettingsScreen;