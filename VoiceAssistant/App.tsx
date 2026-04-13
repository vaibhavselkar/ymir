import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppStore } from './src/store/useAppStore';
import LoginScreen from './src/screens/LoginScreen';
import VoiceScreen from './src/screens/VoiceScreen';

export type RootStackParamList = {
  Login: undefined;
  Voice: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const isGuest = useAppStore((state) => state.isGuest);
  const accessToken = useAppStore((state) => state.accessToken);

  // Check if user is authenticated on app start
  React.useEffect(() => {
    // The Zustand store will handle persistence of user and accessToken
    // If they exist, the user is considered authenticated
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {(isAuthenticated && accessToken) || isGuest ? (
          <Stack.Screen name="Voice" component={VoiceScreen} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
