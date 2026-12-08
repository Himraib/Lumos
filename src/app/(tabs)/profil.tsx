import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getElements, type Element } from "@/api/elements";
import { Couleurs } from "@/constants/couleurs";
import {
  useDonneesUtilisateur,
  type CategoriePreferee,
} from "@/storage/donnees-utilisateur";
import { choisirPhotoProfil } from "@/storage/photo-profil";

type Catalogue = {
  personnages: Element[];
  maisons: Element[];
  livres: Element[];
  sorts: Element[];
};

// Une ligne cliquable du profil (Personnage, Sort, Livre).
function LigneProfil(props: { label: string; valeur?: string; onPress: () => void }) {
  return (
    <Pressable style={styles.ligne} onPress={props.onPress}>
      <View style={styles.ligneHaut}>
        <Text style={styles.label}>{props.label} :</Text>
        <Text style={[styles.valeur, !props.valeur && styles.valeurVide]} numberOfLines={1}>
          {props.valeur ?? "Choisir..."}
        </Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Pressable>
  );
}

export default function Profil() {
  const router = useRouter();
  const { donnees, pret, attribuerMaison, definirPhotoProfil } = useDonneesUtilisateur();

  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [erreur, setErreur] = useState("");
  const [annonce, setAnnonce] = useState(false); // annonce du Choixpeau

  // Chargement des données de PotterAPI.
  function chargerCatalogue() {
    Promise.all([
      getElements("personnages"),
      getElements("maisons"),
      getElements("livres"),
      getElements("sorts"),
    ])
      .then(([personnages, maisons, livres, sorts]) =>
        setCatalogue({ personnages, maisons, livres, sorts })
      )
      .catch(() => setErreur("Impossible de charger les données de PotterAPI."));
  }

  useEffect(() => {
    chargerCatalogue();
  }, []);

  // Répartition : si l'utilisateur n'a pas encore de maison,
  // le Choixpeau en tire une au hasard.
  useEffect(() => {
    if (pret && catalogue && donnees.maison === null) {
      const indices = catalogue.maisons.map((maison) => maison.index);
      attribuerMaison(indices).then(() => setAnnonce(true));
    }
  }, [pret, catalogue, donnees.maison, attribuerMaison]);

  async function changerPhoto() {
    const uri = await choisirPhotoProfil();
    if (uri) {
      definirPhotoProfil(uri);
    }
  }

  function ouvrirChoix(categorie: CategoriePreferee) {
    router.push({ pathname: "/choisir/[categorie]", params: { categorie } });
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>{erreur}</Text>
        <Pressable
          style={styles.bouton}
          onPress={() => {
            setErreur("");
            chargerCatalogue();
          }}
        >
          <Text style={styles.boutonTexte}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  if (!catalogue || !pret) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={Couleurs.or} />
        <Text style={styles.texte}>Chargement du profil...</Text>
      </View>
    );
  }

  // On retrouve les éléments sauvegardés grâce à leur index.
  const personnage = catalogue.personnages.find((p) => p.index === donnees.preferes.personnages);
  const maison = catalogue.maisons.find((m) => m.index === donnees.maison);
  const sort = catalogue.sorts.find((s) => s.index === donnees.preferes.sorts);
  const livre = catalogue.livres.find((l) => l.index === donnees.preferes.livres);

  // La photo de l'appareil passe en premier, sinon l'image du personnage préféré.
  const photo = donnees.photoProfil ?? personnage?.image;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu}>
      {annonce && maison && (
        <View style={styles.annonce}>
          <Text style={styles.annonceTitre}>🎩 Le Choixpeau a parlé !</Text>
          <Text style={styles.annonceMaison}>
            {maison.emoji} {maison.titre.toUpperCase()} !
          </Text>
        </View>
      )}

      <Pressable style={styles.cadre} onPress={changerPhoto}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} contentPosition="top" />
        ) : (
          <Text style={styles.photoVide}>{maison?.emoji ?? "🧙"}</Text>
        )}
        <View style={styles.badgePhoto}>
          <Text style={styles.badgePhotoTexte}>📷</Text>
        </View>
      </Pressable>

      <View style={styles.actionsPhoto}>
        <Pressable onPress={changerPhoto}>
          <Text style={styles.lienPhoto}>Changer la photo</Text>
        </Pressable>
        {donnees.photoProfil && (
          <Pressable onPress={() => definirPhotoProfil(null)}>
            <Text style={styles.lienPhoto}>
              {personnage ? "Utiliser mon personnage préféré" : "Retirer la photo"}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Le nom n'est affiché que si la photo est celle du personnage. */}
      {personnage && !donnees.photoProfil && (
        <Text style={styles.nom}>{personnage.titre}</Text>
      )}

      <LigneProfil
        label="Personnage"
        valeur={personnage?.titre}
        onPress={() => ouvrirChoix("personnages")}
      />

      {/* La maison est imposée par le Choixpeau : on ne peut pas la changer. */}
      <View style={styles.ligne}>
        <View style={styles.ligneHaut}>
          <Text style={styles.label}>Maison :</Text>
          <Text style={styles.valeur}>
            {maison ? `${maison.emoji} ${maison.titre}` : "Répartition en cours..."}
          </Text>
        </View>
        {maison && <Text style={styles.mention}>Attribuée par le Choixpeau magique</Text>}
      </View>

      <LigneProfil label="Sort" valeur={sort?.titre} onPress={() => ouvrirChoix("sorts")} />
      <LigneProfil label="Livre" valeur={livre?.titre} onPress={() => ouvrirChoix("livres")} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Couleurs.fond,
  },
  contenu: {
    padding: 16,
    paddingBottom: 32,
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
    backgroundColor: Couleurs.fond,
  },
  texte: {
    color: Couleurs.texte,
    textAlign: "center",
  },
  bouton: {
    backgroundColor: Couleurs.or,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  boutonTexte: {
    color: Couleurs.fond,
    fontWeight: "bold",
  },
  annonce: {
    backgroundColor: Couleurs.carte,
    borderWidth: 1,
    borderColor: Couleurs.or,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  annonceTitre: {
    color: Couleurs.texte,
    fontSize: 16,
  },
  annonceMaison: {
    color: Couleurs.or,
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 6,
  },
  cadre: {
    alignSelf: "center",
    width: 200,
    height: 240,
    borderRadius: 24,
    backgroundColor: Couleurs.carte,
    borderWidth: 2,
    borderColor: Couleurs.or,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoVide: {
    fontSize: 80,
  },
  badgePhoto: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Couleurs.fond,
    borderWidth: 1,
    borderColor: Couleurs.or,
    alignItems: "center",
    justifyContent: "center",
  },
  badgePhotoTexte: {
    fontSize: 16,
  },
  actionsPhoto: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    columnGap: 20,
    rowGap: 6,
    marginTop: 10,
  },
  lienPhoto: {
    color: Couleurs.or,
    fontSize: 14,
    textDecorationLine: "underline",
  },
  nom: {
    color: Couleurs.or,
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 12,
  },
  ligne: {
    backgroundColor: Couleurs.carte,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  ligneHaut: {
    flexDirection: "row",
    alignItems: "center",
  },
  label: {
    color: Couleurs.or,
    fontWeight: "bold",
    fontSize: 16,
    marginRight: 8,
  },
  valeur: {
    flex: 1,
    color: Couleurs.texte,
    fontSize: 16,
  },
  valeurVide: {
    color: Couleurs.texteDiscret,
    fontStyle: "italic",
  },
  mention: {
    color: Couleurs.texteDiscret,
    fontSize: 12,
    fontStyle: "italic",
    marginTop: 6,
  },
  chevron: {
    color: Couleurs.texteDiscret,
    fontSize: 24,
    marginLeft: 8,
  },
});
