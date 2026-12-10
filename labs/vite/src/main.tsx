import React from "react";
import ReactDOM from "react-dom/client";
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";
import "./style.css";
import { App } from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
