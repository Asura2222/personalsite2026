import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Renders the contribution calendar saved by sync-github-activity.mjs as an SVG.
// Only the per-day counts levels already stored in github.json are used.
const root = new URL("../", import.meta.url);
const { days } = JSON.parse(
  readFileSync(new URL("content/activity/github.json", root), "utf8"),
);
const colors = ["#eeeef3", "#b7e8bd", "#6fc283", "#3f9a58", "#235f35"];
const cell = 12;
const gap = 3;
const pitch = cell + gap;
const top = 18;
const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const weekCount = Math.ceil(
  (days[0].weekday + days.length) / 7,
);
const rects = [];
const labels = [];
let lastMonth = -1;
days.forEach((day, index) => {
  const week = Math.floor((days[0].weekday + index) / 7);
  const x = week * pitch;
  const y = top + day.weekday * pitch;
  rects.push(
    `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${colors[day.level]}"/>`,
  );
  const month = Number(day.date.slice(5, 7)) - 1;
  if (day.weekday === 0 && month !== lastMonth) {
    if (week * pitch < weekCount * pitch - 2 * pitch) {
      labels.push(
        `<text x="${x}" y="11" font-size="11" fill="#555">${months[month]}</text>`,
      );
    }
    lastMonth = month;
  }
});
const width = weekCount * pitch - gap;
const height = top + 7 * pitch - gap;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="-apple-system, system-ui, sans-serif" role="img" aria-label="GitHub contribution calendar for the last year">${labels.join("")}${rects.join("")}</svg>\n`;
mkdirSync(new URL("public/evidence/", root), { recursive: true });
writeFileSync(
  fileURLToPath(new URL("public/evidence/github-calendar.svg", root)),
  svg,
);
console.log(`Rendered ${days.length} days to public/evidence/github-calendar.svg`);
