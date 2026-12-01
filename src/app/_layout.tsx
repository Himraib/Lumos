import { Stack } from "expo-router";
import { FavorisProvider } from "../context/FavorisContext";

export default function RootLayout() {
  return (
    <FavorisProvider>
      <Stack>
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="personnage/[id]"
          options={{ title: "Personnage" }}
        />
      </Stack>
    </FavorisProvider>
  );
}
