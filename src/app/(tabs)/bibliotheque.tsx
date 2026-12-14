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

import { getLivres, getSorts } from "../../api/potter";
import type { Livre, Sort } from "../../api/potter";

type Catalogue = "sorts" | "livres";

export default function Bibliotheque() {
  const [catalogue, setCatalogue] = useState<Catalogue>("sorts");
  const [sorts, setSorts] = useState<Sort[]>([]);
  const [livres, setLivres] = useState<Livre[]>([]);
  const [recherche, setRecherche] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    let actif = true;
    const controleur = new AbortController();
    const delai = setTimeout(() => controleur.abort(), 12000);

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        if (catalogue === "sorts") {
          const donnees = await getSorts(controleur.signal);
          if (actif) {
            setSorts(donnees);
          }
        } else {
          const donnees = await getLivres(controleur.signal);
          if (actif) {
            setLivres(donnees);
          }
        }
      } catch {
        if (actif) {
          setErreur(
            controleur.signal.aborted
              ? "La connexion à l’API a expiré. Vérifie ta connexion puis réessaie."
              : `Impossible de charger les ${catalogue}.`,
          );
        }
      } finally {
        clearTimeout(delai);
        if (actif) {
          setChargement(false);
        }
      }
    }

    charger();

    return () => {
      actif = false;
      clearTimeout(delai);
      controleur.abort();
    };
  }, [catalogue, tentative]);

  const texteRecherche = recherche.trim().toLocaleLowerCase();
  const sortsVisibles = sorts.filter((sort) =>
    `${sort.spell} ${sort.use}`.toLocaleLowerCase().includes(texteRecherche),
  );
  const livresVisibles = livres.filter((livre) =>
    `${livre.title} ${livre.originalTitle} ${livre.description}`
      .toLocaleLowerCase()
      .includes(texteRecherche),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Bibliothèque magique ✨</Text>

      <View style={styles.selecteur}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: catalogue === "sorts" }}
          onPress={() => setCatalogue("sorts")}
          style={[styles.option, catalogue === "sorts" && styles.optionActive]}
        >
          <Text style={[styles.texteOption, catalogue === "sorts" && styles.texteActif]}>
            Sorts
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: catalogue === "livres" }}
          onPress={() => setCatalogue("livres")}
          style={[styles.option, catalogue === "livres" && styles.optionActive]}
        >
          <Text style={[styles.texteOption, catalogue === "livres" && styles.texteActif]}>
            Livres
          </Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.recherche}
        placeholder={`Rechercher un ${catalogue === "sorts" ? "sort" : "livre"}...`}
        placeholderTextColor="#A0A0A0"
        value={recherche}
        onChangeText={setRecherche}
      />

      <View style={styles.contenu}>
        {chargement ? (
          <View style={styles.etat}>
            <ActivityIndicator size="large" color="#D4AF37" />
            <Text style={styles.message}>
              Chargement des {catalogue}...
            </Text>
          </View>
        ) : erreur ? (
          <View style={styles.etat}>
            <Text style={styles.message}>{erreur}</Text>
            <Pressable
              style={styles.reessayer}
              onPress={() => setTentative(tentative + 1)}
            >
              <Text style={styles.texteActif}>Réessayer</Text>
            </Pressable>
          </View>
        ) : catalogue === "sorts" ? (
          <FlatList
            data={sortsVisibles}
            keyExtractor={(sort) => String(sort.index)}
            contentContainerStyle={styles.liste}
            renderItem={({ item }) => (
              <View style={styles.carteSort}>
                <View style={styles.emblemeSort}>
                  <Text style={styles.emoji}>🪄</Text>
                </View>
                <View style={styles.infos}>
                  <Text style={styles.nom}>{item.spell}</Text>
                  <Text style={styles.detail}>{item.use}</Text>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.aucun}>Aucun sort trouvé</Text>
            }
          />
        ) : (
          <FlatList
            data={livresVisibles}
            keyExtractor={(livre) => String(livre.number)}
            contentContainerStyle={styles.liste}
            renderItem={({ item }) => (
              <View style={styles.carteLivre}>
                <Image source={{ uri: item.cover }} style={styles.couverture} />
                <View style={styles.infosLivre}>
                  <Text style={styles.nom}>{item.title}</Text>
                  <Text style={styles.detailLivre}>
                    Tome {item.number} · {item.pages} pages
                  </Text>
                  <Text style={styles.description} numberOfLines={4}>
                    {item.description}
                  </Text>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.aucun}>Aucun livre trouvé</Text>
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#151B2E",
    padding: 16,
  },
  titre: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#D4AF37",
    textAlign: "center",
    marginBottom: 18,
  },
  selecteur: {
    flexDirection: "row",
    backgroundColor: "#252D43",
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  option: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 11,
    borderRadius: 9,
  },
  optionActive: {
    backgroundColor: "#39425A",
  },
  texteOption: {
    color: "#F5F0E6",
    fontSize: 16,
    fontWeight: "600",
  },
  texteActif: {
    color: "#D4AF37",
    fontSize: 16,
    fontWeight: "bold",
  },
  recherche: {
    backgroundColor: "#252D43",
    borderRadius: 12,
    padding: 14,
    color: "white",
    marginBottom: 16,
  },
  contenu: {
    flex: 1,
  },
  etat: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  liste: {
    paddingBottom: 20,
  },
  carteSort: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252D43",
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#D4AF37",
    marginBottom: 12,
  },
  emblemeSort: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: "#D4AF3726",
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 30,
  },
  carteLivre: {
    flexDirection: "row",
    backgroundColor: "#252D43",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  couverture: {
    width: 76,
    height: 112,
    borderRadius: 8,
    backgroundColor: "#39425A",
  },
  infos: {
    flex: 1,
    marginLeft: 14,
  },
  infosLivre: {
    flex: 1,
    marginLeft: 14,
  },
  nom: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#F5F0E6",
  },
  detail: {
    fontSize: 14,
    color: "#D4AF37",
    marginTop: 6,
  },
  detailLivre: {
    fontSize: 13,
    color: "#D4AF37",
    marginTop: 5,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: "#D8D9DF",
  },
  message: {
    color: "#F5F0E6",
    textAlign: "center",
    marginTop: 10,
  },
  reessayer: {
    backgroundColor: "#252D43",
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 16,
  },
  aucun: {
    color: "white",
    textAlign: "center",
    marginTop: 30,
  },
});
