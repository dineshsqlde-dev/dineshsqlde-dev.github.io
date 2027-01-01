import { ArrowUpRight, Trophy } from "lucide-react";
import { CERTIFICATIONS, AWARDS, verification } from "../data/site";
import "./credentials.css";

export default function Credentials() {
  return (
    <section id="credentials" aria-labelledby="credentials-title" tabIndex={-1}>
      <h2 id="credentials-title">Certifications &amp; awards</h2>
      <ul className="credential-list">
        {CERTIFICATIONS.map(({ name, exam, slug, badge }) => {
          const url = verification[slug];
          return (
            <li className="credential" key={slug}>
              <img loading="lazy" width={76} height={76} src={badge} alt="" />
              <span className="exam">{exam}</span>
              <h3>
                <span>Microsoft Certified</span> {name}
              </h3>
              <a
                href={
                  url ||
                  "https://learn.microsoft.com/en-us/credentials/certifications/" +
                    slug +
                    "/"
                }
                aria-label={
                  (url ? "Verify credential" : "Microsoft Learn") +
                  " for " +
                  name
                }
              >
                {url ? "Verify credential" : "Microsoft Learn"}{" "}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
      {AWARDS.map((award) => (
        <p key={award} className="honor">
          <Trophy aria-hidden="true" />
          {award}
        </p>
      ))}
    </section>
  );
}
