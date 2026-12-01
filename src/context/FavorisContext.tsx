
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ReactNode } from "react";
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

type FavorisContextType = {
  favoris: number[];
  pret: boolean;
  toggleFavori: (id: number) => void;
};

const FavorisContext = createContext<FavorisContextType | null>(null);

export function FavorisProvider({ children }: { children: ReactNode }) {
  const [favoris, setFavoris] = useState<number[]>([]);
  const [pret, setPret] = useState(false);

  // Récupérer les favoris sauvegardés
  useEffect(() => {
    async function chargerFavoris() {
      try {
        const sauvegarde = await AsyncStorage.getItem("lumos_favoris");

        if (sauvegarde !== null) {
          const valeurs = JSON.parse(sauvegarde);

          if (Array.isArray(valeurs)) {
            setFavoris(valeurs);
          }
        }
      } catch (error) {
        console.log("Erreur de chargement des favoris :", error);
      } finally {
        setPret(true);
      }
    }

    chargerFavoris();
  }, []);

  // Sauvegarder automatiquement les favoris
  useEffect(() => {
    if (!pret) return;

    async function sauvegarderFavoris() {
      try {
        await AsyncStorage.setItem(
          "lumos_favoris",
          JSON.stringify(favoris)
        );
      } catch (error) {
        console.log("Erreur de sauvegarde :", error);
      }
    }

    sauvegarderFavoris();
  }, [favoris, pret]);

  // Ajouter ou supprimer un favori
  function toggleFavori(id: number) {
    setFavoris((anciens) =>
      anciens.includes(id)
        ? anciens.filter((n) => n !== id)
        : [...anciens, id]
    );
  }

  return (
    <FavorisContext.Provider value={{ favoris, pret, toggleFavori }}>
      {children}
    </FavorisContext.Provider>
  );
}

export function useFavoris() {
  const context = useContext(FavorisContext);

  if (!context) {
    throw new Error("FavorisProvider manquant");
  }

  return context;
}
