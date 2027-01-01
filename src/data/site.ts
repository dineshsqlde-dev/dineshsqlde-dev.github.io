// Public profile information. Leave optional details empty until confirmed.
export const LINKS = {
  email: "dineshsqlde@gmail.com",
  linkedin: "https://www.linkedin.com/in/dinesh22092001",
  github: "https://github.com/dineshsqlde-dev",
};
export const LOCATION = "Hyderabad, India";
export const NAV = [
  "Home",
  "Projects",
  "About",
  "Skills",
  "Credentials",
  "Notes",
  "Contact",
];
export const SERVICES = [
  {
    t: "Data Engineering",
    d: "Automated ETL and ELT pipelines with monitoring and error handling.",
  },
  {
    t: "Lakehouse Architecture",
    d: "Bronze, Silver and Gold layers that separate raw capture, cleansing and business-ready data.",
  },
  {
    t: "Data Modelling",
    d: "Star schemas with fact and dimension tables built for reporting.",
  },
  {
    t: "Database Migration",
    d: "Migration workflows across SQL Server, MySQL, PostgreSQL and Databricks.",
  },
  {
    t: "Data Quality & Reconciliation",
    d: "Validation, integrity checks and monitoring so numbers can be trusted.",
  },
  {
    t: "Analytics Enablement",
    d: "Clean, trusted data delivered to Power BI and reporting.",
  },
];
// Years shown in the approved profile, based on December 2022 to December 2026.
export const YEARS_IN_ENGINEERING = 4;
export const PROJECTS = [
  {
    id: "fer",
    summary: "A Fabric lakehouse that feeds dimensional models into Power BI.",
    tools: "Microsoft Fabric, Power BI",
    name: "FER",
    full: "Finance Enterprise Reporting",
    cat: "Reporting",
    tech: [
      "Microsoft Fabric",
      "Azure Data Factory",
      "PySpark",
      "Fabric Lakehouse",
      "Power BI",
    ],
    flow: ["Source", "Bronze", "Silver", "Gold", "Power BI"],
    d: "Designed the medallion lakehouse, Spark notebooks and dimensional models that feed trusted enterprise reporting.",
  },
  {
    id: "snap",
    summary: "A platform for schema migration and stored procedure conversion.",
    tools: "Python, Azure Databricks",
    name: "Snap2Spark",
    full: "Database migration platform",
    cat: "Migration",
    tech: [
      "Python",
      "SQL Server",
      "MySQL",
      "PostgreSQL",
      "Azure Databricks",
      "PySpark",
    ],
    flow: ["Metadata", "Schema", "Orchestrate", "Convert SPs", "Validate"],
    d: "Built a migration platform covering metadata extraction, schema migration, orchestration, AI-assisted stored procedure conversion and validation.",
  },
  {
    id: "tlo",
    summary: "Reconciled legal case records across SQL Server and PostgreSQL.",
    tools: "SQL Server, PostgreSQL",
    name: "TLO",
    full: "Legal case data migration",
    cat: "Migration",
    tech: [
      "SQL Server",
      "PostgreSQL",
      "Azure Data Factory",
      "Metadata-driven pipelines",
    ],
    flow: ["SQL Server", "Pipelines", "Reconcile", "PostgreSQL"],
    d: "Built metadata-driven pipelines to move SQL Server data to PostgreSQL, with reconciliation, monitoring and error handling to protect data integrity.",
  },
  {
    id: "sat",
    summary: "Validated S3 data and tuned SQL queries for analytics.",
    tools: "AWS S3, Amazon RDS",
    name: "SAT",
    full: "Smart Analytics Tool",
    cat: "Analytics",
    tech: [
      "AWS S3",
      "Amazon RDS for SQL Server",
      "SQL",
      "Stored procedures",
      "Indexing",
      "Query tuning",
    ],
    flow: ["S3", "Ingest", "Validate", "RDS model", "Tuned queries"],
    d: "Designed the ingestion, validation and data model behind an analytics solution, then tuned queries and indexes for performance.",
  },
];
export const JOBS = [
  {
    role: "Software Engineer",
    co: "Sparity Soft Technologies Pvt. Ltd.",
    when: "December 2023 – Present",
  },
  {
    role: "Trainee Software Engineer",
    co: "Technology Enthusiasts Pvt. Ltd.",
    when: "December 2022 – November 2023",
  },
];
export const SKILLS: Record<string, string[]> = {
  "Data platforms": [
    "Microsoft Fabric",
    "Fabric Lakehouse",
    "Azure Data Factory",
    "Azure Databricks",
    "AWS S3",
    "Amazon RDS",
  ],
  "Languages and processing": ["SQL / T-SQL", "Python", "PySpark"],
  Databases: ["SQL Server", "PostgreSQL", "MySQL"],
  "Architecture and analytics": [
    "ETL/ELT",
    "Medallion architecture",
    "Star schema",
    "Fact and dimension tables",
    "Validation and reconciliation",
    "Query optimization",
    "Power BI",
  ],
  "Engineering practices": [
    "Git",
    "CI/CD fundamentals",
    "Logging and monitoring",
  ],
};
export type Certification = {
  name: string;
  exam: string;
  slug: string;
  badge: string;
  credential_id?: string;
};
export const CERTIFICATIONS: Certification[] = [
  {
    name: "SQL AI Developer Associate",
    exam: "DP-800",
    slug: "sql-ai-developer-associate",
    badge: "/microsoft-associate.svg",
    credential_id: "129a8068b28d5d82",
  },
  {
    name: "Fabric Data Engineer Associate",
    exam: "DP-700",
    slug: "fabric-data-engineer-associate",
    badge: "/microsoft-associate.svg",
    credential_id: "78168BBD3BE51D65",
  },
  {
    name: "Fabric Analytics Engineer Associate",
    exam: "DP-600",
    slug: "fabric-analytics-engineer-associate",
    badge: "/microsoft-associate.svg",
    credential_id: "443D6EB5BAAF6ABA",
  },
  {
    name: "Azure Data Fundamentals",
    exam: "DP-900",
    slug: "azure-data-fundamentals",
    badge: "/microsoft-fundamentals.svg",
    credential_id: "9E05198CAE57F515",
  },
];
export const AWARDS = ["Employee of the Quarter, 2025"];

export function credentialUrl({ credential_id, slug }: Certification) {
  const id = credential_id?.trim();
  return id
    ? "https://learn.microsoft.com/en-us/users/dineshkumaryarragudi-8661/credentials/" +
        encodeURIComponent(id)
    : "https://learn.microsoft.com/en-us/credentials/certifications/" +
        encodeURIComponent(slug) +
        "/";
}
export const education: { school: string; degree: string; when: string }[] = [];
export const recommendations: { quote: string; by: string; url: string }[] = [];
export const availability: string = "";

export const skillIcons: Record<string, string> = {
  "Microsoft Fabric": "fabric",
  "Fabric Lakehouse": "fabric",
  "Azure Data Factory": "azure",
  "Azure Databricks": "databricks",
  Python: "python",
  PySpark: "spark",
  "SQL Server": "sql-server",
  PostgreSQL: "postgresql",
  "Power BI": "power-bi",
};
