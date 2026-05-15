const { chromium } = require("playwright");

async function createBrowser() {

  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  return {
    browser,
    page,
  };
}

module.exports = {
  createBrowser,
};