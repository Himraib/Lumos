import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Couleurs } from "@/constants/couleurs";
import { DonneesUtilisateurProvider } from "@/storage/donnees-utilisateur";

// Si on ouvre directement une page (lien, rechargement sur le web),
// les onglets restent en dessous : la flèche retour s'affiche toujours.
export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  return (
    <DonneesUtilisateurProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Couleurs.fond },
          headerTintColor: Couleurs.or,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Couleurs.fond },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="personnage/[id]" options={{ title: "Personnage" }} />
        <Stack.Screen name="favoris" options={{ title: "Mes favoris" }} />
        <Stack.Screen
          name="choisir/[categorie]"
          options={{ title: "Choisir", presentation: "modal" }}
        />
      </Stack>
    </DonneesUtilisateurProvider>
  );
}
