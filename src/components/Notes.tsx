import { useEffect, useState } from "react";
import type { Note } from "../service/sticky-notes";
import { createNote, fetchNotes } from "../service/notes-api";
import AddModal from "./AddModal";
import Card from "./Card";
import LanyardBadge from "./LanyardBadge";

interface FormData {
  name: string;
  content: string;
  link: string;
  img: string;
}

type FormFieldElement = HTMLInputElement | HTMLTextAreaElement;
type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "sticky-notes-theme";

const getEmptyFormData = (): FormData => ({
  name: "",
  content: "",
  link: "",
  img: "",
});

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

const getInitialTheme = (): ThemeMode => {
  if (typeof window === "undefined") {
    return "light";
  }

  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export default function Notes() {
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<FormData>(getEmptyFormData);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stickyNotes, setStickyNotes] = useState<Note[]>([]);
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const normalizedSearch = search.trim().toLowerCase();
  const filteredNotes = stickyNotes.filter((note) => {
    if (!normalizedSearch) {
      return true;
    }

    return `${note.name} ${note.content}`
      .toLowerCase()
      .includes(normalizedSearch);
  });
  const totalNotesLabel = `${stickyNotes.length} ${
    stickyNotes.length === 1 ? "note" : "notes"
  } added in total`;
  const showingNotesLabel = normalizedSearch
    ? `${filteredNotes.length} ${
        filteredNotes.length === 1 ? "note" : "notes"
      } matching "${search.trim()}"`
    : "Everything on your board";
  const isDarkTheme = theme === "dark";

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    let isActive = true;

    const loadNotes = async () => {
      setIsLoading(true);
      setApiError("");

      try {
        const apiNotes = await fetchNotes();

        if (!isActive) {
          return;
        }

        setStickyNotes(dedupeNotes(apiNotes));
      } catch {
        if (!isActive) {
          return;
        }

        setApiError("Could not load notes from the server.");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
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

  const openModal = () => {
    setApiError("");
    setShowModal(true);
  };

  const handleThemeToggle = () => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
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

    setApiError("");
    setIsSubmitting(true);

    try {
      const savedNote = await createNote(noteDraft);
      setStickyNotes((current) => dedupeNotes([savedNote, ...current]));
      closeModal();
    } catch {
      setApiError("Could not save note. Please try again.");
      setIsSubmitting(false);
    }
  };

  const shellPanelClasses = isDarkTheme
    ? "border-white/10 bg-white/5 shadow-[0_28px_80px_-34px_rgba(0,0,0,0.7)]"
    : "border-white/70 bg-white/75 shadow-[0_28px_80px_-34px_rgba(68,40,16,0.45)]";

  const badgeClasses = isDarkTheme
    ? "border-white/10 bg-white/5 text-stone-300"
    : "border-stone-200 bg-white/90 text-stone-600";

  const searchInputClasses = isDarkTheme
    ? "border-white/10 bg-white/5 text-stone-100 placeholder:text-stone-500 focus:border-amber-300 focus:ring-amber-500/15"
    : "border-stone-200 bg-white/95 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:ring-amber-100";

  const pillBaseClasses =
    "inline-flex items-center gap-3 rounded-full border px-4 py-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md";

  const inputClassName = `mt-2 w-full rounded-2xl border px-4 py-3 text-sm outline-none transition duration-300 ${
    isDarkTheme
      ? "border-white/10 bg-white/5 text-stone-100 placeholder:text-stone-500 focus:border-amber-300 focus:ring-4 focus:ring-amber-500/15"
      : "border-stone-200 bg-white/90 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:ring-4 focus:ring-amber-100"
  }`;

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="space-y-6">
          <div
            className={`overflow-hidden rounded-[34px] border p-5 backdrop-blur sm:p-8 ${shellPanelClasses}`}
          >
            <div className="flex flex-col gap-6 sm:gap-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] border shadow-sm ${
                      isDarkTheme
                        ? "border-white/10 bg-amber-300 text-stone-950"
                        : "border-amber-200 bg-white text-amber-700"
                    }`}
                  >
                    <svg
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-7 w-7"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7.5 4.5h6.879a2.25 2.25 0 0 1 1.591.659l2.871 2.871a2.25 2.25 0 0 1 .659 1.591V18a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 6 18V6A1.5 1.5 0 0 1 7.5 4.5Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 9.75h6M9 13.5h6M9 17.25h3.75"
                      />
                    </svg>
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.28em] ${
                        isDarkTheme ? "text-stone-500" : "text-stone-400"
                      }`}
                    >
                      Sticky Notes
                    </p>
                    <p
                      className={`mt-1 text-sm leading-6 ${
                        isDarkTheme ? "text-stone-300" : "text-stone-600"
                      }`}
                    >
                      Capture ideas, links, and learning notes in one place.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleThemeToggle}
                    aria-label={`Switch to ${
                      isDarkTheme ? "light" : "dark"
                    } theme`}
                    className={`inline-flex w-fit items-center gap-3 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-300 ${
                      isDarkTheme
                        ? "border-white/10 bg-white/5 text-stone-100 hover:border-white/20 hover:bg-white/10"
                        : "border-stone-200 bg-white/95 text-stone-700 hover:border-stone-300 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
                        isDarkTheme
                          ? "bg-amber-300 text-stone-950"
                          : "bg-stone-950 text-white"
                      }`}
                    >
                      {isDarkTheme ? "L" : "D"}
                    </span>
                    <span>{isDarkTheme ? "Light theme" : "Dark theme"}</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-start">
                <div className="max-w-4xl">
                  <span
                    className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] shadow-sm ${badgeClasses}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Quick capture
                  </span>
                  <h1
                    className={`mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl ${
                      isDarkTheme ? "text-stone-50" : "text-stone-950"
                    }`}
                  >
                    One board for notes, links, and the ideas you want to keep
                    close.
                  </h1>
                  <p
                    className={`mt-4 max-w-3xl text-base leading-7 ${
                      isDarkTheme ? "text-stone-300" : "text-stone-600"
                    }`}
                  >
                    A smarter way to capture, organize, and revisit your ideas.
                    Save what matters, find it quickly.
                  </p>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <div className="group relative">
                      <div
                        className={`${pillBaseClasses} ${
                          isDarkTheme
                            ? "border-white/10 bg-white/5 hover:border-white/20"
                            : "border-stone-200 bg-white/92 hover:border-stone-300"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${
                              isDarkTheme ? "text-stone-500" : "text-stone-400"
                            }`}
                          >
                            Added
                          </p>
                          <p
                            className={`mt-1 text-sm font-medium ${
                              isDarkTheme ? "text-stone-300" : "text-stone-600"
                            }`}
                          >
                            Total notes
                          </p>
                        </div>
                        <span
                          className={`inline-flex h-12 min-w-[3rem] items-center justify-center rounded-full px-3 text-xl font-semibold ${
                            isDarkTheme
                              ? "bg-amber-300 text-stone-950"
                              : "bg-stone-950 text-white"
                          }`}
                        >
                          {stickyNotes.length}
                        </span>
                      </div>
                      <div
                        className={`pointer-events-none absolute left-1/2 top-full z-10 mt-3 hidden w-max -translate-x-1/2 rounded-2xl px-4 py-2 text-sm shadow-lg transition duration-200 group-hover:block ${
                          isDarkTheme
                            ? "bg-stone-100 text-stone-950"
                            : "bg-stone-950 text-white"
                        } sm:block sm:opacity-0 sm:group-hover:translate-y-0.5 sm:group-hover:opacity-100`}
                      >
                        {totalNotesLabel}
                      </div>
                    </div>

                    <div className="group relative">
                      <div
                        className={`${pillBaseClasses} ${
                          isDarkTheme
                            ? "border-amber-400/20 bg-amber-300/10 hover:border-amber-300/35"
                            : "border-amber-200/80 bg-amber-50/90 hover:border-amber-300"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${
                              isDarkTheme
                                ? "text-amber-200/80"
                                : "text-amber-700"
                            }`}
                          >
                            Showing
                          </p>
                          <p
                            className={`mt-1 text-sm font-medium ${
                              isDarkTheme ? "text-stone-300" : "text-stone-600"
                            }`}
                          >
                            On this board
                          </p>
                        </div>
                        <span
                          className={`inline-flex h-12 min-w-[3rem] items-center justify-center rounded-full px-3 text-xl font-semibold shadow-sm ${
                            isDarkTheme
                              ? "bg-[#2d241f] text-stone-50"
                              : "bg-white text-stone-950"
                          }`}
                        >
                          {filteredNotes.length}
                        </span>
                      </div>
                      <div
                        className={`pointer-events-none absolute left-1/2 top-full z-10 mt-3 hidden max-w-[18rem] -translate-x-1/2 rounded-2xl border px-4 py-2 text-sm shadow-lg transition duration-200 group-hover:block ${
                          isDarkTheme
                            ? "border-white/10 bg-[#211b18] text-stone-200"
                            : "border-amber-200/80 bg-white text-stone-700"
                        } sm:block sm:opacity-0 sm:group-hover:translate-y-0.5 sm:group-hover:opacity-100`}
                      >
                        {showingNotesLabel}
                      </div>
                    </div>
                  </div>
                </div>

                <LanyardBadge theme={theme} />
              </div>

              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
                <label className="relative block">
                  <span
                    className={`pointer-events-none absolute inset-y-0 left-4 flex items-center ${
                      isDarkTheme ? "text-stone-500" : "text-stone-400"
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
                    className={`w-full rounded-[22px] border py-4 pl-12 pr-4 text-sm shadow-sm outline-none transition duration-300 ${searchInputClasses}`}
                  />
                </label>

                <button
                  type="button"
                  title="Add sticky note"
                  onClick={openModal}
                  className={`inline-flex items-center justify-center gap-2 rounded-[22px] px-6 py-4 text-sm font-semibold transition duration-300 ${
                    isDarkTheme
                      ? "bg-amber-300 text-stone-950 shadow-[0_16px_30px_-18px_rgba(0,0,0,0.8)] hover:bg-amber-200"
                      : "bg-stone-950 text-white shadow-[0_16px_30px_-18px_rgba(28,17,8,0.9)] hover:bg-stone-800"
                  }`}
                >
                  <span className="text-lg leading-none">+</span>
                  Add sticky
                </button>
              </div>
            </div>
          </div>

          {apiError && (
            <div
              className={`rounded-[24px] border px-4 py-3 text-sm ${
                isDarkTheme
                  ? "border-rose-400/25 bg-rose-500/10 text-rose-100"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {apiError}
            </div>
          )}

          {isLoading ? (
            <div
              className={`rounded-[30px] border border-dashed p-8 text-center backdrop-blur sm:p-10 ${
                isDarkTheme
                  ? "border-white/10 bg-white/5 text-stone-200 shadow-[0_24px_70px_-36px_rgba(0,0,0,0.7)]"
                  : "border-stone-300 bg-white/65 text-stone-700 shadow-[0_24px_70px_-36px_rgba(68,40,16,0.45)]"
              }`}
            >
              Loading your notes...
            </div>
          ) : filteredNotes.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredNotes.map((note, index) => (
                <Card key={note.id} note={note} index={index} theme={theme} />
              ))}
            </div>
          ) : (
            <div
              className={`rounded-[30px] border border-dashed p-8 text-center backdrop-blur sm:p-10 ${
                isDarkTheme
                  ? "border-white/10 bg-white/5 shadow-[0_24px_70px_-36px_rgba(0,0,0,0.7)]"
                  : "border-stone-300 bg-white/65 shadow-[0_24px_70px_-36px_rgba(68,40,16,0.45)]"
              }`}
            >
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full shadow-lg ${
                  isDarkTheme
                    ? "bg-amber-300 text-stone-950"
                    : "bg-stone-950 text-white"
                }`}
              >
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
              <h2
                className={`font-display mt-5 text-2xl font-semibold ${
                  isDarkTheme ? "text-stone-50" : "text-stone-950"
                }`}
              >
                Nothing matched that search.
              </h2>
              <p
                className={`mt-3 text-sm leading-6 ${
                  isDarkTheme ? "text-stone-300" : "text-stone-600"
                }`}
              >
                Try a broader word, or create a fresh note to expand your
                board.
              </p>
              <button
                type="button"
                onClick={openModal}
                className={`mt-6 inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold transition duration-300 ${
                  isDarkTheme
                    ? "bg-amber-300 text-stone-950 hover:bg-amber-200"
                    : "bg-stone-950 text-white hover:bg-stone-800"
                }`}
              >
                Create a new note
              </button>
            </div>
          )}
        </div>
      </section>

      <AddModal
        isOpen={showModal}
        title="Add a fresh sticky note"
        description="Drop in a title, short description, resource link, and preview image to keep your board visually rich."
        onClose={closeModal}
        theme={theme}
      >
        <form
          onSubmit={handleAddNotes}
          autoComplete="off"
          className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_240px]"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                className={`text-sm font-semibold ${
                  isDarkTheme ? "text-stone-200" : "text-stone-700"
                }`}
              >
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
              <label
                className={`text-sm font-semibold ${
                  isDarkTheme ? "text-stone-200" : "text-stone-700"
                }`}
              >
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
              <label
                className={`text-sm font-semibold ${
                  isDarkTheme ? "text-stone-200" : "text-stone-700"
                }`}
              >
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
              <label
                className={`text-sm font-semibold ${
                  isDarkTheme ? "text-stone-200" : "text-stone-700"
                }`}
              >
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

          <div
            className={`rounded-[28px] p-5 shadow-[0_20px_60px_-24px_rgba(28,17,8,0.85)] ${
              isDarkTheme ? "bg-[#100d0b] text-white" : "bg-stone-950 text-white"
            }`}
          >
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

          {apiError && (
            <p className="text-sm text-rose-500 lg:col-span-2">{apiError}</p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end lg:col-span-2">
            <button
              type="button"
              onClick={closeModal}
              className={`rounded-full border px-5 py-3 text-sm font-semibold transition duration-300 ${
                isDarkTheme
                  ? "border-white/10 text-stone-300 hover:border-white/20 hover:bg-white/5 hover:text-white"
                  : "border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`rounded-full px-6 py-3 text-sm font-semibold transition duration-300 disabled:cursor-not-allowed disabled:bg-stone-400 ${
                isDarkTheme
                  ? "bg-amber-300 text-stone-950 hover:bg-amber-200"
                  : "bg-stone-950 text-white hover:bg-stone-800"
              }`}
            >
              {isSubmitting ? "Saving..." : "Add note"}
            </button>
          </div>
        </form>
      </AddModal>
    </>
  );
}
