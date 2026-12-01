import { Link, Tabs } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { Icone } from "@/components/icone";
import { Couleurs } from "@/constants/couleurs";

// Bouton ♡ de l'en-tête : ouvre l'écran des favoris sur la bonne catégorie.
function BoutonFavoris({ categorie }: { categorie: "personnages" | "livres" }) {
  return (
    <Link href={{ pathname: "/favoris", params: { categorie } }} asChild>
      <Pressable
        style={styles.boutonFavoris}
        hitSlop={8}
        accessibilityLabel="Voir mes favoris"
      >
        <Icone ios="heart" material="favorite" couleur={Couleurs.or} />
      </Pressable>
    </Link>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Couleurs.or,
        tabBarInactiveTintColor: Couleurs.texte,
        tabBarStyle: {
          backgroundColor: Couleurs.fond,
          borderTopColor: Couleurs.carte,
        },
        headerStyle: { backgroundColor: Couleurs.fond },
        headerTintColor: Couleurs.or,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: Couleurs.fond },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Personnages",
          tabBarIcon: ({ color, size }) => (
            <Icone ios="person.2.fill" material="group" couleur={color} taille={size} />
          ),
          headerRight: () => <BoutonFavoris categorie="personnages" />,
        }}
      />
      <Tabs.Screen
        name="maisons"
        options={{
          title: "Maisons",
          tabBarIcon: ({ color, size }) => (
            <Icone ios="shield.lefthalf.filled" material="shield" couleur={color} taille={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="bibliotheque"
        options={{
          title: "Bibliothèque",
          tabBarIcon: ({ color, size }) => (
            <Icone ios="books.vertical.fill" material="menu_book" couleur={color} taille={size} />
          ),
          headerRight: () => <BoutonFavoris categorie="livres" />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: "Profil",
          tabBarIcon: ({ color, size }) => (
            <Icone ios="person.crop.circle.fill" material="account_circle" couleur={color} taille={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  boutonFavoris: {
    marginRight: 16,
    padding: 4,
  },
});
