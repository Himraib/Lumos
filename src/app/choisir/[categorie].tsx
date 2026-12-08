// Écran de choix d'un préféré (personnage, livre ou sort) pour le Profil.
// La maison n'est pas proposée : elle est tirée au sort par le Choixpeau.

import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { getElements, LIBELLES, type Element } from "@/api/elements";
import { CarteElement } from "@/components/carte-element";
import { Couleurs } from "@/constants/couleurs";
import {
  useDonneesUtilisateur,
  type CategoriePreferee,
} from "@/storage/donnees-utilisateur";

const CATEGORIES_AUTORISEES = ["personnages", "livres", "sorts"];

export default function ChoisirPrefere() {
  const router = useRouter();
  const { categorie } = useLocalSearchParams<{ categorie: CategoriePreferee }>();
  const { donnees, choisirPrefere } = useDonneesUtilisateur();

  const [elements, setElements] = useState<Element[]>([]);
  const [recherche, setRecherche] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const valide = CATEGORIES_AUTORISEES.includes(categorie);

  useEffect(() => {
    if (!valide) return;
    getElements(categorie)
      .then(setElements)
      .catch(() => setErreur("Impossible de charger les données de PotterAPI."))
      .finally(() => setChargement(false));
  }, [categorie, valide]);

  if (!valide) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>Catégorie inconnue.</Text>
      </View>
    );
  }

  function choisir(index: number | null) {
    choisirPrefere(categorie, index);
    router.back();
  }

  const actuel = donnees.preferes[categorie];
  const resultats = elements.filter((element) =>
    element.titre.toLowerCase().includes(recherche.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: LIBELLES[categorie].prefere }} />

      {chargement ? (
        <View style={styles.centre}>
          <ActivityIndicator size="large" color={Couleurs.or} />
        </View>
      ) : erreur ? (
        <View style={styles.centre}>
          <Text style={styles.texte}>{erreur}</Text>
        </View>
      ) : (
        <FlatList
          data={resultats}
          keyExtractor={(element) => String(element.index)}
          contentContainerStyle={styles.liste}
          ListHeaderComponent={
            <>
              <TextInput
                style={styles.recherche}
                placeholder="Rechercher..."
                placeholderTextColor={Couleurs.texteDiscret}
                value={recherche}
                onChangeText={setRecherche}
              />
              {actuel !== null && (
                <Pressable style={styles.retirer} onPress={() => choisir(null)}>
                  <Text style={styles.retirerTexte}>Retirer le préféré</Text>
                </Pressable>
              )}
            </>
          }
          ListEmptyComponent={<Text style={styles.texte}>Aucun résultat</Text>}
          renderItem={({ item }) => (
            <CarteElement
              element={item}
              selectionne={item.index === actuel}
              onPress={() => choisir(item.index)}
              droite={item.index === actuel && <Text style={styles.coche}>✓</Text>}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Couleurs.fond,
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  texte: {
    color: Couleurs.texte,
    textAlign: "center",
    marginTop: 20,
  },
  liste: {
    padding: 16,
    paddingBottom: 32,
  },
  recherche: {
    backgroundColor: Couleurs.carte,
    borderRadius: 12,
    padding: 14,
    color: "white",
    marginBottom: 12,
  },
  retirer: {
    borderWidth: 1,
    borderColor: Couleurs.or,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  retirerTexte: {
    color: Couleurs.or,
    fontWeight: "bold",
  },
  coche: {
    color: Couleurs.or,
    fontSize: 22,
    fontWeight: "bold",
    marginLeft: 8,
  },
});
