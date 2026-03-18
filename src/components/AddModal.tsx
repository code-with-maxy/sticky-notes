import { useEffect } from "react";

interface Params {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
}

function AddModal({
  isOpen,
  onClose,
  title,
  description,
  children,
}: Params) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 px-4 py-8 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-[30px] border border-white/60 bg-white/95 p-6 shadow-[0_30px_80px_-30px_rgba(34,18,7,0.55)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-300 via-amber-300 to-rose-300" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white/85 text-stone-500 transition duration-300 hover:border-stone-300 hover:text-stone-900"
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-5 w-5"
          >
            <path
              fillRule="evenodd"
              d="M4.22 4.22a.75.75 0 0 1 1.06 0L10 8.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L11.06 10l4.72 4.72a.75.75 0 1 1-1.06 1.06L10 11.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L8.94 10 4.22 5.28a.75.75 0 0 1 0-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <div className="mb-6 pr-12">
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-stone-400">
            Create note
          </p>
          {title && (
            <h2 className="font-display mt-3 text-3xl font-semibold text-stone-950">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">
              {description}
            </p>
          )}
        </div>

        {children}
      </div>
    </div>
  );
}

export default AddModal;
