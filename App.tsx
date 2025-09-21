import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { PaperProvider, ActivityIndicator } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { FirebaseProvider, useFirebase } from "./contexts/FirebaseContext";
import { AnugaTheme, AnugaColors } from "./config/theme";
import AuthScreen from "./screens/AuthScreen";
import HomeScreen from "./screens/HomeScreen";
import VoiceAssistantScreen from "./screens/VoiceAssistantScreen";
import BusinessGuruScreen from "./screens/BusinessGuruScreen";
import DigitalDukaanScreen from "./screens/DigitalDukaanScreen";
import SettingsScreen from "./screens/SettingsScreen";
import AuthStack from "./screens/navigation/AuthStack"; //new

const Tab = createBottomTabNavigator();

// App Navigator Component that handles authentication state
const AppNavigator: React.FC = () => {
  const { user, userProfile, loading } = useFirebase(); //new -> added userProfile

  // Show loading spinner while checking authentication state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AnugaTheme.colors.primary} />
      </View>
    );
  }

  // Show authentication screen if user is not signed in
  if (!user || !userProfile?.onboardingComplete) {
    //new
    return (
      <NavigationContainer>
        <AuthStack />
      </NavigationContainer>
    );
  }

  // Show main app navigation if user is authenticated
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;
            let iconSize = size;

            if (route.name === "Home") {
              iconName = "home";
            } else if (route.name === "Assistant") {
              iconName = "mic";
              iconSize = focused ? 32 : 28; // Larger size for assistant
            } else if (route.name === "BusinessGuru") {
              iconName = "briefcase";
            } else if (route.name === "DigitalDukaan") {
              iconName = "storefront";
            } else if (route.name === "Settings") {
              iconName = "settings";
            } else {
              iconName = "home";
            }

            // Special styling for Assistant tab
            if (route.name === "Assistant") {
              return (
                <View
                  style={{
                    backgroundColor: focused
                      ? AnugaColors.saffron
                      : AnugaColors.linen,
                    borderRadius: 25,
                    width: 50,
                    height: 50,
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: -10, // Raise it above other tabs
                    shadowColor: AnugaColors.saffron,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: focused ? 0.3 : 0.1,
                    shadowRadius: 8,
                    elevation: focused ? 8 : 4,
                    borderWidth: focused ? 0 : 2,
                    borderColor: AnugaColors.saffron,
                  }}
                >
                  <Ionicons
                    name={iconName}
                    size={iconSize}
                    color={
                      focused ? AnugaColors.whiteText : AnugaColors.saffron
                    }
                  />
                </View>
              );
            }

            return <Ionicons name={iconName} size={iconSize} color={color} />;
          },
          tabBarActiveTintColor: AnugaColors.saffron,
          tabBarInactiveTintColor: AnugaColors.mutedText,
          tabBarStyle: {
            backgroundColor: AnugaTheme.colors.surface,
            borderTopWidth: 1,
            borderTopColor: AnugaTheme.colors.outlineVariant,
            paddingTop: 8,
            paddingBottom: 8,
            height: 70, // Increased height for better assistant tab visibility
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "500",
            marginBottom: 4,
          },
          headerShown: false, // Remove all screen headers
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="BusinessGuru" component={BusinessGuruScreen} />
        <Tab.Screen name="Assistant" component={VoiceAssistantScreen} />
        <Tab.Screen name="DigitalDukaan" component={DigitalDukaanScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={AnugaTheme}>
        <FirebaseProvider>
          <LinearGradient
            colors={[AnugaTheme.colors.background, AnugaTheme.colors.surface]}
            style={StyleSheet.absoluteFillObject}
          />
          <AppNavigator />
          <StatusBar
            style="dark"
            backgroundColor={AnugaTheme.colors.surface}
            hidden={true}
          />
        </FirebaseProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: AnugaTheme.colors.background,
  },
});
