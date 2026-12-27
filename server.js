const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use("/assets", express.static(
  path.join(__dirname, "assets")
));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const archivos = [
  "index.html",
  "adolescentes.html",
  "jovenes.html",
  "privacidad.html",
  "style.css",
  "app.js",
  "sitemap.xml",
  "robots.txt"
];

archivos.forEach(archivo => {
  app.get("/" + archivo, (req, res) => {
    res.sendFile(path.join(__dirname, archivo));
  });
});

app.listen(PORT, () => {
  console.log("ES EL CAMP 27 funcionando");
});