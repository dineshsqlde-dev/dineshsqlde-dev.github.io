import { useState, useEffect, useRef } from "react";
import { Download, Sun, Moon, Pause, Play, ArrowUp } from "lucide-react";
import { NAV } from "../data/site";
import { resume } from "../config";
function Brand() {
  return (
    <a className="brand" href="#home">
      <img alt="" src="/favicon.svg" width="40" height="40" />
      <span>Dinesh Yarragudi</span>
    </a>
  );
}
function Links({ active = "" }: { active?: string }) {
  return (
    <>
      {NAV.map((n) => (
        <a
          href={"#" + n.toLowerCase()}
          key={n}
          aria-current={n.toLowerCase() === active ? "location" : undefined}
        >
          {n === "Credentials" ? (
            <>
              <span className="long-label">Credentials</span>
              <span className="short-label">Certs</span>
            </>
          ) : (
            n
          )}
        </a>
      ))}
    </>
  );
}
export function Navigation() {
  const [active, setActive] = useState("home");
  const progressBar = useRef<HTMLDivElement>(null);

  const [light, setLight] = useState(
    document.documentElement.classList.contains("light"),
  );
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#f8f9ff" : "#080911");
    try {
      localStorage.setItem("theme", light ? "light" : "dark");
    } catch {}
  }, [light]);
  useEffect(() => {
    const sections = NAV.map((n) => document.getElementById(n.toLowerCase())!);

    const bar = progressBar.current!;
    const header = bar.closest("header")!;
    function scroll() {
      const root = document.documentElement;
      const max = root.scrollHeight - innerHeight;
      const progress = Math.max(0, Math.min(1, scrollY / Math.max(max, 1)));
      const threshold = header.offsetHeight + Math.min(innerHeight * 0.2, 130);
      const current = sections.filter(
        (s) => s.getBoundingClientRect().top <= threshold,
      );
      // Finish layout reads before updating the indicator.
      bar.style.transform = "scaleX(" + progress + ")";
      header.classList.toggle("scrolled", scrollY > 18);
      setActive(
        max - scrollY < 2
          ? "contact"
          : current[current.length - 1]?.id || "home",
      );
    }
    function bookmark() {
      const id =
        location.hash === "#work" ? "projects" : location.hash.slice(1);
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) target.open = true;
      if (target && id !== "home" && !id.startsWith("case-"))
        target.scrollIntoView({ behavior: "instant" });
    }
    bookmark();
    const resized = new ResizeObserver(scroll);
    resized.observe(document.body);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      resized.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  return (
    <header>
      <div className="wrap header-inner">
        <Brand />
        <nav id="navigation" className="links" aria-label="Primary">
          <Links active={active} />
        </nav>
        <div className="controls">
          <button
            className="theme"
            aria-label={"Switch to " + (light ? "dark" : "light") + " mode"}
            onClick={() => setLight(!light)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a download aria-label="Download CV" className="btn cv" href={resume}>
            <span>
              <span className="cv-label">Download </span>CV
            </span>{" "}
            <Download />
          </a>
        </div>
      </div>
      <div className="progress" ref={progressBar} />
    </header>
  );
}
export function Footer() {
  const [paused, set] = useState(false);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-paused", paused);
  }, [paused]);
  return (
    <footer>
      <Brand />
      <nav className="links" aria-label="Footer">
        <Links />
      </nav>
      <div className="controls">
        <button
          className="motion"
          aria-label={paused ? "Resume motion" : "Pause motion"}
          onClick={() => set(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>

        <a className="top" aria-label="Back to top" href="#home">
          <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
