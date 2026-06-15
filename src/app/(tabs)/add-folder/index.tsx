import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { useFolderStore } from "@/store/folderStore";
import FolderCard from "@/components/FolderCard";

interface SelectedFolder {
  name: string;
  uri: string;
}

export default function AddFolderScreen() {
  const { folders, addFolder, removeFolder } = useFolderStore();
  const [selectedFolder, setSelectedFolder] = useState<SelectedFolder | null>(null);

  const pickFolder = async () => {
    try {
      const SAF = (FileSystem as any)?.StorageAccessFramework;

      if (!SAF?.requestDirectoryPermissionsAsync) {
        Alert.alert(
          "Unsupported",
          "Folder selection requires an Android development build and Android 11+."
        );
        return;
      }

      const permission = await SAF.requestDirectoryPermissionsAsync();
      if (!permission.granted) {
        return;
      }

      const folderUri = permission.directoryUri;
      const folderName = decodeURIComponent(
        folderUri.split("%3A").pop() || folderUri.split("/").pop() || "Folder"
      );

      setSelectedFolder({ name: folderName, uri: folderUri });
    } catch (error) {
      console.error("Folder picker error:", error);
      Alert.alert("Error", "Could not open the folder picker.");
    }
  };

  const confirmFolder = () => {
    if (!selectedFolder) {
      return;
    }

    const alreadyAdded = folders.some((folder) => folder.uri === selectedFolder.uri);
    if (alreadyAdded) {
      Alert.alert("Already added", "This folder is already saved.");
      setSelectedFolder(null);
      return;
    }

    addFolder({
      id: Date.now().toString(),
      name: selectedFolder.name,
      uri: selectedFolder.uri,
    });

    Alert.alert("Folder added", `Added ${selectedFolder.name}`);
    setSelectedFolder(null);
  };

  return (
    <View style={styles.container}>
      {!selectedFolder ? (
        <>
          <TouchableOpacity style={styles.button} onPress={pickFolder}>
            <Text style={styles.buttonText}>Select folder</Text>
          </TouchableOpacity>

          <FlatList
            data={folders}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <FolderCard
                name={item.name}
                path={item.uri}
                onDelete={() => removeFolder(item.id)}
              />
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No folders added yet.</Text>
            }
          />
        </>
      ) : (
        <>
          <View style={styles.selectedFolder}>
            <Text style={styles.selectedLabel}>Selected folder</Text>
            <Text style={styles.selectedName}>{selectedFolder.name}</Text>
            <Text style={styles.selectedPath}>{selectedFolder.uri}</Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={confirmFolder}>
            <Text style={styles.buttonText}>Save folder</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={() => setSelectedFolder(null)}
          >
            <Text style={styles.secondaryText}>Choose different folder</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#111",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#f0f0f0",
  },
  secondaryText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "600",
  },
  list: {
    paddingBottom: 24,
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    marginTop: 40,
    fontSize: 16,
  },
  selectedFolder: {
    backgroundColor: "#f7f7f7",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  selectedLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  selectedName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  selectedPath: {
    marginTop: 8,
    color: "#666",
  },
});
