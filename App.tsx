import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { FirebaseProvider } from './contexts/FirebaseContext';
import HomeScreen from './screens/HomeScreen';
import VoiceAssistantScreen from './screens/VoiceAssistantScreen';
import BusinessGuruScreen from './screens/BusinessGuruScreen';
import DigitalDukaanScreen from './screens/DigitalDukaanScreen';

const Tab = createBottomTabNavigator();

// Custom theme (optional - you can customize colors here)
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6200EE',
    primaryContainer: '#E8DEF8',
    secondary: '#03DAC6',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <FirebaseProvider>
          <NavigationContainer>
            <Tab.Navigator
              screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                  let iconName: keyof typeof Ionicons.glyphMap;

                  if (route.name === 'Home') {
                    iconName = 'home';
                  } else if (route.name === 'Assistant') {
                    iconName = 'mic';
                  } else if (route.name === 'BusinessGuru') {
                    iconName = 'briefcase';
                  } else if (route.name === 'DigitalDukaan') {
                    iconName = 'storefront';
                  } else {
                    iconName = 'home';
                  }

                  return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: 'gray',
                headerStyle: {
                  backgroundColor: theme.colors.primaryContainer,
                },
                headerTintColor: theme.colors.onPrimaryContainer,
              })}
            >
              <Tab.Screen 
                name="Home" 
                component={HomeScreen}
                options={{ title: 'Home' }}
              />
              <Tab.Screen 
                name="Assistant" 
                component={VoiceAssistantScreen}
                options={{ title: 'Voice Assistant' }}
              />
              <Tab.Screen 
                name="BusinessGuru" 
                component={BusinessGuruScreen}
                options={{ title: 'Business Guru' }}
              />
              <Tab.Screen 
                name="DigitalDukaan" 
                component={DigitalDukaanScreen}
                options={{ title: 'Digital Dukaan' }}
              />
            </Tab.Navigator>
          </NavigationContainer>
          <StatusBar style="auto" />
        </FirebaseProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
