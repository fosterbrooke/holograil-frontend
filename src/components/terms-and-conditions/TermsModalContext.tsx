// context/ModalContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ModalContextType {
  isTermsModalOpen: boolean;
  openTermsModal: () => void;
  closeTermsModal: () => void;
}

const TermsModalContext = createContext<ModalContextType | undefined>(undefined);

export const useTermsModal = () => {
  const context = useContext(TermsModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
};

export const TermsModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  const openTermsModal = () => setIsTermsModalOpen(true);
  const closeTermsModal = () => setIsTermsModalOpen(false);

  return (
    <TermsModalContext.Provider value={{ isTermsModalOpen, openTermsModal, closeTermsModal }}>
      {children}
    </TermsModalContext.Provider>
  );
};
