import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, TextInput, Text, TouchableOpacity, View, Alert } from 'react-native';
import usuarios from '../data/usuarios.json';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link, useRouter } from 'expo-router';

interface Usuario {
  id: string;
  username: string;
  password: string;
  nomeCompleto?: string;
}

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = () => {
    const found = (usuarios as Usuario[]).find(
      (u) => u.password === password
    );

    if (found) {
      setError('');
      Alert.alert('Login efetuado', `Bem-vindo ${found.username}`);
      // navegar para a área admin (ajuste a rota conforme seu projeto)
      try {
        router.push('/gerente');
      } catch {
        // fallback: só limpa campos
        setUsername('');
        setPassword('');
      }
      return;
    }

    setError('Acesso Negado, Senha incorreta');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.container}>
        <ThemedText type="title">Login Admin</ThemedText>

        <TextInput
          style={styles.input}
          placeholder="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          accessibilityLabel="senha"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.button} onPress={handleLogin} accessibilityRole="button">
          <Text style={styles.buttonText}>Entrar</Text>
        </TouchableOpacity>

      </ThemedView>
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  input: {
    backgroundColor: '#c6c6c6ff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    marginTop: 12,
  },
  button: {
    marginTop: 16,
    backgroundColor: '#007aff',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonText: { color: 'white', fontWeight: '600' },
  error: { color: 'red', marginTop: 8 },
});
