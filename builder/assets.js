const fs = require("fs");
const path = require("path");
const axios = require("axios");
const os = require("os");

const { htmlReplace } = require("./replace");

const OUTPUT_DIR = path.join(__dirname, "../output");

const ASSETS_DIR = path.join(OUTPUT_DIR, "assets");

if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, {
    recursive: true,
  });
}

function normalizeUrl(asset, baseUrl) {
  try {
    return new URL(asset, baseUrl).href;
  } catch {
    return null;
  }
}

function collectAssets($, baseUrl) {
  const assets = [];

  $("img").each((i, el) => {
    const src = $(el).attr("src");
    if (src) {
      const fullUrl = normalizeUrl(src, baseUrl);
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
      const fullUrl = normalizeUrl(href, baseUrl);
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
      const fullUrl = normalizeUrl(src, baseUrl);
      if (fullUrl) {
        assets.push({
          original: src,
          absolute: fullUrl,
        });
      }
    }
  });

  return assets;
}

async function downloadFile(url, filepath) {
  try {
    const response = await axios({
      url,
      method: "GET",
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36",
      },
    });

    fs.mkdirSync(path.dirname(filepath), { recursive: true });
    fs.writeFileSync(filepath, response.data);
  } catch (error) {
    console.log(`Erro ao baixar ${url}: ${error.message}`);
  }
}

async function downloadAssets($, assets) {
  for (const asset of assets) {
    try {
      const urlObj = new URL(asset.absolute);
      let cleanPath = urlObj.pathname.replace(/^\/+/, "");
      if (cleanPath === "") {
        const pathParts = urlObj.pathname.split('/');
        const lastPart = pathParts[pathParts.length - 1];
        cleanPath = lastPart || 'index.html';
      }

      const localPath = path.join(ASSETS_DIR, cleanPath);

      await downloadFile(asset.absolute, localPath);

      const relativePath = "./assets/" + cleanPath;

      htmlReplace($, asset.original, relativePath);

      console.log("Baixado:", cleanPath);
    } catch (error) {
      console.log(`Erro ao processar asset ${asset.absolute}: ${error.message}`);
    }
  }
}

module.exports = {
  collectAssets,
  downloadAssets,
};