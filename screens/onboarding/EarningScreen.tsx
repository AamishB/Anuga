import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Button, TextInput } from "react-native-paper";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AnugaTheme } from "../../config/theme";

// 🔹 Define the route params for the whole stack
type OnboardingStackParamList = {
  BusinessType: undefined;
  Earnings: { businessType: string };
  Finish: { businessType: string; monthlyEarnings: number };
};

// 🔹 Typings for route & navigation
type EarningsScreenRouteProp = RouteProp<OnboardingStackParamList, "Earnings">;
type EarningsScreenNavigationProp = NativeStackNavigationProp<
  OnboardingStackParamList,
  "Earnings"
>;

const EarningsScreen = () => {
  const navigation = useNavigation<EarningsScreenNavigationProp>();
  const route = useRoute<EarningsScreenRouteProp>();
  const [monthlyEarnings, setMonthlyEarnings] = useState("");

  const { businessType } = route.params;

  const handleFinish = () => {
    const earnings = parseInt(monthlyEarnings, 10);
    navigation.replace("Finish", { businessType, monthlyEarnings: earnings });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        What is your approximate monthly earning?
      </Text>
      <TextInput
        label="Monthly Earnings (in INR)"
        value={monthlyEarnings}
        onChangeText={(text) => setMonthlyEarnings(text)}
        keyboardType="numeric"
        style={styles.input}
      />
      <Button
        mode="contained"
        onPress={handleFinish}
        style={styles.button}
        disabled={!monthlyEarnings || isNaN(parseInt(monthlyEarnings, 10))}
      >
        Finish
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "white",
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    marginBottom: 20,
    backgroundColor: "#f0f0f0",
  },
  button: {
    marginTop: 30,
  },
});

export default EarningsScreen;
