import { Fragment, useEffect, useState, useRef, useLayoutEffect } from "react";
import { ArrowUp, ArrowDownRight } from "lucide-react";
import { PROJECTS } from "../data/site";
import ProjectArt from "./ProjectArt";
import CaseStudy from "./CaseStudy";
import Filter from "./Filter";

const singleColumn = matchMedia("(max-width: 700px)");
function linkedProject() {
  return PROJECTS.find((p) => location.hash === "#case-" + p.id);
}

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [selected, select] = useState(linkedProject);
  const [narrow, setNarrow] = useState(singleColumn.matches);
  const detail = useRef<HTMLElement>(null);
  const shown = PROJECTS.filter((p) => filter === "All" || p.cat === filter);
  // Place the study after the selected row, keeping reading and tab order together.
  const index = shown.findIndex((p) => p === selected);
  const rowEnd =
    narrow || index % 2 !== 0 ? index : Math.min(index + 1, shown.length - 1);

  // History traversal can revisit a study before React commits the previous
  // hash change. Reposition the existing section as well as newly mounted ones.
  function revealCase() {
    const section = detail.current;
    if (!section || location.hash !== "#" + section.id) return;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
  }

  useEffect(() => {
    function update() {
      const item = linkedProject();
      if (item) {
        setFilter((current) => (current === item.cat ? current : "All"));
        select(item);
        revealCase();
      } else if (
        location.hash.startsWith("#project-") ||
        location.hash === "#projects" ||
        !location.hash
      ) {
        select(undefined);
      }
    }
    function resize() {
      setNarrow(singleColumn.matches);
    }
    singleColumn.addEventListener("change", resize);
    window.addEventListener("hashchange", update);
    return () => {
      singleColumn.removeEventListener("change", resize);
      window.removeEventListener("hashchange", update);
    };
  }, []);
  useLayoutEffect(revealCase, [selected]);

  return (
    <section id="projects" aria-labelledby="work-title">
      <div className="headline">
        <div>
          <div className="eyebrow">Case studies</div>
          <h2 id="work-title">Selected work</h2>
        </div>
        <Filter
          items={PROJECTS.map((p) => p.cat)}
          current={filter}
          set={(category) => {
            if (category === filter) return;
            setFilter(category);
            select(undefined);
            if (
              location.hash.startsWith("#case-") ||
              location.hash.startsWith("#project-")
            )
              history.replaceState(history.state, "", "#projects");
          }}
        />
      </div>
      <div className="cards">
        {shown.map((p, i) => (
          <Fragment key={p.id}>
            <article className={"card " + p.id} id={"project-" + p.id}>
              <ProjectArt id={p.id} />
              <div className="inside">
                <h3>{p.id === "snap" ? p.name : p.full}</h3>
                <small>{p.tools}</small>
                <p>{p.summary}</p>
                <a
                  className="text"
                  href={"#case-" + p.id}
                  aria-label={"View case study for " + p.name}
                >
                  View case study <ArrowDownRight />
                </a>
              </div>
            </article>
            {selected && i === rowEnd && (
              <article
                key={selected.id}
                className={"case " + selected.id}
                tabIndex={-1}
                id={"case-" + selected.id}
                ref={detail}
                aria-labelledby={"title-" + selected.id}
              >
                <CaseStudy id={selected.id} />
                <a className="text" href={"#project-" + selected.id}>
                  Back to project <ArrowUp />
                </a>
              </article>
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
