import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, title, className = "" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className={`bg-white rounded-[2rem] border-4 border-blue-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.2)] max-w-lg w-full p-6 md:p-8 transform transition-all animate-in zoom-in-95 duration-200 ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="mb-6 text-center">
             <h2 className="text-3xl font-title font-bold text-blue-500 drop-shadow-sm">{title}</h2>
             <div className="h-1.5 w-16 bg-blue-100 rounded-full mx-auto mt-2"></div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export default Modal;