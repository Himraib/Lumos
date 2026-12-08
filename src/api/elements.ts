// Met les données de chaque catégorie de PotterAPI sous la même forme,
// pour pouvoir les afficher avec le même composant (CarteElement).

import type { Categorie } from "@/storage/donnees-utilisateur";

import { getLivres, getMaisons, getPersonnages, getSorts } from "./potter";

export type Element = {
  index: number;
  titre: string;
  sousTitre: string;
  image?: string; // personnages et livres
  emoji?: string; // maisons
};

export const LIBELLES = {
  personnages: { singulier: "Personnage", pluriel: "Personnages", prefere: "Personnage préféré" },
  maisons: { singulier: "Maison", pluriel: "Maisons", prefere: "Maison" },
  livres: { singulier: "Livre", pluriel: "Livres", prefere: "Livre préféré" },
  sorts: { singulier: "Sort", pluriel: "Sorts", prefere: "Sort préféré" },
};

export async function getElements(categorie: Categorie): Promise<Element[]> {
  if (categorie === "personnages") {
    const personnages = await getPersonnages();
    return personnages.map((p) => ({
      index: p.index,
      titre: p.fullName,
      sousTitre: p.hogwartsHouse,
      image: p.image,
    }));
  }

  if (categorie === "maisons") {
    const maisons = await getMaisons();
    return maisons.map((m) => ({
      index: m.index,
      titre: m.house,
      sousTitre: `Fondée par ${m.founder} · ${m.animal}`,
      emoji: m.emoji,
    }));
  }

  if (categorie === "livres") {
    const livres = await getLivres();
    return livres.map((l) => ({
      index: l.index,
      titre: l.title,
      sousTitre: `Tome ${l.number} · ${l.releaseDate}`,
      image: l.cover,
    }));
  }

  const sorts = await getSorts();
  return sorts.map((s) => ({
    index: s.index,
    titre: s.spell,
    sousTitre: s.use,
  }));
}
