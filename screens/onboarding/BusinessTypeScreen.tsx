import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Button, RadioButton } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { AnugaTheme } from "../../config/theme";

import { NativeStackNavigationProp } from "@react-navigation/native-stack";

type BusinessType = "Traditional" | "GI Tag" | "Other";

type RootStackParamList = {
  BusinessType: undefined;
  Earnings: { businessType: BusinessType };
};

type BusinessTypeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "BusinessType"
>;

const BusinessTypeScreen = () => {
  const navigation = useNavigation<BusinessTypeScreenNavigationProp>();
  const [businessType, setBusinessType] = useState<BusinessType>("Traditional");

  const handleNext = () => {
    navigation.replace("Earnings", { businessType });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What kind of business are you running?</Text>
      <RadioButton.Group
        onValueChange={(value) => setBusinessType(value as BusinessType)}
        value={businessType}
      >
        <View style={styles.radioItem}>
          <Text>Traditional/Handicraft</Text>
          <RadioButton value="Traditional" />
        </View>
        <View style={styles.radioItem}>
          <Text>GI Tag Product</Text>
          <RadioButton value="GI Tag" />
        </View>
        <View style={styles.radioItem}>
          <Text>Other</Text>
          <RadioButton value="Other" />
        </View>
      </RadioButton.Group>
      <Button mode="contained" onPress={handleNext} style={styles.button}>
        Next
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
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  button: {
    marginTop: 30,
  },
});

export default BusinessTypeScreen;
