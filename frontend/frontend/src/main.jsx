import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
// BrowserRouter'ı ekliyoruz
import { BrowserRouter } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      {" "}
      {/* Tüm uygulamayı sarmaladık */}
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
