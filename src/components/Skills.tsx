import {
  Code2,
  Search,
  Database,
  Layers,
  GitBranch,
  Cloud,
  X,
} from "lucide-react";
import { SKILLS, skillIcons as icons } from "../data/site";
import Filter from "./Filter";
export default function Skills({
  query,
  search,
  filter,
  setFilter,
}: {
  query: string;
  filter: string;
  setFilter: (value: string) => void;
  search: (s: string) => void;
}) {
  const categoryIcons: Record<string, typeof Code2> = {
    "Data platforms": Cloud,
    Databases: Database,
    "Engineering practices": GitBranch,
    "Architecture and analytics": Layers,
  };
  const matches = Object.entries(SKILLS)
    .filter(([cat]) => filter === "All" || filter === cat)
    .map(([cat, items]) => ({
      cat,
      items: items.filter((item) =>
        (cat + " " + item).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <section id="skills" className="toolkit" aria-labelledby="skills-title">
      <div className="headline">
        <div>
          <div className="eyebrow">Technical skills</div>
          <h2 id="skills-title">My toolkit</h2>
        </div>
        <div className="search">
          <Search />
          <input
            aria-label="Search skills"
            type="search"
            value={query}
            onChange={(e) => {
              search(e.target.value);
            }}
            placeholder="Search skills"
          />
          {query && (
            <button aria-label="Clear search" onClick={() => search("")}>
              <X />
            </button>
          )}
        </div>
      </div>
      <Filter
        items={Object.keys(SKILLS)}
        current={filter}
        set={(v) => {
          search("");
          setFilter(v);
        }}
      />
      <div className="tool-list" key={filter}>
        {matches.length === 0 && (
          <p role="status">
            No skills match that search.{" "}
            <button className="text" onClick={() => search("")}>
              Show all skills
            </button>
          </p>
        )}
        {matches.map(({ cat, items }) => {
          const Icon = categoryIcons[cat] || Code2;
          return (
            <div className="skill-group" key={cat}>
              <h3>
                <Icon />
                {cat}
              </h3>
              <ul>
                {items.map((item) => (
                  <li className="tile" key={item}>
                    {icons[item] && (
                      <img
                        loading="lazy"
                        width="24"
                        height="24"
                        alt=""
                        src={"/tech-icons/" + icons[item] + ".svg"}
                      />
                    )}
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
