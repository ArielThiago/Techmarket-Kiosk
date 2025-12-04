import { StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link } from 'expo-router';

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Techmarket Kiosk</ThemedText>
      </ThemedView>

      {/* botão entrar */}
      <Link href="/visualizacao" asChild>
        <ThemedText style={styles.botao} type="link">Entrar</ThemedText>
      </Link>

      <Link href="/admin-login" asChild>
        <ThemedText style={styles.botao} type="link">Entrar como Admin</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  botao: {
    backgroundColor: '#0a7ea4',
    color: '#fff',
    marginVertical: 10,
    width: '100%',
    maxWidth: 400,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    // É crucial para o ThemedText aceitar background-color
    overflow: 'hidden', 
  },
  
  titleContainer: {
    marginBottom: 50,
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  buttonArea: {
    width: '80%',
    maxWidth: 400,
    gap: 20,
  },

});