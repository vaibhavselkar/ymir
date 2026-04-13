// Google sign-in landing
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useGoogleAuth } from '../auth/useGoogleAuth';
import { useAppStore } from '../store/useAppStore';

const LoginScreen: React.FC = () => {
  const { signIn, isLoading } = useGoogleAuth();
  const setUser = useAppStore((state) => state.setUser);
  const setGuest = useAppStore((state) => state.setGuest);

  const handleSignIn = async () => {
    try {
      await signIn();
      // The useGoogleAuth hook already handles setting the user in the store
    } catch (error) {
      console.error('Sign in failed:', error);
      Alert.alert('Sign In Error', 'Failed to sign in. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>AI</Text>
        </View>
        
        <Text style={styles.title}>Welcome to Ymir</Text>
        <Text style={styles.subtitle}>
          Your AI-powered productivity assistant
        </Text>
        
        <Text style={styles.description}>
          Sign in with Google to get started. Ymir will help you manage your calendar, 
          spreadsheets, and documents using just your voice.
        </Text>

        <TouchableOpacity
          style={[styles.signInButton, isLoading && styles.signInButtonDisabled]}
          onPress={handleSignIn}
          disabled={isLoading}
          accessibilityLabel="Sign in with Google"
          accessibilityRole="button"
        >
          <Text style={styles.signInButtonText}>
            {isLoading ? 'Signing in...' : 'Sign in with Google'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={setGuest}
          accessibilityLabel="Continue as Guest"
          accessibilityRole="button"
        >
          <Text style={styles.guestButtonText}>Continue as Guest</Text>
        </TouchableOpacity>

        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Features:</Text>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>📅</Text>
            <Text style={styles.featureText}>Calendar Management</Text>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>📊</Text>
            <Text style={styles.featureText}>Spreadsheet Updates</Text>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>📄</Text>
            <Text style={styles.featureText}>Document Creation</Text>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>🎤</Text>
            <Text style={styles.featureText}>Voice Commands</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6F4FE',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 30,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  description: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  signInButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  signInButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  signInButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  featuresContainer: {
    marginTop: 40,
    alignItems: 'flex-start',
    width: '100%',
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
    width: '100%',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
  guestButton: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 40,
  },
  guestButtonText: {
    fontSize: 14,
    color: '#6B7280',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
});

export default LoginScreen;