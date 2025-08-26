// Login screen that allows users to sign in with email and password

import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert, StyleSheet } from 'react-native';
import { signIn } from '../../services/Auth'; // Firebase email/password sign-in
import { useNavigation } from '@react-navigation/native'; // For navigation

export default function LoginScreen() {
  const navigation = useNavigation(); // Hook for navigating between screens

  // State to store email and password inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Handles user login
  const handleLogin = async () => {
    try {
      await signIn(email, password);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Feed' }],
      });

    } catch (error) {
      Alert.alert('Login Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Login</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />

      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}

// Stylesheet
const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  heading: {
    fontSize: 24,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    borderBottomWidth: 1,
    padding: 8,
  },
});
