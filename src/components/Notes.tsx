import { useEffect, useState } from "react";
import type { Note } from "../service/sticky-notes";
import { notes_json } from "../service/sticky-notes";
import { createNote, fetchNotes } from "../service/notes-api";
import AddModal from "./AddModal";
import Card from "./Card";

interface FormData {
  name: string;
  content: string;
  link: string;
  img: string;
}

type FormFieldElement = HTMLInputElement | HTMLTextAreaElement;
type SyncState = "syncing" | "online" | "offline";

const inputClassName =
  "mt-2 w-full rounded-2xl border border-stone-200 bg-white/90 px-4 py-3 text-sm text-stone-900 outline-none transition duration-300 placeholder:text-stone-400 focus:border-stone-900 focus:ring-4 focus:ring-amber-100";
const STORAGE_KEY = "sticky-notes-board";

const getEmptyFormData = (): FormData => ({
  name: "",
  content: "",
  link: "",
  img: "",
});

const isNote = (value: unknown): value is Note => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const note = value as Partial<Note>;

  return (
    typeof note.id === "string" &&
    typeof note.name === "string" &&
    typeof note.content === "string" &&
    typeof note.link === "string" &&
    typeof note.img === "string"
  );
};

const dedupeNotes = (notes: Note[]) => {
  const seen = new Set<string>();

  return notes.filter((note) => {
    if (seen.has(note.id)) {
      return false;
    }

    seen.add(note.id);
    return true;
  });
};

const getInitialNotes = (): Note[] => {
  if (typeof window === "undefined") {
    return notes_json;
  }

  try {
    const storedNotes = window.localStorage.getItem(STORAGE_KEY);

    if (!storedNotes) {
      return notes_json;
    }

    const parsedNotes: unknown = JSON.parse(storedNotes);

    if (!Array.isArray(parsedNotes)) {
      return notes_json;
    }

    const validNotes = parsedNotes.filter(isNote);

    return validNotes.length === parsedNotes.length
      ? dedupeNotes(validNotes)
      : notes_json;
  } catch {
    return notes_json;
  }
};

export default function Notes() {
  const [search, setSearch] = useState("");
  const [stickyNotes, setStickyNotes] = useState<Note[]>(getInitialNotes);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<FormData>(getEmptyFormData);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [syncState, setSyncState] = useState<SyncState>("syncing");
  const [statusMessage, setStatusMessage] = useState(
    "Connecting to backend..."
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedSearch = search.trim().toLowerCase();
  const filteredNotes = stickyNotes.filter((note) => {
    if (!normalizedSearch) {
      return true;
    }

    return `${note.name} ${note.content}`
      .toLowerCase()
      .includes(normalizedSearch);
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stickyNotes));
  }, [stickyNotes]);

  useEffect(() => {
    let isActive = true;

    const loadNotes = async () => {
      try {
        const apiNotes = await fetchNotes();

        if (!isActive) {
          return;
        }

        setStickyNotes((current) => dedupeNotes([...apiNotes, ...current]));
        setSyncState("online");
        setStatusMessage("Backend connected. New sticky notes will sync.");
      } catch {
        if (!isActive) {
          return;
        }

        setSyncState("offline");
        setStatusMessage(
          "Backend is offline right now. Using browser-saved notes for now."
        );
      }
    };

    void loadNotes();

    return () => {
      isActive = false;
    };
  }, []);

  const closeModal = () => {
    setShowModal(false);
    setErrors({});
    setFormData(getEmptyFormData());
    setIsSubmitting(false);
  };

  const handleChange = (event: React.ChangeEvent<FormFieldElement>) => {
    const fieldName = event.target.name as keyof FormData;
    const { value } = event.target;

    setFormData((current) => ({
      ...current,
      [fieldName]: value,
    }));

    setErrors((current) => {
      if (!current[fieldName]) {
        return current;
      }

      return {
        ...current,
        [fieldName]: undefined,
      };
    });
  };

  const validate = () => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.content.trim()) {
      newErrors.content = "Content is required";
    }

    if (!formData.link.trim()) {
      newErrors.link = "Link is required";
    }

    if (!formData.img.trim()) {
      newErrors.img = "Image is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleAddNotes = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const noteDraft = {
      name: formData.name.trim(),
      content: formData.content.trim(),
      link: formData.link.trim(),
      img: formData.img.trim(),
    };

    setIsSubmitting(true);

    try {
      const savedNote = await createNote(noteDraft);

      setStickyNotes((current) => [savedNote, ...current]);
      setSyncState("online");
      setStatusMessage("Saved to backend successfully.");
      closeModal();
    } catch {
      const fallbackNote: Note = {
        id: crypto.randomUUID(),
        ...noteDraft,
      };

      setStickyNotes((current) => [fallbackNote, ...current]);
      setSyncState("offline");
      setStatusMessage(
        "Saved in this browser only because the backend could not be reached."
      );
      closeModal();
    }
  };

  const statusStyles =
    syncState === "online"
      ? "border-emerald-200/70 bg-emerald-50/85 text-emerald-950"
      : syncState === "offline"
        ? "border-amber-200/70 bg-amber-50/85 text-amber-950"
        : "border-stone-200/70 bg-white/75 text-stone-700";

  const statusDot =
    syncState === "online"
      ? "bg-emerald-500"
      : syncState === "offline"
        ? "bg-amber-500"
        : "bg-stone-400";

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_320px]">
          <div className="space-y-6">
            <div className="overflow-hidden rounded-[34px] border border-white/70 bg-white/75 p-6 shadow-[0_28px_80px_-34px_rgba(68,40,16,0.45)] backdrop-blur sm:p-8">
              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/90 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-600 shadow-sm">
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      Smart pinboard
                    </span>
                    <h1 className="font-display mt-4 text-4xl font-semibold leading-tight text-stone-950 sm:text-5xl">
                      Your sticky notes, with backend storage now in the loop.
                    </h1>
                    <p className="mt-4 max-w-xl text-base leading-7 text-stone-600">
                      Save tutorials, references, and inspiration in a board
                      that feels cleaner to scan, easier to search, and ready
                      to sync through an API.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:w-[290px]">
                    <div className="rounded-[24px] bg-stone-950 p-4 text-stone-50 shadow-[0_18px_40px_-24px_rgba(28,17,8,0.8)]">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">
                        Total notes
                      </p>
                      <p className="mt-3 text-3xl font-semibold">
                        {stickyNotes.length}
                      </p>
                      <p className="mt-1 text-xs text-stone-400">
                        Local UI with backend-ready storage.
                      </p>
                    </div>

                    <div className="rounded-[24px] border border-amber-200/70 bg-amber-50/80 p-4 shadow-[0_18px_40px_-24px_rgba(120,84,24,0.3)]">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-800">
                        Showing
                      </p>
                      <p className="mt-3 text-3xl font-semibold text-stone-950">
                        {filteredNotes.length}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        {normalizedSearch
                          ? `Matches for "${search.trim()}".`
                          : "Everything on your board."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className={`rounded-[24px] border px-4 py-3 ${statusStyles}`}>
                  <div className="flex items-start gap-3">
                    <span className={`mt-1 h-2.5 w-2.5 rounded-full ${statusDot}`} />
                    <div>
                      <p className="text-sm font-semibold">
                        {syncState === "online"
                          ? "Backend connected"
                          : syncState === "offline"
                            ? "Backend unavailable"
                            : "Checking backend"}
                      </p>
                      <p className="mt-1 text-sm leading-6">{statusMessage}</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
                  <label className="relative block">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-stone-400">
                      <svg
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9 3.5a5.5 5.5 0 1 0 3.473 9.765l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.629-3.63A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <input
                      type="search"
                      aria-label="Search notes"
                      placeholder="Search by title or description"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      className="w-full rounded-[22px] border border-stone-200 bg-white/95 py-4 pl-12 pr-4 text-sm text-stone-900 shadow-sm outline-none transition duration-300 placeholder:text-stone-400 focus:border-stone-900 focus:ring-4 focus:ring-amber-100"
                    />
                  </label>

                  <button
                    type="button"
                    title="Add sticky note"
                    onClick={() => setShowModal(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-[22px] bg-stone-950 px-6 py-4 text-sm font-semibold text-white shadow-[0_16px_30px_-18px_rgba(28,17,8,0.9)] transition duration-300 hover:bg-stone-800"
                  >
                    <span className="text-lg leading-none">+</span>
                    Add sticky
                  </button>
                </div>
              </div>
            </div>

            {filteredNotes.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                {filteredNotes.map((note, index) => (
                  <Card key={note.id} note={note} index={index} />
                ))}
              </div>
            ) : (
              <div className="rounded-[30px] border border-dashed border-stone-300 bg-white/65 p-10 text-center shadow-[0_24px_70px_-36px_rgba(68,40,16,0.45)] backdrop-blur">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-950 text-white shadow-lg">
                  <svg
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 3.5a5.5 5.5 0 1 0 3.473 9.765l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.629-3.63A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <h2 className="font-display mt-5 text-2xl font-semibold text-stone-950">
                  Nothing matched that search.
                </h2>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  Try a broader word, or create a fresh note to expand your
                  board.
                </p>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="mt-6 inline-flex items-center rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-stone-800"
                >
                  Create a new note
                </button>
              </div>
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-[30px] border border-amber-200/60 bg-amber-50/85 p-6 shadow-[0_24px_70px_-40px_rgba(120,84,24,0.35)]">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
                Quick tip
              </p>
              <p className="mt-3 text-sm leading-6 text-amber-950">
                Run the API server with `npm run server`, then the app can read
                and save sticky notes through `/api/notes`.
              </p>
            </div>
            <div className="rounded-[30px] border border-amber-200/60 bg-amber-50/85 p-6 shadow-[0_24px_70px_-40px_rgba(120,84,24,0.35)]">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
                Better scanning
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-950">
                Recent notes, totals, search, and backend status are visible
                without feeling crowded.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <AddModal
        isOpen={showModal}
        title="Add a fresh sticky note"
        description="Drop in a title, short description, resource link, and preview image to keep your board visually rich."
        onClose={closeModal}
      >
        <form
          onSubmit={handleAddNotes}
          autoComplete="off"
          className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_260px]"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-stone-700">
                Note title
              </label>
              <input
                type="text"
                name="name"
                placeholder="React hooks, DSA roadmap, design ideas..."
                value={formData.name}
                onChange={handleChange}
                className={inputClassName}
              />
              {errors.name && (
                <p className="mt-2 text-sm text-rose-500">{errors.name}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-stone-700">
                Short description
              </label>
              <textarea
                name="content"
                rows={4}
                placeholder="Add a short line explaining why this note matters."
                value={formData.content}
                onChange={handleChange}
                className={`${inputClassName} resize-none`}
              />
              {errors.content && (
                <p className="mt-2 text-sm text-rose-500">{errors.content}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-stone-700">
                Resource URL
              </label>
              <input
                type="url"
                name="link"
                placeholder="https://example.com"
                value={formData.link}
                onChange={handleChange}
                className={inputClassName}
              />
              {errors.link && (
                <p className="mt-2 text-sm text-rose-500">{errors.link}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-stone-700">
                Image URL
              </label>
              <input
                type="url"
                name="img"
                placeholder="https://image-link.com/preview.jpg"
                value={formData.img}
                onChange={handleChange}
                className={inputClassName}
              />
              {errors.img && (
                <p className="mt-2 text-sm text-rose-500">{errors.img}</p>
              )}
            </div>
          </div>

          <div className="rounded-[28px] bg-stone-950 p-5 text-white shadow-[0_20px_60px_-24px_rgba(28,17,8,0.85)]">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-stone-400">
              Live preview
            </p>

            <div className="mt-4 overflow-hidden rounded-[22px] border border-white/10 bg-white/10">
              {formData.img ? (
                <img
                  src={formData.img}
                  alt="Preview card"
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 items-end bg-gradient-to-br from-amber-300/20 via-transparent to-rose-300/20 p-5">
                  <p className="text-sm leading-6 text-stone-300">
                    Your image preview will appear here.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5">
              <h3 className="font-display text-2xl font-semibold">
                {formData.name || "Your note title"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-stone-300">
                {formData.content ||
                  "A short description helps the card feel cleaner and easier to scan."}
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end lg:col-span-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-full border border-stone-200 px-5 py-3 text-sm font-semibold text-stone-600 transition duration-300 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-400"
            >
              {isSubmitting ? "Saving..." : "Add note"}
            </button>
          </div>
        </form>
      </AddModal>
    </>
  );
}
