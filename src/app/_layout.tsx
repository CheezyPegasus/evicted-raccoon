import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as ScreenOrientation from "expo-screen-orientation";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { Platform, View, Text } from "react-native";
import { ProgressProvider } from "@/game/ProgressContext";
SplashScreen.preventAutoHideAsync().catch(() => {});
export default function Layout() {
  const [fontsLoaded, fontError] = useFonts([
    {fontFamily:"Berkshire Swash",fontDefinitions:[
      {path:require("../../assets/fonts/BerkshireSwash_400Regular.ttf"),weight:400},
    ]},
    {fontFamily:"Alegreya",fontDefinitions:[
      {path:require("../../assets/fonts/Alegreya_400Regular.ttf"),weight:400},
      {path:require("../../assets/fonts/Alegreya_500Medium.ttf"),weight:500},
      {path:require("../../assets/fonts/Alegreya_700Bold.ttf"),weight:700},
      {path:require("../../assets/fonts/Alegreya_400Regular_Italic.ttf"),weight:400,style:"italic"},
    ]},
  ]);
  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);
  useEffect(() => {
    if (Platform.OS !== "web")
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE,
      ).catch(() => {});
  }, []);
  if (fontError) return <View style={{flex:1,backgroundColor:"#292f2c",justifyContent:"center",padding:32}}>
    <Text style={{color:"#f3eddf",fontSize:18}}>The bundled fonts could not load. Restart Expo with --clear.</Text>
  </View>;
  if (!fontsLoaded) return null;
  return (
    <ProgressProvider>
      <StatusBar hidden />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: "#292f2c" },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="game" options={{gestureEnabled:false,fullScreenGestureEnabled:false}} />
      </Stack>
    </ProgressProvider>
  );
}
