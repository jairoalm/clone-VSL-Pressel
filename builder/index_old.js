const fs = require("fs");
const path = require("path");
const axios = require("axios");
const cheerio = require("cheerio");
const { chromium } = require("playwright");

const config = require("../config/config.json");

const OUTPUT_DIR = path.join(__dirname, "../output");
const ASSETS_DIR = path.join(OUTPUT_DIR, "assets");

if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR);
}

if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR);
}

async function downloadFile(url, filepath) {
    try {
        const response = await axios({
            url,
            method: "GET",
            responseType: "arraybuffer",
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
            },
        });

        fs.mkdirSync(path.dirname(filepath), { recursive: true });

        fs.writeFileSync(filepath, response.data);

        //vou adicionar aqui
        if (filepath.endsWith(".css")) {

            const cssContent = response.data.toString();

            //   const matches = cssContent.match(/url\\((.*?)\\)/g);
            const matches = cssContent.match(/url\((.*?)\)/g);

            if (matches) {

                for (const match of matches) {

                    let fontUrl = match
                        .replace("url(", "")
                        .replace(")", "")
                        .replace(/['"]/g, "");

                    if (
                        fontUrl.startsWith("data:") ||
                        fontUrl.startsWith("#")
                    ) continue;

                    try {

                        const absoluteFontUrl = new URL(fontUrl, url).href;

                        const fontUrlObj = new URL(absoluteFontUrl);

                        const cleanFontPath = fontUrlObj.pathname.replace(/^\/+/, "");

                        const localFontPath = path.join(
                            ASSETS_DIR,
                            cleanFontPath
                        );

                        const fontResponse = await axios({
                            url: absoluteFontUrl,
                            method: "GET",
                            responseType: "arraybuffer",
                            headers: {
                                "User-Agent":
                                    "Mozilla/5.0"
                            },
                        });

                        fs.mkdirSync(path.dirname(localFontPath), {
                            recursive: true,
                        });

                        fs.writeFileSync(
                            localFontPath,
                            fontResponse.data
                        );

                        console.log("Fonte baixada:", localFontPath);

                    } catch { }

                }

            }

        }

        //encerra aqui

        console.log("Baixado:", filepath);
    } catch (err) {
        console.log("Erro:", url);
    }
}

async function run() {
    console.log("Abrindo navegador...");

    const browser = await chromium.launch({
        headless: true,
    });

    const page = await browser.newPage();

    await page.goto(config.url, {
        waitUntil: "networkidle",
        timeout: 120000,
    });

    console.log("Rolando página lentamente...");

    await autoScroll(page);

    console.log("Esperando conteúdo final carregar...");

    await page.waitForTimeout(15000);

    console.log("Esperando renderização completa...");
    await page.waitForTimeout(15000);

    console.log("Capturando HTML renderizado...");

    const html = await page.content();

    const $ = cheerio.load(html);

    const assets = [];

    function normalizeUrl(asset) {
        try {
            return new URL(asset, config.url).href;
        } catch {
            return null;
        }
    }

    $("img").each((i, el) => {
        const src = $(el).attr("src");

        if (src) {
            const fullUrl = normalizeUrl(src);

            if (fullUrl) {
                assets.push({
                    original: src,
                    absolute: fullUrl,
                });
            }
        }
    });

    $("link").each((i, el) => {
        const href = $(el).attr("href");

        if (href) {
            const fullUrl = normalizeUrl(href);

            if (fullUrl) {
                assets.push({
                    original: href,
                    absolute: fullUrl,
                });
            }
        }
    });


    $("script").each((i, el) => {
        const src = $(el).attr("src");

        if (src) {
            const fullUrl = normalizeUrl(src);

            if (fullUrl) {
                assets.push({
                    original: src,
                    absolute: fullUrl,
                });
            }
        }
    });

    console.log("Baixando assets...");

    for (const asset of assets) {
        try {
            const urlObj = new URL(asset.absolute);

            const cleanPath = urlObj.pathname.replace(/^\/+/, "");

            // const localPath = path.join(ASSETS_DIR, cleanPath);
            const localPath = path.join(
              ASSETS_DIR,
              cleanPath
            );

            await downloadFile(asset.absolute, localPath);

            const relativePath = "./assets/" + cleanPath;

            htmlReplace($, asset.original, relativePath);

            console.log("Convertido:", asset.original);

        } catch (err) {
            console.log("Erro asset:", asset.absolute);
        }
    }
    console.log("Injetando presell...");

    $("body").append(`
<div id="cookie-overlay" style="
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.65);
  backdrop-filter:blur(2px);
  z-index:999998;
"></div>
<div id="cookie-popup" style="
  position:fixed;
  top:50%;
  left:50%;
  transform:translate(-50%, -50%);
  width:420px;
  max-width:90%;
  background:#ffffff;
  box-shadow:0 10px 40px rgba(0,0,0,.25);
  border-radius:14px;
  padding:22px;
  z-index:999999;
  font-family:Arial,sans-serif;
  opacity:0;
  animation:fadeCookie .5s ease forwards;
  cursor:pointer;
">

  <div style="
    display:flex;
    align-items:center;
    gap:10px;
    margin-bottom:14px;
  ">
    <!-- <div style="
      width:42px;
      height:42px;
      background:#f4f4f4;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:22px;
    ">
      🍪
    </div> 
    -->
    <div style="
  width:42px;
  height:42px;
  background:#e8f0fe;
  border-radius:50%;
  display:flex;
  align-items:center;
  justify-content:center;
">
  <svg xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    fill="#0b57d0"
    viewBox="0 0 16 16">
    <path d="M8 0a8 8 0 1 0 8 8A8 8 0 0 0 8 0Zm3.93 6.588-4.482 4.482a.5.5 0 0 1-.707 0L4.07 8.398a.5.5 0 1 1 .707-.707l2.318 2.318 4.128-4.128a.5.5 0 1 1 .707.707Z"/>
  </svg>
</div>

    <div>
      <div style="
        font-size:18px;
        font-weight:700;
        color:#111;
      ">
        Secure Access Verification
      </div>

      <div style="
        font-size:13px;
        color:#777;
        margin-top:2px;
      ">
        Protected Connection Enabled
      </div>
    </div>
  </div>

  <p style="
    font-size:14px;
    line-height:1.6;
    color:#444;
    margin-bottom:20px;
  ">
    This secure verification helps us protect access
    to the official promotional page and improve
    your browsing experience.
  </p>

  <div style="
    display:flex;
    gap:10px;
  ">

    <button id="cookie-decline" style="
      flex:1;
      height:48px;
      border:none;
      border-radius:10px;
      background:#f1f1f1;
      color:#333;
      font-size:15px;
      cursor:pointer;
      font-weight:600;
    ">
      Decline
    </button>
    <a href="${config.redirectLink}" id="cookie-accept" style="
      flex:1;
      height:48px;
      border-radius:10px;
      background:#0b57d0;
      color:#fff;
      text-decoration:none;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:15px;
      font-weight:700;
      box-shadow:0 4px 14px rgba(11,87,208,.35);
    ">
      Continue Securely
    </a>

  </div>
</div>

<style>
@keyframes fadeCookie{
  from{
    opacity:0;
    transform:translateY(-50%, -45%);
  }
  to{
    opacity:1;
    transform:translateY(-50%, -50%);
  }
}

@media(max-width:600px){
  #cookie-popup{
    width:auto !important;
    left:12px !important;
    right:12px !important;
    top:50% !important;
    transform:translateY(-50%) !important;
    max-width:none !important;
  }
}
</style>

<script>
document
  .getElementById("cookie-decline")
  .addEventListener("click", function() {

    document
      .getElementById("cookie-popup")
      .style.display = "none";

});
</script>
<script>
document
  .getElementById("cookie-popup")
  .addEventListener("click", function(e) {

    if (e.target.id !== "cookie-decline") {
      window.location.href = "${config.redirectLink}";
    }

});
</script>
`);

    fs.writeFileSync(
        path.join(OUTPUT_DIR, "index.html"),
        $.html()
    );

    await browser.close();

    console.log("Clone finalizado.");
}

function htmlReplace($, original, local) {
    $(`img[src="${original}"]`).attr("src", local);

    $(`link[href="${original}"]`).attr("href", local);

    $(`script[src="${original}"]`).attr("src", local);
}
async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {

            let totalHeight = 0;
            const distance = 200;

            const timer = setInterval(() => {

                const scrollHeight = document.body.scrollHeight;

                window.scrollBy(0, distance);

                totalHeight += distance;

                if (totalHeight >= scrollHeight) {
                    clearInterval(timer);

                    setTimeout(resolve, 3000);
                }

            }, 300);

        });
    });
}
run();