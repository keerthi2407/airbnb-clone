import { create } from "zustand";

interface FindoraModalStore {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const useFindoraModal = create<FindoraModalStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));

export default useFindoraModal;
