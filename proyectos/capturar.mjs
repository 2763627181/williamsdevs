// Toma capturas (escritorio y móvil) de cada proyecto de proyectos/urls.txt
import { chromium, devices } from "playwright";
import sharp from "sharp";
import { readFileSync } from "node:fs";

const list = readFileSync("proyectos/urls.txt", "utf8").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => l.split(/\s+/));
const browser = await chromium.launch();

async function shot(url, opts) {
  const ctx = await browser.newContext({ locale: "es-DO", ...opts });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle", timeout: 90000 }).catch(e => console.log("aviso:", url, e.message));
  await page.waitForTimeout(3500); // que terminen las animaciones de entrada
  const buf = await page.screenshot({ type: "png" });
  await ctx.close();
  return buf;
}

for (const [slug, url] of list) {
  const desk = await shot(url, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await sharp(desk).resize(1600).jpeg({ quality: 82, mozjpeg: true }).toFile(`proyectos/${slug}.jpg`);
  const mob = await shot(url, { ...devices["iPhone 14"] });
  await sharp(mob).resize(640).jpeg({ quality: 82, mozjpeg: true }).toFile(`proyectos/${slug}-movil.jpg`);
  console.log("listo:", slug);
}
await browser.close();
