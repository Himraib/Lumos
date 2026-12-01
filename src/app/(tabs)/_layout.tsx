
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#D4AF37",
        tabBarInactiveTintColor: "#FFFFFF",
        tabBarStyle: {
          backgroundColor: "#151B2E",
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Personnages" }} />
      <Tabs.Screen name="maisons" options={{ title: "Maisons" }} />
      <Tabs.Screen name="bibliotheque" options={{ title: "Bibliothèque" }} />
      <Tabs.Screen name="profil" options={{ title: "Profil" }} />
    </Tabs>
  );
}
