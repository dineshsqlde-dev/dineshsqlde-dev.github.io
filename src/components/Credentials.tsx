import { ArrowUpRight, Trophy } from "lucide-react";
import { CERTIFICATIONS, AWARDS, credentialUrl } from "../data/site";
import dates from "../data/learn-earned.json";
import "./credentials.css";

const earnedDates: Record<string, string> = dates;
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function Credentials() {
  return (
    <section id="credentials" aria-labelledby="credentials-title" tabIndex={-1}>
      <h2 id="credentials-title">Certifications &amp; awards</h2>
      <ul className="credential-list">
        {CERTIFICATIONS.map((cert) => {
          const { name, exam, slug, badge, credential_id } = cert;
          const id = credential_id?.trim();
          const earned = id && earnedDates[id.toLowerCase()];
          const action = id ? "Verify credential" : "Microsoft Learn";
          return (
            <li className="credential" key={slug}>
              <img loading="lazy" width={76} height={76} src={badge} alt="" />
              <span className="exam">{exam}</span>
              <h3>
                <span>Microsoft Certified</span> {name}
              </h3>
              <div className="credential-links">
                {earned && (
                  <p>
                    Earned{" "}
                    <time dateTime={earned}>
                      {dateFormat.format(new Date(earned))}
                    </time>
                  </p>
                )}
                <a
                  href={credentialUrl(cert)}
                  aria-label={action + " for " + name + " on Microsoft Learn"}
                >
                  {action} <ArrowUpRight aria-hidden="true" />
                </a>
              </div>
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
