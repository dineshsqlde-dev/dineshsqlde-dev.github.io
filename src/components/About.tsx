import { ArrowUpRight, ChevronDown } from "lucide-react";
import { JOBS, SERVICES, education, recommendations } from "../data/site";
import { resume } from "../config";
import { Resume } from "./Contact";

export default function About() {
  return (
    <section id="about" className="band" aria-labelledby="about-title">
      <div className="wrap bio">
        <div>
          <div className="eyebrow">About me</div>
          <h2 id="about-title">From source to report.</h2>
          <p>
            I’m Dinesh Kumar Yarragudi, a data engineer based in Hyderabad. I
            build pipelines and data models for teams that need to trace a
            number in a report back to its source.
          </p>
          <p>
            My work spans database migrations, reconciliation and lakehouse
            design. I use Microsoft Fabric, Azure Data Factory and Spark to turn
            raw records into data people can use in Power BI.
          </p>
          <div className="resume-actions">
            <Resume />
            <a className="text" href={resume}>
              View PDF <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className="career">
          <h3 id="experience">Experience</h3>
          <ol className="timeline">
            {JOBS.map((j) => (
              <li key={j.co}>
                <span>{j.when}</span>
                <h4>{j.role}</h4>
                <p>{j.co}</p>
              </li>
            ))}
          </ol>
          {!!education.length && <h3>Education</h3>}
          {education.map((e) => (
            <p key={e.school}>
              {e.degree} · {e.school} · {e.when}
            </p>
          ))}
          <details id="services">
            <summary>
              Areas of expertise <ChevronDown />
            </summary>
            <dl>
              {SERVICES.map((s) => (
                <div key={s.t}>
                  <dt>{s.t}</dt>
                  <dd>{s.d}</dd>
                </div>
              ))}
            </dl>
          </details>
          {recommendations.map((r) => (
            <blockquote key={r.url}>
              {r.quote} <a href={r.url}>{r.by}</a>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
