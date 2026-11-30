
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

import { useRouter } from "expo-router";

// Adresse de notre API Harry Potter
const API = "https://potterapi-fedeperin.vercel.app/fr/characters";

// Type des données reçues depuis l'API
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

  // Rechercher un personnage
  const visibles = personnages
    .map((personnage, index) => ({
      ...personnage,
      id: index,
    }))
    .filter((personnage) =>
      personnage.fullName
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#D4AF37" />
        <Text>Chargement des personnages...</Text>
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text>{erreur}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Lumos ✨</Text>

      <TextInput
        style={styles.recherche}
        placeholder="Rechercher un personnage..."
        placeholderTextColor="#A0A0A0"
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={visibles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <Pressable
            style={styles.carte}
            onPress={() =>
              router.push(`/personnage/${item.id}`)
            }
          >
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

            <View style={styles.infos}>
              <Text style={styles.nom}>
                {item.fullName}
              </Text>

              <Text style={styles.maison}>
                {item.hogwartsHouse || "Maison inconnue"}
              </Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.aucun}>
            Aucun personnage trouvé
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
    color: "white",
    textAlign: "center",
    marginTop: 30,
  },
});
