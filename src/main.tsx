import React from "react";
import { createRoot } from "react-dom/client";
import ImperiumRomanum from "./ImperiumRomanum";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ImperiumRomanum />
  </React.StrictMode>
);
