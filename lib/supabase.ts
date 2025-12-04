
import { createClient } from '@supabase/supabase-js'
import { Platform } from 'react-native'

const SUPABASE_URL = 'https://gnqysdyolemfghrqagwc.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImducXlzZHlvbGVtZmdocnFhZ3djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjExNzcsImV4cCI6MjA3OTc5NzE3N30.XEDGdh7OApYI_7eFK9w7Rnr0dHECPEN3w1yCYu9LA7w'

// Storage customizado que funciona tanto na web quanto em React Native
const createStorage = () => {
  if (Platform.OS === 'web') {
    // Use localStorage na web
    return {
      getItem: (key: string) => {
        try {
          const value = localStorage.getItem(key)
          return Promise.resolve(value)
        } catch {
          return Promise.resolve(null)
        }
      },
      setItem: (key: string, value: string) => {
        try {
          localStorage.setItem(key, value)
          return Promise.resolve()
        } catch {
          return Promise.resolve()
        }
      },
      removeItem: (key: string) => {
        try {
          localStorage.removeItem(key)
          return Promise.resolve()
        } catch {
          return Promise.resolve()
        }
      },
    }
  } else {
    // Use AsyncStorage no React Native
    const AsyncStorage = require('@react-native-async-storage/async-storage').default
    return {
      getItem: (key: string) => AsyncStorage.getItem(key),
      setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
      removeItem: (key: string) => AsyncStorage.removeItem(key),
    }
  }
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: createStorage(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})