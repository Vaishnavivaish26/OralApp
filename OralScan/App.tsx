import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import DatabaseService from './src/services/DatabaseService';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const db = DatabaseService.getInstance();
      const user = await db.getUser();
      setIsLoggedIn(!!user);
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (values: any) => {
    try {
      const db = DatabaseService.getInstance();
      await db.saveUser(values);
      setIsLoggedIn(true);
    } catch (error) {
      console.error('Error during login:', error);
    }
  };

  const handleLogout = async () => {
    try {
      const db = DatabaseService.getInstance();
      await db.clearUser();
      setIsLoggedIn(false);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  if (isLoading) {
    return null; // You can add a loading screen here
  }

  return (
    <ThemeProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="dark" />
        <AppNavigator 
          isLoggedIn={isLoggedIn} 
          onLogin={handleLogin}
          onLogout={handleLogout}
        />
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}