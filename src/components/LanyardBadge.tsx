type LanyardBadgeProps = {
  theme: "light" | "dark";
};

function LanyardBadge({ theme }: LanyardBadgeProps) {
  const isDarkTheme = theme === "dark";

  return (
    <div className="lanyard mx-auto hidden shrink-0 md:block">
      <div
        className={`lanyard__ring ${
          isDarkTheme ? "border-white/20 bg-white/5" : "border-stone-300 bg-white/80"
        }`}
      />
      <div
        className={`lanyard__rope ${
          isDarkTheme
            ? "bg-gradient-to-b from-white/30 via-amber-300/40 to-white/10"
            : "bg-gradient-to-b from-stone-300 via-amber-300 to-stone-200"
        }`}
      />
      <div
        className={`lanyard__clip ${
          isDarkTheme
            ? "border-white/10 bg-[#211b18]/95"
            : "border-white/80 bg-white/95"
        }`}
      />
      <div
        className={`lanyard__card ${
          isDarkTheme
            ? "border-white/10 bg-[#181311]/96 text-stone-50 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.8)]"
            : "border-white/80 bg-white/95 text-stone-950 shadow-[0_24px_70px_-24px_rgba(72,41,18,0.32)]"
        }`}
      >
        <p
          className={`text-[11px] font-semibold uppercase tracking-[0.3em] ${
            isDarkTheme ? "text-stone-400" : "text-stone-500"
          }`}
        >
          Smart pinboard
        </p>
        <h2 className="font-display mt-4 text-4xl font-semibold leading-none">
          Notes
        </h2>
        <p
          className={`mt-4 text-sm leading-6 ${
            isDarkTheme ? "text-stone-300" : "text-stone-600"
          }`}
        >
          A hanging tag for the board's saved ideas and quick links.
        </p>
      </div>
    </div>
  );
}

export default LanyardBadge;
