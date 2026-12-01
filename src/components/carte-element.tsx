// Carte d'un élément PotterAPI (personnage, maison, livre ou sort) dans une liste.

import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Element } from "@/api/elements";
import { Couleurs } from "@/constants/couleurs";

type Props = {
  element: Element;
  onPress?: () => void;
  selectionne?: boolean;
  droite?: ReactNode; // contenu affiché à droite (coche, bouton favori...)
};

export function CarteElement({ element, onPress, selectionne, droite }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.carte,
        selectionne && styles.carteSelectionnee,
        pressed && onPress && styles.carteAppuyee,
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      {element.image ? (
        <Image
          source={{ uri: element.image }}
          style={styles.vignette}
          contentFit="cover"
          contentPosition="top"
        />
      ) : element.emoji ? (
        <Text style={styles.emoji}>{element.emoji}</Text>
      ) : null}
      <View style={styles.infos}>
        <Text style={styles.titre}>{element.titre}</Text>
        <Text style={styles.sousTitre} numberOfLines={2}>
          {element.sousTitre}
        </Text>
      </View>
      {droite}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Couleurs.carte,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  carteSelectionnee: {
    borderColor: Couleurs.or,
  },
  carteAppuyee: {
    opacity: 0.7,
  },
  vignette: {
    width: 56,
    height: 72,
    borderRadius: 8,
    marginRight: 12,
  },
  emoji: {
    fontSize: 36,
    width: 56,
    textAlign: "center",
    marginRight: 12,
  },
  infos: {
    flex: 1,
  },
  titre: {
    color: Couleurs.texte,
    fontSize: 16,
    fontWeight: "bold",
  },
  sousTitre: {
    color: Couleurs.or,
    fontSize: 13,
    marginTop: 4,
  },
});
