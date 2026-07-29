import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import AuthNavigator from './src/navigation/AuthNavigator';
import SplashScreenCustom from './src/screens/CustomSplashScreen';

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const [showCustomSplash, setShowCustomSplash] = useState(true);

  useEffect(() => {
    async function prepare() {
      try {
        // Wait for auth to load
        if (!isLoading) {
          // Show custom splash for at least 2.5 seconds
          await new Promise(resolve => setTimeout(resolve, 2500));
          setShowCustomSplash(false);
        }
      } catch (error) {
        console.error('Error during splash:', error);
        setShowCustomSplash(false);
      }
    }

    prepare();
  }, [isLoading]);

  if (isLoading || showCustomSplash) {
    return <SplashScreenCustom />;
  }

  return isAuthenticated ? <AppNavigator /> : <AuthNavigator />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}