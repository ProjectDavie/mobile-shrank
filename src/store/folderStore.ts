import { create } from "zustand";

export interface FolderItem {
  id: string;
  name: string;
  uri: string;
}

interface FolderStore {
  folders: FolderItem[];

  addFolder: (folder: FolderItem) => void;

  removeFolder: (id: string) => void;
}

export const useFolderStore = create<FolderStore>(
  (set) => ({
    folders: [],

    addFolder: (folder) =>
      set((state) => ({
        folders: [...state.folders, folder],
      })),

    removeFolder: (id) =>
      set((state) => ({
        folders: state.folders.filter(
          (folder) => folder.id !== id
        ),
      })),
  })
);