
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useFavoris } from "../../context/FavorisContext";

// Adresse de l'API Harry Potter
const API = "https://potterapi-fedeperin.vercel.app/fr/characters";

// Type des personnages
type Personnage = {
  fullName: string;
  nickname: string;
  hogwartsHouse: string;
  image: string;
  birthdate: string;
  interpretedBy: string;
};

export default function Index() {
  const router = useRouter();

  // Gestion des favoris
  const { favoris, pret, toggleFavori } = useFavoris();
  const [favorisOnly, setFavorisOnly] = useState(false);

  // Gestion des personnages
  const [personnages, setPersonnages] = useState<Personnage[]>([]);
  const [search, setSearch] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Charger les personnages depuis PotterAPI
  useEffect(() => {
    async function charger() {
      try {
        const reponse = await fetch(API);

        if (!reponse.ok) {
          throw new Error("Erreur API");
        }

        const data = await reponse.json();
        setPersonnages(data);
      } catch (error) {
        setErreur("Impossible de charger les personnages.");
      } finally {
        setChargement(false);
      }
    }

    charger();
  }, []);

  // Recherche et filtre des favoris
  const visibles = personnages
    .map((personnage, index) => ({
      ...personnage,
      id: index,
    }))
    .filter(
      (personnage) =>
        personnage.fullName
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (!favorisOnly || favoris.includes(personnage.id))
    );

  // Affichage pendant le chargement
  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#D4AF37" />
        <Text style={styles.message}>
          Chargement des personnages...
        </Text>
      </View>
    );
  }

  // Gestion des erreurs
  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.message}>{erreur}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Titre */}
      <Text style={styles.titre}>Lumos ✨</Text>

      {/* Barre de recherche */}
      <TextInput
        style={styles.recherche}
        placeholder="Rechercher un personnage..."
        placeholderTextColor="#A0A0A0"
        value={search}
        onChangeText={setSearch}
      />

      {/* Bouton pour afficher les favoris */}
      <View style={styles.ligneFavoris}>
        <Pressable
          style={[
            styles.boutonFavoris,
            favorisOnly && styles.boutonFavorisActif,
          ]}
          disabled={!pret}
          onPress={() => setFavorisOnly(!favorisOnly)}
        >
          <Text style={styles.coeurFavoris}>
            {favorisOnly ? "♥" : "♡"}
          </Text>

          <Text style={styles.texteFavoris}>
            {favorisOnly ? "Tout afficher" : "Mes favoris"}
          </Text>

          {!favorisOnly && (
            <View style={styles.compteurFavoris}>
              <Text style={styles.nombreFavoris}>
                {favoris.length}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Liste des personnages */}
      <FlatList
        data={visibles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 20 }}
        extraData={favoris}
        renderItem={({ item }) => {
          const estFavori = favoris.includes(item.id);

          return (
            <Pressable
              style={styles.carte}
              onPress={() =>
                router.push(`/personnage/${item.id}`)
              }
            >
              {/* Image du personnage */}
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.image}
                />
              ) : (
                <View style={styles.imageVide}>
                  <Text style={{ fontSize: 30 }}>🧙</Text>
                </View>
              )}

              {/* Informations */}
              <View style={styles.infos}>
                <Text style={styles.nom}>
                  {item.fullName}
                </Text>

                <Text style={styles.maison}>
                  {item.hogwartsHouse || "Maison inconnue"}
                </Text>
              </View>

              {/* Bouton cœur cliquable */}
              <Pressable
                style={styles.boutonCoeur}
                disabled={!pret}
                accessibilityRole="button"
                accessibilityLabel={
                  estFavori
                    ? `Retirer ${item.fullName} des favoris`
                    : `Ajouter ${item.fullName} aux favoris`
                }
                onPress={(event) => {
                  event.stopPropagation();
                  toggleFavori(item.id);
                }}
              >
                <Text style={styles.coeurCarte}>
                  {estFavori ? "♥" : "♡"}
                </Text>
              </Pressable>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.aucun}>
            {favorisOnly
              ? "Aucun personnage favori trouvé"
              : "Aucun personnage trouvé"}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#151B2E",
    padding: 16,
  },

  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#151B2E",
  },

  message: {
    color: "#F5F0E6",
    marginTop: 12,
  },

  titre: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#D4AF37",
    textAlign: "center",
    marginBottom: 20,
  },

  recherche: {
    backgroundColor: "#252D43",
    borderRadius: 12,
    padding: 14,
    color: "white",
    marginBottom: 20,
  },

  carte: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252D43",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },

  image: {
    width: 80,
    height: 100,
    borderRadius: 10,
  },

  imageVide: {
    width: 80,
    height: 100,
    backgroundColor: "#39425A",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  infos: {
    flex: 1,
    marginLeft: 15,
  },

  nom: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#F5F0E6",
  },

  maison: {
    fontSize: 14,
    color: "#D4AF37",
    marginTop: 6,
  },

  aucun: {
    color: "#F5F0E6",
    textAlign: "center",
    marginTop: 30,
  },

  // Bouton Mes favoris
  ligneFavoris: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 20,
  },

  boutonFavoris: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252D43",
    borderWidth: 1,
    borderColor: "#D4AF37",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 30,
    gap: 8,
  },

  boutonFavorisActif: {
    backgroundColor: "#740E25",
  },

  coeurFavoris: {
    fontSize: 24,
    color: "#D4AF37",
  },

  texteFavoris: {
    color: "#F5F0E6",
    fontSize: 15,
    fontWeight: "bold",
  },

  compteurFavoris: {
    backgroundColor: "#D4AF37",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
  },

  nombreFavoris: {
    color: "#151B2E",
    fontSize: 13,
    fontWeight: "bold",
  },

  // Bouton cœur sur chaque carte
  boutonCoeur: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#151B2E",
    borderWidth: 1,
    borderColor: "#D4AF37",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  coeurCarte: {
    fontSize: 28,
    color: "#D4AF37",
  },
});
