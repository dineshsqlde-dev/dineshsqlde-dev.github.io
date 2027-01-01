import { useEffect } from "react";

// Let CSS handle the animations. Only track pointer position on devices with
// a precise pointer and enough capacity for parallax and lighting.
function trackPointer(el: HTMLElement) {
  const move = (event: PointerEvent) => {
    if (
      event.pointerType !== "mouse" ||
      document.documentElement.hasAttribute("data-paused")
    )
      return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty(
      "--x",
      String((event.clientX - rect.left) / rect.width - 0.5),
    );
    el.style.setProperty(
      "--y",
      String((event.clientY - rect.top) / rect.height - 0.5),
    );
  };
  const reset = () => {
    el.style.removeProperty("--x");
    el.style.removeProperty("--y");
  };
  el.addEventListener("pointermove", move, { passive: true });
  el.addEventListener("pointerleave", reset);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", reset);
    reset();
  };
}

export default function useReveal() {
  useEffect(() => {
    const lowPower =
      navigator.hardwareConcurrency <= 2 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ??
        8) <= 2;
    document.documentElement.toggleAttribute("data-lite", lowPower);
    const media = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let cleanups: Array<() => void> = [];
    function watch() {
      cleanups.forEach((fn) => fn());
      cleanups = [];
      if (!lowPower && media.matches) {
        cleanups = Array.from(
          document.querySelectorAll<HTMLElement>(
            ".picture,.card,.intro .btn,.cta .btn",
          ),
          trackPointer,
        );
      }
    }
    watch();
    media.addEventListener("change", watch);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target.matches(".hero,.cta")) {
          entry.target.classList.toggle("offscreen", !entry.isIntersecting);
        } else if (entry.isIntersecting) {
          entry.target.classList.add("arrive");
          observer.unobserve(entry.target);
        }
      }
    });
    document
      .querySelectorAll(".hero,.cta,.bio,.cards,.lower,.credential-list")
      .forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      media.removeEventListener("change", watch);
      cleanups.forEach((fn) => fn());
    };
  }, []);
}
