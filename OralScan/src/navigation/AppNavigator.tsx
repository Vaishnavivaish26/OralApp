import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { UploadImageScreen } from '../screens/UploadImageScreen';
import { PatientsScreen } from '../screens/PatientsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ReportViewScreen } from '../screens/ReportViewScreen';
import { TestimonialsScreen } from '../screens/TestimonialsScreen';
import { AwarenessScreen } from '../screens/AwarenessScreen';
import { CustomDrawerContent } from './CustomDrawerContent';
import { Text } from 'react-native';

const Drawer = createDrawerNavigator();

interface AppNavigatorProps {
  isLoggedIn: boolean;
  onLogin: (values: any) => void;
  onLogout: () => void;
}

export const AppNavigator: React.FC<AppNavigatorProps> = ({ isLoggedIn, onLogin, onLogout }) => {
  if (!isLoggedIn) {
    return <LoginScreen onLogin={onLogin} />;
  }

  return (
    <NavigationContainer>
      <Drawer.Navigator
        drawerContent={(props) => <CustomDrawerContent {...props} onLogout={onLogout} />}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#FFFFFF',
          },
          headerTintColor: '#1E293B',
          drawerStyle: {
            backgroundColor: '#FFFFFF',
          },
          drawerActiveTintColor: '#007B83',
          drawerInactiveTintColor: '#475569',
          headerRight: () => (
            <Text style={{ marginRight: 15, fontSize: 16, color: '#007B83' }}>👨‍⚕️</Text>
          ),
        }}
      >
        <Drawer.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            title: 'Dashboard',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>📊</Text>
            ),
          }}
        />
        <Drawer.Screen
          name="UploadImage"
          component={UploadImageScreen}
          options={{
            title: 'Upload Image',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>📷</Text>
            ),
          }}
        />
        <Drawer.Screen
          name="Patients"
          component={PatientsScreen}
          options={{
            title: 'Patients',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>👥</Text>
            ),
          }}
        />
        <Drawer.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: 'Settings',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>⚙️</Text>
            ),
          }}
        />
        <Drawer.Screen
          name="ReportView"
          component={ReportViewScreen}
          options={{
            title: 'Report View',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>📊</Text>
            ),
          }}
        />
        <Drawer.Screen
          name="Testimonials"
          component={TestimonialsScreen}
          options={{
            title: 'Patient Testimonials',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>💬</Text>
            ),
          }}
        />
        <Drawer.Screen
          name="Awareness"
          component={AwarenessScreen}
          options={{
            title: 'Awareness & Education',
            drawerIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>🎓</Text>
            ),
          }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}; 