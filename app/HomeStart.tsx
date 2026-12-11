"use client";

// The home page shows an intro first and the topics after you press start.
// The choice is kept on the device. An inline script in app/page.tsx applies it before paint.
const KEY = "home-started";

export function StartButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      className="btn btn-primary intro-start"
      onClick={() => {
        localStorage.setItem(KEY, "1");
        document.documentElement.dataset.started = "";
        window.scrollTo({ top: 0 });
      }}
    >
      {children}
    </button>
  );
}

export function ShowIntro() {
  return (
    <button
      className="link-btn"
      onClick={() => {
        localStorage.removeItem(KEY);
        delete document.documentElement.dataset.started;
        window.scrollTo({ top: 0 });
      }}
    >
      What can this site do?
    </button>
  );
}
