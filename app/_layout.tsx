import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SQLiteProvider } from "expo-sqlite";
import { migrate } from "../src/db";
import { Text } from "react-native";
export function ErrorBoundary({ retry }: { retry: () => void }) {
  return (
    <Text style={{ padding: 60, backgroundColor: "white" }} onPress={retry}>
      Unable to open Indic Bhasha Tutor. Tap to retry.
    </Text>
  );
}
export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SQLiteProvider
        databaseName="learn.db"
        onInit={async (db) => migrate(db)}
      >
        <Stack screenOptions={{ headerShown: false }} />
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}
