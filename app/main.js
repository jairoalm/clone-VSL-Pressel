const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { autoUpdater } = require("electron-updater");

const runClone = require("../builder/index");

let win; // Keep a global reference to the window object

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 850,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadFile("app/index.html");
}

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, we should focus our window.
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  // This method will be called when Electron has finished
  // initialization and is ready to create browser windows.
  app.whenReady().then(() => {
    createWindow();
    autoUpdater.checkForUpdatesAndNotify();

    ipcMain.handle("start-clone", async (event, data) => {
      try {
        const result = await runClone(data.url, data.redirect);
        return result;
      } catch (err) {
        console.log(err);
        return err.message;
      }
    });

    const os = require("os");

    ipcMain.handle("open-output", async () => {
      const outputPath = path.join(__dirname, "../output");
      shell.openPath(outputPath);
    });

    ipcMain.handle("copy-html", async () => {
      const outputPath = path.join(__dirname, "../output");
      const files = fs.readdirSync(outputPath);
      const htmlFile = files.find((f) => f.endsWith(".html"));
      if (!htmlFile) return "";
      const html = fs.readFileSync(path.join(outputPath, htmlFile), "utf-8");
      return html;
    });

    ipcMain.handle("open-in-browser", async () => {
      const outputPath = app.isPackaged
        ? path.join(process.resourcesPath, "app", "output")
        : path.join(__dirname, "../output");

      try {
        const files = fs.readdirSync(outputPath);
        const htmlFile = files.find((f) => f.endsWith(".html"));

        if (htmlFile) {
          shell.openPath(path.join(outputPath, htmlFile));
        } else {
          console.log("Nenhum arquivo HTML encontrado na pasta output.");
        }
      } catch (err) {
        console.log("Erro ao ler a pasta output:", err);
      }
    });
  });
}