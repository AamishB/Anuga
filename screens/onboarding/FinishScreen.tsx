import React, { useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Button } from "react-native-paper";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { doc, setDoc } from "firebase/firestore";
import { firestore } from "../../config/firebase"; // Your Firebase Firestore instance
import { useFirebase } from "../../contexts/FirebaseContext"; // Your custom auth context
import { AnugaTheme } from "../../config/theme";

// 🔹 Define your navigation stack param list
type OnboardingStackParamList = {
  BusinessType: undefined;
  Earnings: { businessType: string };
  Finish: { businessType: string; monthlyEarnings: number };
  Main: undefined; // ✅ Add Main since you reset to it
};

// 🔹 Typings for route & navigation
type FinishScreenRouteProp = RouteProp<OnboardingStackParamList, "Finish">;
type FinishScreenNavigationProp = NativeStackNavigationProp<
  OnboardingStackParamList,
  "Finish"
>;

const FinishScreen = () => {
  const navigation = useNavigation<FinishScreenNavigationProp>();
  const route = useRoute<FinishScreenRouteProp>();
  const { user, updateUserProfile } = useFirebase();
  const [loading, setLoading] = useState(false);

  const { businessType, monthlyEarnings } = route.params;

  const handleFinishOnboarding = async () => {
    if (!user) {
      console.error("User is not logged in.");
      return;
    }

    setLoading(true);
    const userRef = doc(firestore, "users", user.uid);

    try {
      await setDoc(
        userRef,
        {
          businessType,
          monthlyEarnings,
          onboardingComplete: true,
          updatedAt: new Date(),
        },
        { merge: true }
      );

      updateUserProfile({
        businessType,
        monthlyEarnings,
        onboardingComplete: true,
      });

      console.log("Onboarding data saved successfully!");

      // ✅ Now TypeScript knows Main exists in stack
      navigation.reset({
        index: 0,
        routes: [{ name: "Main" }],
      });
    } catch (error) {
      console.error("Error during onboarding data save: ", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your details have been saved!</Text>
      <Text style={styles.summaryText}>Business Type: {businessType}</Text>
      <Text style={styles.summaryText}>
        Monthly Earnings: ₹{monthlyEarnings}
      </Text>
      <Button
        mode="contained"
        onPress={handleFinishOnboarding}
        style={styles.button}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="white" /> : "Go to Homepage"}
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  summaryText: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: "center",
  },
  button: {
    marginTop: 30,
  },
});

export default FinishScreen;
