import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { CERTIFICATIONS, LINKS, credentialUrl } from "./src/data/site";

// Use the same public records in the static Person schema and the cards.
const profile = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dinesh Kumar Yarragudi",
  jobTitle: "Software Engineer",
  homeLocation: {
    "@type": "City",
    name: "Hyderabad",
  },
  url: "https://dineshsqlde-dev.github.io/",
  image: "https://dineshsqlde-dev.github.io/profile.webp",
  knowsAbout: [
    "Data Engineering",
    "Data Modelling",
    "Microsoft Fabric",
    "Azure Databricks",
  ],
  sameAs: [LINKS.github, LINKS.linkedin],
  hasCredential: CERTIFICATIONS.map((cert) => ({
    "@type": "EducationalOccupationalCredential",
    name: "Microsoft Certified: " + cert.name + " (" + cert.exam + ")",
    url: credentialUrl(cert),
  })),
};

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    {
      name: "portfolio-profile",
      transformIndexHtml() {
        return [
          {
            tag: "script",
            attrs: { type: "application/ld+json" },
            children: JSON.stringify(profile).replace(/</g, "\\u003c"),
            injectTo: "head",
          },
        ];
      },
    },
  ],
});
