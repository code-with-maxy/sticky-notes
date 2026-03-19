import type { Note } from "../service/sticky-notes";

type CardProps = {
  note: Note;
  index: number;
  theme: "light" | "dark";
};

const accentThemes = [
  {
    panel: "from-amber-200/45 via-transparent to-rose-100/55",
    badge: "bg-white/85 text-stone-700",
    button: "bg-stone-950 text-white hover:bg-stone-800",
  },
  {
    panel: "from-sky-200/45 via-transparent to-cyan-100/55",
    badge: "bg-white/85 text-sky-900",
    button: "bg-sky-950 text-white hover:bg-sky-800",
  },
  {
    panel: "from-emerald-200/45 via-transparent to-lime-100/55",
    badge: "bg-white/85 text-emerald-900",
    button: "bg-emerald-950 text-white hover:bg-emerald-800",
  },
];

const fallbackImage =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f6d7a7" />
          <stop offset="100%" stop-color="#f0b9a5" />
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#bg)" />
      <circle cx="520" cy="90" r="56" fill="rgba(255,255,255,0.38)" />
      <rect x="60" y="110" rx="24" ry="24" width="520" height="260" fill="rgba(255,255,255,0.6)" />
      <text x="320" y="240" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="36" fill="#3b2a1d">
        Sticky Preview
      </text>
      <text x="320" y="285" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#694a34">
        Add an image link for a richer card
      </text>
    </svg>
  `);

function getSourceLabel(link: string) {
  try {
    const hostname = new URL(link).hostname.replace(/^www\./, "");
    const [sourceName] = hostname.split(".");
    return sourceName ? sourceName.toUpperCase() : "LINK";
  } catch {
    return "LINK";
  }
}

function Card({ note, index, theme }: CardProps) {
  const accentTheme = accentThemes[index % accentThemes.length];
  const sourceLabel = getSourceLabel(note.link);
  const isDarkTheme = theme === "dark";

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] border transition duration-300 hover:-translate-y-1 sm:rounded-[28px] ${
        isDarkTheme
          ? "border-white/10 bg-[#1d1917]/92 shadow-[0_18px_50px_-26px_rgba(0,0,0,0.65)] hover:shadow-[0_28px_80px_-28px_rgba(0,0,0,0.8)]"
          : "border-white/70 bg-white/90 shadow-[0_18px_50px_-26px_rgba(72,41,18,0.45)] hover:shadow-[0_28px_80px_-28px_rgba(72,41,18,0.55)]"
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentTheme.panel}`}
      />

      <a
        href={note.link}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block overflow-hidden"
      >
        <img
          className="h-44 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-48 lg:h-52"
          src={note.img}
          alt={`${note.name} preview`}
          onError={(event) => {
            event.currentTarget.src = fallbackImage;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/10 to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4">
          <span
            className={`rounded-full border border-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] shadow-sm ${accentTheme.badge}`}
          >
            {sourceLabel}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm ${
              isDarkTheme
                ? "bg-black/55 text-white"
                : "bg-white/90 text-stone-700"
            }`}
          >
            #{String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </a>

      <div className="relative flex flex-1 flex-col justify-between gap-5 p-4 sm:p-5">
        <div className="space-y-3">
          <h3
            className={`font-display text-xl font-semibold leading-tight sm:text-[1.35rem] ${
              isDarkTheme ? "text-stone-50" : "text-stone-950"
            }`}
          >
            {note.name}
          </h3>
          <p
            className={`text-sm leading-6 ${
              isDarkTheme ? "text-stone-300" : "text-stone-600"
            }`}
          >
            {note.content}
          </p>
        </div>

        <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span
            className={`text-xs font-semibold uppercase tracking-[0.28em] ${
              isDarkTheme ? "text-stone-500" : "text-stone-400"
            }`}
          >
            Pinned resource
          </span>
          <a
            href={note.link}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${accentTheme.button}`}
          >
            Open note
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M4.25 10a.75.75 0 0 1 .75-.75h8.19L9.22 5.28a.75.75 0 1 1 1.06-1.06l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 0 1-1.06-1.06l3.97-3.97H5A.75.75 0 0 1 4.25 10Z"
                clipRule="evenodd"
              />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}

export default Card;
