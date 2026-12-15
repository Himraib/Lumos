// Accès à PotterAPI (version française).
// Les types reprennent exactement les champs renvoyés par l'API.
// Chaque élément possède un champ `index` stable : c'est lui qui sert d'identifiant.

// Copie locale des données de l'API, utilisée seulement si l'API ne répond pas.
import copieLivres from "@/data/livres.json";
import copieMaisons from "@/data/maisons.json";
import copiePersonnages from "@/data/personnages.json";
import copieSorts from "@/data/sorts.json";

const API = "https://potterapi-fedeperin.vercel.app/fr";

export type Personnage = {
  fullName: string;
  nickname: string;
  hogwartsHouse: string;
  interpretedBy: string;
  children: string[];
  image: string;
  birthdate: string;
  index: number;
};

export type Maison = {
  house: string;
  emoji: string;
  founder: string;
  colors: string[];
  animal: string;
  index: number;
};

export type Livre = {
  number: number;
  title: string;
  originalTitle: string;
  releaseDate: string;
  description: string;
  pages: number;
  cover: string;
  index: number;
};

export type Sort = {
  spell: string;
  use: string;
  index: number;
};

// On essaie d'abord PotterAPI avec fetch().
// Si l'API ne répond pas (panne, pas de réseau, réseau trop lent...),
// on utilise la copie locale.
async function recuperer<T>(chemin: string, copieLocale: T[]): Promise<T[]> {
  // Au bout de 5 secondes sans réponse, on abandonne la requête.
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), 5000);

  try {
    const reponse = await fetch(`${API}/${chemin}`, { signal: controleur.signal });
    if (!reponse.ok) {
      throw new Error(`Erreur API (${reponse.status}) sur /${chemin}`);
    }
    return await reponse.json();
  } catch (erreur) {
    console.warn("PotterAPI ne répond pas, utilisation de la copie locale :", erreur);
    return copieLocale;
  } finally {
    clearTimeout(minuteur);
  }
}

export const getPersonnages = () => recuperer<Personnage>("characters", copiePersonnages);
export const getMaisons = () => recuperer<Maison>("houses", copieMaisons);
export const getLivres = () => recuperer<Livre>("books", copieLivres);
export const getSorts = () => recuperer<Sort>("spells", copieSorts);
