import { createRoot } from "react-dom/client";
import { recordView } from "./config";
import App from "./App";
import "./index.css";
import "./experience.css";
import "./components/sections.css";
createRoot(document.getElementById("root")!).render(<App />);
recordView();
