const fs = require("fs");
const path = require("path");
const cheerio = require("cheerio");
const os = require("os");

const { createBrowser } = require("./browser");
const { autoScroll } = require("./scroll");
const { collectAssets, downloadAssets } = require("./assets");
const { injectPopup } = require("./popup");

const OUTPUT_DIR = path.join(__dirname, "../output");

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR);
}

async function runClone(url, redirectLink) {
  console.log("Abrindo navegador...");

  const { browser, page } = await createBrowser();

  await page.goto(url, {
    waitUntil: "networkidle",
    timeout: 120000,
  });

  console.log("Rolando página...");
  await autoScroll(page);

  console.log("Esperando renderização...");
  await page.waitForTimeout(15000);

  console.log("Capturando HTML...");
  const html = await page.content();

  const $ = cheerio.load(html);

  console.log("Coletando assets...");
  const assets = collectAssets($, url);

  console.log("Assets encontrados:", assets.length);

  console.log("Baixando assets...");
  await downloadAssets($, assets);

  console.log("Injetando popup...");
  injectPopup($, redirectLink);

  console.log("Gerando nome do arquivo...");

  const pageTitle = await page.title();

  const cleanTitle = pageTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const finalFileName = cleanTitle + ".html";

  console.log("Salvando página...");

  fs.writeFileSync(path.join(OUTPUT_DIR, finalFileName), $.html());

  console.log("Página salva como:", finalFileName);

  await browser.close();

  console.log("Clone finalizado.");

  return "Página clonada com sucesso!";
}

module.exports = runClone;