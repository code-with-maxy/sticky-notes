import { useEffect } from "react";

interface Params {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  theme: "light" | "dark";
  children: React.ReactNode;
}

function AddModal({
  isOpen,
  onClose,
  title,
  description,
  theme,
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

  const isDarkTheme = theme === "dark";

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto px-3 py-3 backdrop-blur-md sm:px-4 sm:py-6 ${
        isDarkTheme ? "bg-black/60" : "bg-stone-950/50"
      }`}
      onClick={onClose}
    >
      <div
        className={`relative mx-auto my-auto w-full max-w-4xl overflow-y-auto rounded-[26px] border p-4 shadow-[0_30px_80px_-30px_rgba(34,18,7,0.55)] sm:max-h-[calc(100vh-3rem)] sm:rounded-[30px] sm:p-8 ${
          isDarkTheme
            ? "border-white/10 bg-[#191513]/96"
            : "border-white/60 bg-white/95"
        }`}
        style={{ maxHeight: "calc(100vh - 1.5rem)" }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-300 via-amber-300 to-rose-300" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className={`absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border transition duration-300 ${
            isDarkTheme
              ? "border-white/10 bg-white/5 text-stone-300 hover:border-white/20 hover:text-white"
              : "border-stone-200 bg-white/85 text-stone-500 hover:border-stone-300 hover:text-stone-900"
          }`}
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

        <div className="mb-6 pr-12 sm:pr-14">
          <p
            className={`text-xs font-semibold uppercase tracking-[0.34em] ${
              isDarkTheme ? "text-stone-500" : "text-stone-400"
            }`}
          >
            Create note
          </p>
          {title && (
            <h2
              className={`font-display mt-3 text-2xl font-semibold sm:text-3xl ${
                isDarkTheme ? "text-stone-50" : "text-stone-950"
              }`}
            >
              {title}
            </h2>
          )}
          {description && (
            <p
              className={`mt-3 max-w-2xl text-sm leading-6 ${
                isDarkTheme ? "text-stone-300" : "text-stone-600"
              }`}
            >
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
