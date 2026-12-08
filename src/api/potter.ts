// Accès à PotterAPI (version française).
// Les types reprennent exactement les champs renvoyés par l'API.
// Chaque élément possède un champ `index` stable : c'est lui qui sert d'identifiant.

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

async function recuperer<T>(chemin: string): Promise<T[]> {
  const reponse = await fetch(`${API}/${chemin}`);
  if (!reponse.ok) {
    throw new Error(`Erreur API (${reponse.status}) sur /${chemin}`);
  }
  return reponse.json();
}

export const getPersonnages = () => recuperer<Personnage>("characters");
export const getMaisons = () => recuperer<Maison>("houses");
export const getLivres = () => recuperer<Livre>("books");
export const getSorts = () => recuperer<Sort>("spells");
