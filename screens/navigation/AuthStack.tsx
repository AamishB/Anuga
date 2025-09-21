import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuthScreen from "../AuthScreen";
import BusinessTypeScreen from "../onboarding/BusinessTypeScreen";
import EarningScreen from "../onboarding/EarningScreen";
import FinishScreen from "../onboarding/FinishScreen";
import { AnugaTheme } from "../../config/theme";

const Stack = createNativeStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="BusinessType" component={BusinessTypeScreen} />
      <Stack.Screen name="Earnings" component={EarningScreen} />
      <Stack.Screen name="Finish" component={FinishScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;
