import { readFileSync, writeFileSync } from "fs";
import { Resvg } from "@resvg/resvg-js";

function render(svgPath, outPath, width) {
  const svg = readFileSync(svgPath, "utf8");
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
  });
  const png = resvg.render().asPng();
  writeFileSync(outPath, png);
  console.log(`wrote ${outPath} (${width}px)`);
}

render("icon.svg", "icon-1024.png", 1024);
render("icon.svg", "icon-512.png", 512);
render("icon.svg", "icon-192.png", 192);
render("icon.svg", "icon-180.png", 180);
render("icon.svg", "icon-48.png", 48);
render("poko-mascot.svg", "poko-800.png", 800);
