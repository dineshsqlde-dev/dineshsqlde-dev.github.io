import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDown,
  MapPin,
  BriefcaseBusiness,
  FolderCode,
  Building2,
  Award,
} from "lucide-react";
import { Halo, Stream } from "./Halo";
import {
  LOCATION,
  YEARS_IN_ENGINEERING,
  PROJECTS,
  JOBS,
  CERTIFICATIONS,
} from "../data/site";

import { Social } from "./Contact";

const metrics = [
  {
    icon: BriefcaseBusiness,
    value: YEARS_IN_ENGINEERING,
    label: "Years of experience",
    href: "#experience",
  },
  {
    icon: FolderCode,
    value: PROJECTS.length,
    label: "Featured projects",
    href: "#projects",
  },
  {
    icon: Building2,
    value: JOBS.length,
    label: "Companies",
    href: "#experience",
  },
  {
    icon: Award,
    value: CERTIFICATIONS.length,
    label: "Microsoft certifications",
    href: "#credentials",
  },
];

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [count, set] = useState(value);
  useEffect(() => {
    if (!visible || reduced) return;
    let n = 0;
    set(0);
    const id = setInterval(() => {
      set(++n);
      if (n >= value) clearInterval(id);
    }, 115);
    return () => clearInterval(id);
  }, [visible, value, reduced]);
  return (
    <strong ref={ref}>
      <span className="sr-only">{value}</span>
      <b aria-hidden="true">{count}</b>
    </strong>
  );
}

const platforms = [
  ["fabric", "Microsoft Fabric"],
  ["azure", "Azure"],
  ["databricks", "Databricks"],
];
export default function Hero({ toolkit }: { toolkit: (term: string) => void }) {
  return (
    <div className="mast">
      <div className="wrap">
        <section className="hero" aria-labelledby="name">
          <div className="intro">
            <div className="greeting">Hello, I’m</div>
            <h1 id="name">
              Dinesh <b>Yarragudi</b>
            </h1>
            <div className="role">
              Data Engineer <span>&amp;</span> Data Modeller
            </div>
            <p>
              I build reliable data pipelines and lakehouses with Microsoft
              Fabric, Azure and Databricks.
            </p>
            <div className="row">
              <a className="btn primary" href="#projects">
                View my work <ArrowDown />
              </a>
              <a className="btn" href="#contact">
                Let’s connect <ArrowUpRight />
              </a>
            </div>
            <div className="byline">
              <Social />
              <span>
                <MapPin />
                {LOCATION}
              </span>
            </div>
          </div>
          <div className="picture">
            <Halo />
            <div className="person">
              <img
                src="/profile.webp"
                width="1122"
                height="1402"
                alt="Dinesh Kumar Yarragudi"
              />
            </div>
            <Stream id="strand" />
            {platforms.map(([id, name], i) => (
              <a
                href="#skills"
                key={id}
                className={"badge badge-" + id + (i === 0 ? " first" : "")}
                aria-label={"Explore " + name + " skills"}
                onClick={() => toolkit(name)}
              >
                <img
                  src={"/tech-icons/" + id + ".svg"}
                  width="28"
                  height="28"
                  alt=""
                />
                {id === "fabric" ? (
                  <span>
                    <span className="vendor">Microsoft </span>Fabric
                  </span>
                ) : (
                  name
                )}
              </a>
            ))}
          </div>
        </section>
        <div className="metrics">
          {metrics.map(({ icon: Icon, value, label, href }) => (
            <div className="stat" key={label}>
              <span>
                <Icon />
              </span>
              <div>
                <Count value={value} />
                {href ? <a href={href}>{label}</a> : label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
