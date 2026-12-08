// Icône multiplateforme : SF Symbols sur iOS, Material Symbols sur Android et web.

import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { ColorValue } from "react-native";

type Props = {
  ios: string;
  material: string;
  couleur: ColorValue;
  taille?: number;
};

export function Icone({ ios, material, couleur, taille = 24 }: Props) {
  return (
    <SymbolView
      name={{ ios, android: material, web: material } as SymbolViewProps["name"]}
      tintColor={couleur}
      size={taille}
    />
  );
}
