// Données de l'utilisateur, sauvegardées sur le téléphone avec AsyncStorage.
// Elles sont partagées entre tous les écrans grâce à un Context React.
//
// On ne sauvegarde que les `index` des éléments de PotterAPI.
//
// Utilisation dans un écran :
//   const { donnees, estFavori, basculerFavori } = useDonneesUtilisateur();
//   basculerFavori("sorts", sort.index);   // ajoute ou retire un favori
//   estFavori("livres", livre.index);      // true ou false

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Categorie = "personnages" | "maisons" | "livres" | "sorts";

// Catégories dont on peut choisir le préféré (la maison est tirée au sort).
export type CategoriePreferee = "personnages" | "livres" | "sorts";

type DonneesUtilisateur = {
  favoris: Record<Categorie, number[]>;
  preferes: Record<CategoriePreferee, number | null>;
  maison: number | null; // choisie par le Choixpeau
  photoProfil: string | null; // photo de l'appareil
};

const CLE = "lumos:donnees-utilisateur";

const VIDE: DonneesUtilisateur = {
  favoris: { personnages: [], maisons: [], livres: [], sorts: [] },
  preferes: { personnages: null, livres: null, sorts: null },
  maison: null,
  photoProfil: null,
};

type ContexteDonnees = {
  donnees: DonneesUtilisateur;
  pret: boolean; // false tant que AsyncStorage n'a pas été lu
  estFavori: (categorie: Categorie, index: number) => boolean;
  basculerFavori: (categorie: Categorie, index: number) => void;
  choisirPrefere: (categorie: CategoriePreferee, index: number | null) => void;
  attribuerMaison: (indicesMaisons: number[]) => Promise<void>;
  definirPhotoProfil: (uri: string | null) => void;
};

const Contexte = createContext<ContexteDonnees | null>(null);

// À placer autour de l'app (dans src/app/_layout.tsx).
export function DonneesUtilisateurProvider({ children }: { children: ReactNode }) {
  const [donnees, setDonnees] = useState<DonneesUtilisateur>(VIDE);
  const [pret, setPret] = useState(false);

  // Lecture des données sauvegardées au lancement de l'app.
  useEffect(() => {
    AsyncStorage.getItem(CLE)
      .then((texte) => {
        if (texte) {
          setDonnees({ ...VIDE, ...JSON.parse(texte) });
        }
      })
      .catch((erreur) => console.warn("Lecture impossible :", erreur))
      .finally(() => setPret(true));
  }, []);

  // Met à jour l'état ET la sauvegarde.
  async function sauvegarder(nouvelles: DonneesUtilisateur) {
    setDonnees(nouvelles);
    try {
      await AsyncStorage.setItem(CLE, JSON.stringify(nouvelles));
    } catch (erreur) {
      console.warn("Sauvegarde impossible :", erreur);
    }
  }

  function estFavori(categorie: Categorie, index: number) {
    return donnees.favoris[categorie].includes(index);
  }

  function basculerFavori(categorie: Categorie, index: number) {
    const liste = donnees.favoris[categorie];
    const nouvelleListe = liste.includes(index)
      ? liste.filter((i) => i !== index) // déjà favori : on le retire
      : [...liste, index]; // sinon on l'ajoute
    sauvegarder({ ...donnees, favoris: { ...donnees.favoris, [categorie]: nouvelleListe } });
  }

  function choisirPrefere(categorie: CategoriePreferee, index: number | null) {
    sauvegarder({ ...donnees, preferes: { ...donnees.preferes, [categorie]: index } });
  }

  // Le Choixpeau tire une maison au hasard. Une seule fois : ensuite elle ne change plus.
  async function attribuerMaison(indicesMaisons: number[]) {
    if (donnees.maison !== null || indicesMaisons.length === 0) return;
    const tirage = Math.floor(Math.random() * indicesMaisons.length);
    await sauvegarder({ ...donnees, maison: indicesMaisons[tirage] });
  }

  // null = revenir à l'image du personnage préféré.
  function definirPhotoProfil(uri: string | null) {
    sauvegarder({ ...donnees, photoProfil: uri });
  }

  return (
    <Contexte.Provider
      value={{
        donnees,
        pret,
        estFavori,
        basculerFavori,
        choisirPrefere,
        attribuerMaison,
        definirPhotoProfil,
      }}
    >
      {children}
    </Contexte.Provider>
  );
}

export function useDonneesUtilisateur() {
  const contexte = useContext(Contexte);
  if (!contexte) {
    throw new Error("useDonneesUtilisateur doit être utilisé dans DonneesUtilisateurProvider");
  }
  return contexte;
}
