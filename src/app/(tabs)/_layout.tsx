import { Tabs } from "expo-router";
import { MaterialIcons } from '@react-native-vector-icons/material-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="add-folder"
        options={{
          title: "Add Folder",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="create-new-folder"
              size={size}
              color={color}
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="gallery"
        options={{
          title: "Gallery",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons
              name="photo-library"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
    
      
      
  );
}