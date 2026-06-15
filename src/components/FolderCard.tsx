import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  name: string;
  path: string;
  onDelete: () => void;
}

export default function FolderCard({
  name,
  path,
  onDelete,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>
        {name}
      </Text>

      <Text style={styles.path}>
        {path}
      </Text>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={onDelete}
      >
        <Text style={styles.deleteText}>
          Remove
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
  },

  path: {
    marginTop: 6,
    color: "#666",
  },

  deleteButton: {
    marginTop: 12,
  },

  deleteText: {
    color: "red",
  },
});