import "./style.scss";
import { mountNotesApp } from "./notes/app.ts";

const root = document.querySelector<HTMLDivElement>("#app");
if (root) {
  mountNotesApp(root);
}
