import { useState } from "react";

export const useDirectorListModal = () => {
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const openModal = (): void => {
    console.log("open");
    setModalOpen(true);
  };

  const closeModal = (): void => {
    setModalOpen(false);
  };

  return {
    modalOpen,
    openModal,
    closeModal,
  };
};
