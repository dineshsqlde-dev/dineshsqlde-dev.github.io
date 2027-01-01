import { useState } from "react";
import Hero from "./components/Hero";
import { Navigation, Footer } from "./components/Navigation";
import Projects from "./components/Projects";
import About from "./components/About";
import Skills from "./components/Skills";
import Credentials from "./components/Credentials";
import { Publications } from "./components/Notes";
import Contact from "./components/Contact";
import useReveal from "./components/Reveal";

export default function App() {
  const [query, search] = useState("");
  const [category, setCategory] = useState("All");
  useReveal();
  function toolkit(term: string) {
    search(term);
    setCategory("All");
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main">
        <Hero toolkit={toolkit} />
        <div className="wrap">
          <Projects />
        </div>
        <About />
        <div className="wrap">
          <Skills
            query={query}
            search={toolkit}
            filter={category}
            setFilter={setCategory}
          />
          <Credentials />
          <Publications />
        </div>
        <div className="band">
          <div className="wrap">
            <Contact />
          </div>
        </div>
      </main>
      <div className="band">
        <div className="wrap">
          <Footer />
        </div>
      </div>
    </>
  );
}
