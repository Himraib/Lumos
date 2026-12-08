import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const API = "https://potterapi-fedeperin.vercel.app/fr/houses";

type Maison = {
  house: string;
  emoji: string;
  founder: string;
  colors: string[];
  animal: string;
  index: number;
};

const couleurs: Record<string, string> = {
  red: "#C94C4C",
  gold: "#D4AF37",
  yellow: "#D4AF37",
  black: "#777777",
  blue: "#4A78C2",
  green: "#4C9A68",
  silver: "#AEB8C4",
};

export default function Maisons() {
  const [maisons, setMaisons] = useState<Maison[]>([]);
  const [search, setSearch] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      try {
        const reponse = await fetch(API);

        if (!reponse.ok) {
          throw new Error("Erreur API");
        }

        const data: Maison[] = await reponse.json();
        setMaisons(data);
      } catch {
        setErreur("Impossible de charger les maisons.");
      } finally {
        setChargement(false);
      }
    }

    charger();
  }, []);

  const visibles = maisons.filter((maison) =>
    `${maison.house} ${maison.founder} ${maison.animal}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#D4AF37" />
        <Text style={styles.message}>Chargement des maisons...</Text>
      </View>
    );
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.message}>{erreur}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Maisons de Poudlard ✨</Text>

      <TextInput
        style={styles.recherche}
        placeholder="Rechercher une maison..."
        placeholderTextColor="#A0A0A0"
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={visibles}
        keyExtractor={(item) => String(item.index)}
        contentContainerStyle={styles.liste}
        renderItem={({ item }) => {
          const accent = couleurs[item.colors[0]?.toLowerCase()] ?? "#D4AF37";

          return (
            <View style={[styles.carte, { borderLeftColor: accent }]}>
              <View style={[styles.embleme, { backgroundColor: `${accent}26` }]}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>

              <View style={styles.infos}>
                <Text style={styles.nom}>{item.house}</Text>
                <Text style={styles.detail}>Fondateur : {item.founder}</Text>
                <Text style={styles.detail}>Animal : {item.animal}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.aucun}>Aucune maison trouvée</Text>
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
  titre: {
    fontSize: 26,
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
  liste: {
    paddingBottom: 20,
  },
  carte: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252D43",
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    marginBottom: 12,
  },
  embleme: {
    width: 64,
    height: 64,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 34,
  },
  infos: {
    flex: 1,
    marginLeft: 15,
  },
  nom: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#F5F0E6",
    marginBottom: 5,
  },
  detail: {
    fontSize: 14,
    color: "#D4AF37",
    marginTop: 3,
  },
  message: {
    color: "#F5F0E6",
    marginTop: 10,
  },
  aucun: {
    color: "white",
    textAlign: "center",
    marginTop: 30,
  },
});
