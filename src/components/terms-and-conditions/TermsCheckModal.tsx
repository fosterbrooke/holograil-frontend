import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useTermsModal } from './TermsModalContext';

interface TermsCheckModalProps {
  onConfirm: () => void; // The action to be executed on confirmation
}

const TermsCheckModal: React.FC<TermsCheckModalProps> = ({ onConfirm }) => {
  const { isTermsModalOpen, closeTermsModal } = useTermsModal();
  const [termsContent, setTermsContent] = useState<string>("");
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    // Fetch the Markdown file from the public folder
    fetch("/TERMS_AND_CONDITIONS.md")
      .then((res) => res.text())
      .then((text) => setTermsContent(text))
      .catch((err) => console.error("Error fetching the markdown file:", err));
  }, []);

  useEffect(() => {
    if (isTermsModalOpen) {
      setIsVisible(true);
    } else {
      setTimeout(() => setIsVisible(false), 300); // Wait for fade-out animation to complete
    }
  }, [isTermsModalOpen]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[999] grid h-screen w-screen place-items-center 
  bg-black bg-opacity-30 backdrop-blur-sm transition-opacity duration-300 
  ${isTermsModalOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      <div className="relative m-4 p-4 w-1/2 rounded-lg bg-white shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Terms and Conditions</h2>
          <button
            onClick={closeTermsModal}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto">
          <ReactMarkdown>{termsContent}</ReactMarkdown>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={() => {
              onConfirm(); // Execute the callback action
              closeTermsModal(); // Close the modal
            }}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Confirm
          </button>
          <button
            onClick={closeTermsModal}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsCheckModal;
