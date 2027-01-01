import { Layers, DatabaseZap, ArrowRight, Code2, Plus } from "lucide-react";
export const notes = [
  {
    title: "Why a row count can miss a migration error",
    tag: "Data quality",
    body: [
      "Suppose three legal case records move to a new system. If one status changes from open to closed in transit, both databases can still contain three rows. The count answers a question about volume. It says nothing about that status.",
      "Start with the business key. Check uniqueness on both sides, look for keys present on only one side, then compare values for the matching keys. Agree on how to treat nulls, time zones and whitespace before resolving any differences.",
    ],
    project: "tlo",
  },
  {
    title: "Where should a reporting calculation live?",
    tag: "Lakehouse design",
    body: [
      "A finance team wants to change how it groups transactions by region. Keeping the source region untouched in bronze makes it possible to revisit that decision without collecting the data again.",
      "Use silver to standardize labels and handle invalid amounts. Give gold a clear grain, such as one row per region and period. When a report needs a transaction-level drill-down, keep the detailed facts too. Aggregation loses information.",
    ],
    project: "fer",
  },
  {
    title: "What an index costs",
    tag: "SQL",
    body: [
      "A sorted structure can narrow a lookup to a small set of keys. It takes space and has to be maintained as rows change. A scan can still be the right choice for a report that reads most of a table.",
      "To evaluate a candidate index, compare actual execution plans and logical reads with representative query parameters. Include the write workload and check that the same rows come back.",
    ],
    project: "sat",
  },
];

const icons = [DatabaseZap, Layers, Code2];
export function Publications() {
  return (
    <section className="lower" id="notes" aria-labelledby="notes-title">
      <div>
        <div className="eyebrow">Field notes</div>
        <h2 id="notes-title">Engineering notes</h2>
      </div>
      <div className="notes">
        {notes.map((n, i) => {
          const Icon = icons[i];
          return (
            <details key={n.title}>
              <summary className="note">
                <i>
                  <Icon />
                </i>
                <span>
                  <small>{n.tag}</small>
                  <strong>{n.title}</strong>
                </span>
                <Plus />
              </summary>
              <div className="note-body">
                {n.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <a className="text" href={"#case-" + n.project}>
                  Read the related case study <ArrowRight />
                </a>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
