// Choix d'une photo de profil dans la galerie de l'appareil.

import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

// Ouvre la galerie. Renvoie l'adresse de la photo, ou null si l'utilisateur annule.
export async function choisirPhotoProfil() {
  const resultat = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: "images",
    allowsEditing: true,
    aspect: [5, 6], // même format que le cadre du profil
    quality: 0.5,
    base64: Platform.OS === "web",
  });

  if (resultat.canceled) {
    return null;
  }

  const photo = resultat.assets[0];

  // Sur le web, pas de dossier de fichiers : on garde l'image en texte (base64).
  if (Platform.OS === "web") {
    return `data:${photo.mimeType ?? "image/jpeg"};base64,${photo.base64}`;
  }

  // Sur téléphone, la photo choisie est dans le cache (qui peut être vidé) :
  // on la copie dans le dossier de l'app pour la garder.
  const copie = new File(Paths.document, `photo-profil-${Date.now()}.jpg`);
  await new File(photo.uri).copy(copie);
  return copie.uri;
}
