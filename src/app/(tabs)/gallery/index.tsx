import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import * as FileSystem from "expo-file-system/legacy";
import { useFolderStore } from "@/store/folderStore";

interface MediaItem {
  id: string;
  name: string;
  uri: string;
}

export default function GalleryScreen() {
  const { folders } = useFolderStore();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedFolder && folders.length > 0) {
      loadFolderContents(selectedFolder);
    }
  }, [selectedFolder]);

  const loadFolderContents = async (folderId: string) => {
    try {
      setLoading(true);
      const folder = folders.find((f) => f.id === folderId);

      if (!folder) {
        Alert.alert("Error", "Folder not found");
        return;
      }

      const SAF = (FileSystem as any)?.StorageAccessFramework;
      let entries: string[] = [];

      if (SAF?.readDirectoryAsync && folder.uri.startsWith("content://")) {
        entries = await SAF.readDirectoryAsync(folder.uri);
      } else {
        entries = await FileSystem.readDirectoryAsync(folder.uri);
      }

      const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

      const images = entries
        .map((entry) => {
          const isUri = entry.startsWith("content://") || entry.startsWith("file://");
          const name = entry.split("/").pop() || entry;
          const uri = isUri
            ? entry
            : `${folder.uri.replace(/\/$/, "")}/${entry}`;

          return { name, uri };
        })
        .filter((item) =>
          imageExtensions.some((ext) =>
            item.name.toLowerCase().endsWith(ext)
          )
        )
        .map((item, index) => ({
          id: `${folderId}-${index}`,
          name: item.name,
          uri: item.uri,
        }));

      setMediaItems(images);
    } catch (err) {
      console.log("Error loading folder contents:", err);
      Alert.alert(
        "Error",
        "Could not read folder contents. Make sure you have permission to access this folder."
      );
      setMediaItems([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {folders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No folders added yet
          </Text>
          <Text style={styles.emptySubText}>
            Go to the Add Folder tab to add folders
          </Text>
        </View>
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.folderBar}
          >
            {folders.map((folder) => (
              <TouchableOpacity
                key={folder.id}
                style={[
                  styles.folderButton,
                  selectedFolder === folder.id &&
                    styles.activeFolderButton,
                ]}
                onPress={() => setSelectedFolder(folder.id)}
              >
                <Text style={styles.folderButtonText}>
                  {folder.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#111" />
              <Text style={styles.loadingText}>
                Loading images...
              </Text>
            </View>
          )}

          {!loading && selectedFolder && mediaItems.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                No images found
              </Text>
              <Text style={styles.emptySubText}>
                This folder doesn't contain any images
              </Text>
            </View>
          )}

          {!loading && mediaItems.length > 0 && (
            <FlatList
              data={mediaItems}
              keyExtractor={(item) => item.id}
              numColumns={2}
              contentContainerStyle={styles.grid}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.image}
                  />
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.name}
                  </Text>
                </View>
              )}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },

  folderBar: {
    padding: 10,
    gap: 10,
  },

  folderButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
  },

  activeFolderButton: {
    backgroundColor: "#111",
    borderColor: "#111",
  },

  folderButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },

  activeFolderButtonText: {
    color: "#fff",
  },

  grid: {
    padding: 8,
  },

  card: {
    flex: 1,
    margin: 6,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  image: {
    width: "100%",
    height: 180,
  },

  cardTitle: {
    padding: 10,
    fontSize: 12,
    color: "#333",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },

  emptySubText: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
});