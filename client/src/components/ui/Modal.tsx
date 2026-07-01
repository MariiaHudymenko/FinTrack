import { type ReactNode, useEffect } from "react";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxWidth?: string;
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-lg",
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div
        className={`w-full ${maxWidth} bg-white rounded-2xl shadow-xl border border-[#e5dad3] p-6 relative`}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[#9a847b] hover:text-[#5c4b44]"
        >
          ✕
        </button>

        {title && (
          <h2 className="text-xl font-semibold mb-4 text-[#4a3d35]">{title}</h2>
        )}

        {children}
      </div>
    </div>
  );
}
