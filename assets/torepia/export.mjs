import { readFileSync, writeFileSync } from "fs";
import { Resvg } from "@resvg/resvg-js";

function png(svg, out, width) {
  const resvg = new Resvg(readFileSync(svg, "utf8"), {
    fitTo: { mode: "width", value: width },
  });
  writeFileSync(out, resvg.render().asPng());
  console.log(out);
}

png("maneki-hero.svg", "maneki-hero.png", 1200);
png("maneki-turnaround-sheet-bw.svg", "maneki-turnaround-sheet-bw.png", 2400);
