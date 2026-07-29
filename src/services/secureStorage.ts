import { Platform } from 'react-native';

// In-memory fallback storage for when Expo SecureStore is not available
const memoryStorage: Record<string, string> = {};

type StorageInterface = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

let storageImpl: StorageInterface;

// Attempt to use expo-secure-store, fall back to in-memory if unavailable
try {
  const SecureStore = require('expo-secure-store');
  
  // Verify the native module is actually available
  const canUseSecureStore = Platform.OS === 'ios' || Platform.OS === 'android';
  
  if (canUseSecureStore && SecureStore && typeof SecureStore.getItemAsync === 'function') {
    storageImpl = {
      getItemAsync: async (key: string) => {
        try {
          return await SecureStore.getItemAsync(key);
        } catch (error) {
          console.warn('SecureStore.getItemAsync failed, using fallback:', error);
          return memoryStorage[key] || null;
        }
      },
      setItemAsync: async (key: string, value: string) => {
        try {
          await SecureStore.setItemAsync(key, value);
        } catch (error) {
          console.warn('SecureStore.setItemAsync failed, using fallback:', error);
          memoryStorage[key] = value;
        }
      },
      deleteItemAsync: async (key: string) => {
        try {
          await SecureStore.deleteItemAsync(key);
        } catch (error) {
          console.warn('SecureStore.deleteItemAsync failed, using fallback:', error);
          delete memoryStorage[key];
        }
        delete memoryStorage[key];
      },
    };
  } else {
    throw new Error('SecureStore not available on this platform');
  }
} catch (error) {
  console.warn('Expo SecureStore not available, using in-memory storage fallback:', error);
  
  storageImpl = {
    getItemAsync: async (key: string) => {
      return memoryStorage[key] || null;
    },
    setItemAsync: async (key: string, value: string) => {
      memoryStorage[key] = value;
    },
    deleteItemAsync: async (key: string) => {
      delete memoryStorage[key];
    },
  };
}

export const secureStorage = storageImpl;