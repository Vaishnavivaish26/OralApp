import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';

interface CustomDrawerContentProps {
  onLogout: () => void;
  state: any;
  navigation: any;
  descriptors: any;
}

export const CustomDrawerContent = (props: CustomDrawerContentProps) => {
  const { onLogout, state, navigation, descriptors } = props;

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: () => {
            onLogout();
          }
        },
      ]
    );
  };


  const handleAbout = () => {
    Alert.alert(
      'About OralScan',
      'OralScan v1.0.0\n\nAI-Powered Oral Cancer Screening\n\nOur Mission:\nTo provide early detection of oral cancer through advanced AI technology, making healthcare more accessible and saving lives through timely intervention.\n\nFeatures:\n• AI-powered image analysis\n• Patient record management\n• Risk assessment\n• Professional reporting\n\n© 2026 OralScan Technologies\nAll rights reserved.',
      [
        { text: 'Privacy Policy', onPress: () => Alert.alert('Privacy Policy', 'Privacy policy details...') },
        { text: 'Terms of Service', onPress: () => Alert.alert('Terms of Service', 'Terms of service details...') },
        { text: 'Close' }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.logo}>🦷</Text>
            <Text style={styles.title}>OralScan</Text>
            <Text style={styles.subtitle}>AI-Powered Screening</Text>
          </View>
        </View>

        {/* User Info */}
        <View style={styles.userSection}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>👨‍⚕️</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>Dr. Admin</Text>
            <Text style={styles.userRole}>Administrator</Text>
          </View>
        </View>

        {/* Navigation Items */}
        <View style={styles.drawerItems}>
          <DrawerItemList state={state} navigation={navigation} descriptors={descriptors} />
        </View>

        {/* Additional Actions */}
        <View style={styles.additionalActions}>
          <DrawerItem
            label="About"
            icon={() => <Text style={styles.drawerIcon}>ℹ️</Text>}
            onPress={handleAbout}
            labelStyle={styles.drawerLabel}
          />
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>🚪 Logout</Text>
          </TouchableOpacity>
        </View>
      </DrawerContentScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
    marginBottom: 20,
    backgroundColor: '#2563EB',
  },
  headerContent: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 50,
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginHorizontal: 20,
    borderRadius: 16,
    marginBottom: 20,
    backgroundColor: '#F8FAFC',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  userAvatarText: {
    fontSize: 24,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    color: '#1E293B',
  },
  userRole: {
    fontSize: 14,
    color: '#475569',
  },
  drawerItems: {
    marginBottom: 20,
  },
  drawerIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  drawerLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  additionalActions: {
    marginBottom: 20,
  },
  logoutSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logoutButton: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#DC2626',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
}); 