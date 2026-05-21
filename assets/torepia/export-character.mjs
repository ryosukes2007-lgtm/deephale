import { readFileSync, writeFileSync } from "fs";
import { Resvg } from "@resvg/resvg-js";

function render(svgPath, outPath, width) {
  const svg = readFileSync(svgPath, "utf8");
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
  });
  writeFileSync(outPath, resvg.render().asPng());
  console.log(`wrote ${outPath}`);
}

render("character-full.svg", "character-full.png", 1280);
render("character-full.svg", "character-full-640.png", 640);
render("character-face.svg", "character-face.png", 1200);
render("character-face.svg", "character-face-800.png", 800);
