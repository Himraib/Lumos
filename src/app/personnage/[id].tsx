
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useFavoris } from "../../context/FavorisContext";

type Personnage = {
  fullName: string;
  nickname: string;
  hogwartsHouse: string;
  birthdate: string;
  interpretedBy: string;
  image: string;
};

export default function FichePersonnage() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [personnage, setPersonnage] = useState<Personnage | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const { favoris, pret, toggleFavori } = useFavoris();

  const numero = Number(id);
  const estFavori = favoris.includes(numero);

  useEffect(() => {
    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const reponse = await fetch(
          `https://potterapi-fedeperin.vercel.app/fr/characters?index=${numero}`
        );

        if (!reponse.ok) {
          throw new Error("Erreur API");
        }

        const data = await reponse.json();
        if (!data || Array.isArray(data)) {
          throw new Error("Personnage introuvable");
        }

        setPersonnage(data);
      } catch (error) {
        setErreur("Impossible de charger le personnage.");
      } finally {
        setChargement(false);
      }
    }

    if (Number.isInteger(numero) && numero >= 0) {
      charger();
    } else {
      setErreur("Numéro de personnage invalide.");
      setChargement(false);
    }
  }, [numero]);

  if (chargement) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#D4AF37" />
        <Text style={styles.texte}>
          Chargement du personnage...
        </Text>
      </View>
    );
  }

  if (erreur || !personnage) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>
          {erreur || "Personnage introuvable"}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
    >
      <Stack.Screen
        options={{ title: personnage.fullName }}
      />

      {personnage.image ? (
        <Image
          source={{ uri: personnage.image }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.imageVide}>
          <Text style={{ fontSize: 70 }}>🧙</Text>
        </View>
      )}

      <Text style={styles.nom}>
        {personnage.fullName}
      </Text>

      <Text style={styles.maison}>
        {personnage.hogwartsHouse || "Maison inconnue"}
      </Text>

      <View style={styles.carte}>
        <Text style={styles.info}>
          Surnom : {personnage.nickname || "Non renseigné"}
        </Text>

        <Text style={styles.info}>
          Date de naissance : {personnage.birthdate || "Non renseignée"}
        </Text>

        <Text style={styles.info}>
          Interprété par : {personnage.interpretedBy || "Non renseigné"}
        </Text>
      </View>

      
    <Pressable
      style={[
        styles.bouton,
        estFavori && styles.boutonFavori,
      ]}
      disabled={!pret}
      onPress={() => toggleFavori(numero)}
    >
      <Text style={styles.coeur}>
        {estFavori ? "♥" : "♡"}
      </Text>

      <Text style={styles.texteBouton}>
        {estFavori
          ? "Retirer des favoris"
          : "Ajouter aux favoris"}
      </Text>
    </Pressable>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#151B2E",
  },
  contenu: {
    alignItems: "center",
    padding: 24,
    paddingBottom: 45,
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#151B2E",
  },
  texte: {
    color: "#F5F0E6",
    marginTop: 12,
  },
  image: {
    width: 220,
    height: 280,
    borderRadius: 16,
  },
  imageVide: {
    width: 220,
    height: 280,
    backgroundColor: "#252D43",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  nom: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#D4AF37",
    textAlign: "center",
    marginTop: 20,
  },
  maison: {
    fontSize: 18,
    color: "#F5F0E6",
    marginTop: 8,
  },
  carte: {
    backgroundColor: "#252D43",
    width: "100%",
    padding: 20,
    borderRadius: 16,
    marginTop: 25,
    gap: 14,
  },
  info: {
    fontSize: 16,
    color: "#F5F0E6",
  },
  
  bouton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#252D43",
    borderWidth: 1,
    borderColor: "#D4AF37",
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 30,
    width: "100%",
    marginTop: 25,
    gap: 10,
  },

  boutonFavori: {
    backgroundColor: "#740E25",
  },

  coeur: {
    fontSize: 26,
    color: "#D4AF37",
  },

  texteBouton: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#F5F0E6",
  },

});
