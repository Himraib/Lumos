// Écran des favoris, ouvert par le bouton ♡ des écrans Personnages et Bibliothèque.
// Exemple : router.push({ pathname: "/favoris", params: { categorie: "livres" } })

import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getElements, LIBELLES, type Element } from "@/api/elements";
import { CarteElement } from "@/components/carte-element";
import { Icone } from "@/components/icone";
import { Couleurs } from "@/constants/couleurs";
import { useFavoris } from "@/context/FavorisContext";
import { useDonneesUtilisateur } from "@/storage/donnees-utilisateur";

type Filtre = "personnages" | "livres" | "sorts";
const FILTRES: Filtre[] = ["personnages", "livres", "sorts"];

type Catalogue = Record<Filtre, Element[]>;

export default function Favoris() {
  const router = useRouter();
  const params = useLocalSearchParams<{ categorie?: Filtre }>();
  const { donnees, basculerFavori } = useDonneesUtilisateur();
  // Les personnages favoris sont gérés par le FavorisContext d'Irame
  // (bouton cœur de l'écran Personnages et de la fiche personnage).
  const favorisPersonnages = useFavoris();

  // Liste des index favoris pour une catégorie.
  function listeFavoris(f: Filtre) {
    return f === "personnages" ? favorisPersonnages.favoris : donnees.favoris[f];
  }

  // Retire un élément des favoris.
  function retirerFavori(f: Filtre, index: number) {
    if (f === "personnages") {
      favorisPersonnages.toggleFavori(index);
    } else {
      basculerFavori(f, index);
    }
  }

  const [filtre, setFiltre] = useState<Filtre>(params.categorie ?? "personnages");
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [erreur, setErreur] = useState("");

  // Chargement des personnages, livres et sorts depuis PotterAPI.
  useEffect(() => {
    Promise.all([getElements("personnages"), getElements("livres"), getElements("sorts")])
      .then(([personnages, livres, sorts]) => setCatalogue({ personnages, livres, sorts }))
      .catch(() => setErreur("Impossible de charger les données de PotterAPI."));
  }, []);

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>{erreur}</Text>
      </View>
    );
  }

  if (!catalogue) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={Couleurs.or} />
      </View>
    );
  }

  // On garde seulement les éléments mis en favori.
  const favoris = catalogue[filtre].filter((element) =>
    listeFavoris(filtre).includes(element.index)
  );

  return (
    <View style={styles.container}>
      <View style={styles.filtres}>
        {FILTRES.map((f) => (
          <Pressable
            key={f}
            style={[styles.filtre, f === filtre && styles.filtreActif]}
            onPress={() => setFiltre(f)}
          >
            <Text style={[styles.filtreTexte, f === filtre && styles.filtreTexteActif]}>
              {LIBELLES[f].pluriel} ({listeFavoris(f).length})
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={favoris}
        keyExtractor={(element) => String(element.index)}
        contentContainerStyle={styles.liste}
        ListEmptyComponent={
          <Text style={styles.texte}>
            Aucun favori pour l&apos;instant.{"\n"}Ajoute-en avec le bouton ♡.
          </Text>
        }
        renderItem={({ item }) => (
          <CarteElement
            element={item}
            // Seuls les personnages ont une fiche détaillée.
            onPress={
              filtre === "personnages"
                ? () => router.push(`/personnage/${item.index}`)
                : undefined
            }
            droite={
              <Pressable
                style={styles.coeur}
                onPress={() => retirerFavori(filtre, item.index)}
                accessibilityLabel={`Retirer ${item.titre} des favoris`}
              >
                <Icone ios="heart.fill" material="favorite" couleur={Couleurs.favori} />
              </Pressable>
            }
          />
        )}
      />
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
    backgroundColor: Couleurs.fond,
  },
  texte: {
    color: Couleurs.texte,
    textAlign: "center",
    marginTop: 20,
    lineHeight: 22,
  },
  filtres: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  filtre: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Couleurs.or,
    alignItems: "center",
  },
  filtreActif: {
    backgroundColor: Couleurs.or,
  },
  filtreTexte: {
    color: Couleurs.or,
    fontWeight: "bold",
    fontSize: 13,
  },
  filtreTexteActif: {
    color: Couleurs.fond,
  },
  liste: {
    padding: 16,
    paddingBottom: 32,
  },
  coeur: {
    marginLeft: 8,
    padding: 8,
  },
});
