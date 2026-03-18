import Notes from "./components/Notes";

function App() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(255,219,176,0.75),_transparent_32%),radial-gradient(circle_at_80%_0%,_rgba(255,194,173,0.55),_transparent_28%),linear-gradient(135deg,_#fbf7f1_0%,_#f6eadf_48%,_#f3e5d2_100%)]" />
      <div className="pointer-events-none absolute left-[-6rem] top-24 -z-10 h-72 w-72 rounded-full bg-amber-200/55 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-[-3rem] -z-10 h-80 w-80 rounded-full bg-rose-200/45 blur-3xl" />
      <Notes />
    </main>
  );
}

export default App;
