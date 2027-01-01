import { useState } from "react";
import { PROJECTS } from "../data/site";

import {
  Database,
  Layers,
  Workflow,
  ChartColumn,
  ShieldCheck,
  Code2,
  Blocks,
  Server,
  FileStack,
} from "lucide-react";

const flowIcons = {
  fer: [Database, Layers, Layers, Layers, ChartColumn],
  snap: [FileStack, Blocks, Workflow, Code2, ShieldCheck],
  tlo: [Database, Workflow, ShieldCheck, Server],
  sat: [FileStack, Workflow, ShieldCheck, Database, ChartColumn],
};
function Diagram({ project: p }: { project: (typeof PROJECTS)[number] }) {
  return (
    <ol className="pipeline">
      {p.flow.map((step, j) => {
        const Icon = flowIcons[p.id as keyof typeof flowIcons][j];
        return (
          <li key={step}>
            <Icon />
            {step}
          </li>
        );
      })}
    </ol>
  );
}

const cases: Record<
  string,
  { problem: string; decision: string; outcome: string }
> = {
  fer: {
    problem:
      "Finance reporting needed one path from incoming records to consistent Power BI models. Mixing raw capture and reporting logic makes a change in a calculation hard to trace.",
    decision:
      "I separated ingestion from transformation in a Fabric lakehouse. Azure Data Factory handles source data, Spark notebooks refine the records, and dimensional models give Power BI a reporting layer.",
    outcome:
      "The reporting models sit on top of the gold layer, keeping raw records available independently of report logic.",
  },
  snap: {
    problem:
      "A database migration has to move schema definitions and preserve the behaviour of stored procedures across different SQL dialects.",
    decision:
      "I built a platform that extracts metadata, migrates schemas and orchestrates the work. AI assists with stored procedure conversion. Validation follows conversion so generated logic can be checked against the source.",
    outcome:
      "The platform brings metadata extraction, migration, procedure conversion and validation into one workflow.",
  },
  tlo: {
    problem:
      "Legal case data needed to move between SQL Server and PostgreSQL with a way to identify transfer errors.",
    decision:
      "I used metadata to drive Azure Data Factory pipelines across the source tables. Reconciliation checks compare transferred records, while monitoring and error handling make failures visible.",
    outcome:
      "The migration includes an integrity check alongside data movement, with a path for investigating discrepancies.",
  },
  sat: {
    problem:
      "An analytics application needed validated input from S3 and efficient queries against a SQL Server model.",
    decision:
      "I designed ingestion and validation ahead of the Amazon RDS model. I used stored procedures, indexing and query tuning to address the way reports queried the data.",
    outcome:
      "The tool reads from a validated SQL model with queries and indexes tailored to its reporting workload.",
  },
};
function Conversion() {
  const [engine, set] = useState("SQL Server"),
    [converted, convert] = useState(false);
  const source =
    engine === "SQL Server"
      ? ["INT", "NVARCHAR(80)", "BIT", "DATETIME2"]
      : ["INTEGER", "VARCHAR(80)", "BOOLEAN", "TIMESTAMP"];
  const dest = ["INT", "STRING", "BOOLEAN", "TIMESTAMP_NTZ"];
  return (
    <>
      <h4>Map a sample schema</h4>
      <p>
        Choose the source dialect and preview a Spark SQL mapping. Check length
        constraints, time semantics and precision separately.
      </p>
      <div className="filters">
        {["SQL Server", "PostgreSQL"].map((v) => (
          <button
            key={v}
            aria-pressed={v === engine}
            onClick={() => {
              set(v);
              convert(false);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <Table
        headers={["Column", "Source", "Spark SQL"]}
        rows={["id", "name", "active", "created"].map((k, i) => [
          k,
          source[i],
          converted ? dest[i] : "—",
        ])}
      />
      <button className="btn primary" onClick={() => convert(!converted)}>
        {converted ? "Clear mapping" : "Convert schema"}
      </button>
      {converted && (
        <pre>
          {"CREATE TABLE customers (\n  " +
            ["id", "name", "active", "created"]
              .map((k, i) => k + " " + dest[i])
              .join(",\n  ") +
            "\n)"}
        </pre>
      )}
    </>
  );
}
function Reconciliation() {
  const [fixed, fix] = useState(false);
  const source = [
    ["C-01", "Open"],
    ["C-02", "Closed"],
    ["C-03", "Open"],
  ];
  const target = new Map(
    fixed
      ? source.map(([k, v]) => [k, v] as const)
      : [
          ["C-01", "Open"],
          ["C-03", "Closed"],
        ],
  );
  const rows = source.map(([id, status]) => [
    id,
    status,
    target.get(id) || "Missing",
    target.get(id) === status ? "Match" : "Review",
  ]);
  return (
    <>
      <h4>Reconcile case records</h4>
      <p>
        Compare records by case ID. One row is missing and another has a
        different status. A count alone would miss the status change.
      </p>
      <Table
        headers={["Case", "SQL Server", "Postgres", "Check"]}
        rows={rows}
      />
      <p role="status">
        {rows.filter((r) => r[3] === "Review").length} discrepancies
      </p>
      <button className="btn primary" onClick={() => fix(!fixed)}>
        {fixed ? "Reset sample" : "Reapply source records"}
      </button>
    </>
  );
}
function Seek() {
  const [id, set] = useState(729);
  const { checked, probes, scan } = lookup(id);
  return (
    <>
      <h4>Scan or seek?</h4>
      <p>
        Change the key to compare a full scan with binary search on an ordered
        array. This illustrates the cost of looking up one key, excluding index
        construction. Actual SQL Server performance depends on the query plan
        and data.
      </p>
      <label>
        Find order {id}
        <input
          type="range"
          min="1"
          max="1024"
          value={id}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
      <pre>{"SELECT * FROM Orders WHERE id = " + id}</pre>
      <Table
        headers={["Strategy", "Keys checked", "Found"]}
        rows={[
          ["Full scan", String(checked), String(scan[0])],
          [
            "Binary search",
            String(probes.length),
            String(probes[probes.length - 1]),
          ],
        ]}
      />
      <p>Search path · {probes.join(" → ")}</p>
    </>
  );
}
const demo: Record<string, () => JSX.Element> = {
  fer: Regions,
  snap: Conversion,
  tlo: Reconciliation,
  sat: Seek,
};

export default function CaseStudy({ id }: { id: string }) {
  const p = PROJECTS.find((x) => x.id === id)!;
  const c = cases[id],
    Demo = demo[id];
  return (
    <>
      <div className="eyebrow">
        {p.cat} · {p.name}
      </div>
      <h3 id={"title-" + id}>{p.full}</h3>
      <Diagram project={p} />
      <div className="study-grid">
        <div>
          <h4>The challenge</h4>
          <p>{c.problem}</p>
          <h4>Architecture &amp; implementation</h4>
          <p>{c.decision}</p>
          <h4>Result</h4>
          <p>{c.outcome}</p>
          <div className="tags">
            {p.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        <div className="demo">
          <small>Interactive example · Synthetic data</small>
          <Demo />
        </div>
      </div>
    </>
  );
}
function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {headers.map((h) => (
            <th scope="col" key={h}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((v, j) => (
              <td key={j}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function lookup(id: number) {
  // A sorted array stands in for an ordered index. Index creation is excluded.
  const keys = Array.from({ length: 1024 }, (_, i) => i + 1);
  let low = 0,
    high = keys.length - 1;
  const probes: number[] = [];
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    probes.push(keys[mid]);
    if (keys[mid] === id) break;
    if (keys[mid] < id) low = mid + 1;
    else high = mid - 1;
  }
  return { scan: keys.filter((k) => k === id), checked: keys.length, probes };
}

function Regions() {
  const [grouped, group] = useState(false);
  const amounts = [
    ["North", "1200"],
    ["West", "900"],
    ["North", "350"],
  ];
  const totals = amounts.reduce<Record<string, number>>(
    (sum, [region, value]) => {
      sum[region] = (sum[region] || 0) + Number(value);
      return sum;
    },
    {},
  );
  return (
    <>
      <h4>Choose the reporting grain</h4>
      <p>
        Compare transaction detail with a regional summary. Both views report
        the same revenue.
      </p>
      <div className="filters">
        {["Transactions", "By region"].map((name, i) => (
          <button
            key={name}
            aria-pressed={grouped === !!i}
            onClick={() => group(!!i)}
          >
            {name}
          </button>
        ))}
      </div>
      <Table
        headers={["Region", "Revenue (INR)"]}
        rows={
          grouped
            ? Object.entries(totals).map(([key, n]) => [key, String(n)])
            : amounts
        }
      />
    </>
  );
}
