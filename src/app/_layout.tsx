
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Couleurs } from "@/constants/couleurs";
import { DonneesUtilisateurProvider } from "@/storage/donnees-utilisateur";
import { FavorisProvider } from "../context/FavorisContext";

// Conserver les onglets lors de l'ouverture d'une page
export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  return (
    <DonneesUtilisateurProvider>
      <FavorisProvider>
        <StatusBar style="light" />

        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: Couleurs.fond,
            },
            headerTintColor: Couleurs.or,
            headerShadowVisible: false,
            contentStyle: {
              backgroundColor: Couleurs.fond,
            },
          }}
        >
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="personnage/[id]"
            options={{ title: "Personnage" }}
          />

          <Stack.Screen
            name="favoris"
            options={{ title: "Mes favoris" }}
          />

          <Stack.Screen
            name="choisir/[categorie]"
            options={{
              title: "Choisir",
              presentation: "modal",
            }}
          />
        </Stack>
      </FavorisProvider>
    </DonneesUtilisateurProvider>
  );
}
