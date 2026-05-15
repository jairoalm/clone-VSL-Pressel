// const { contextBridge, ipcRenderer } = require("electron");

// contextBridge.exposeInMainWorld("electronAPI", {

//   startClone: (url, redirectLink) =>
//     ipcRenderer.invoke("start-clone", { 
//         url, 
//         redirect: redirectLink 
//     }),

//   openOutput: () =>
//     ipcRenderer.invoke("open-output"),

//   copyHtml: () =>
//     ipcRenderer.invoke("copy-html"),

// });

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {

  startClone: (url, redirectLink) =>
    ipcRenderer.invoke("start-clone", {
      url,
      redirect: redirectLink,
    }),

  openOutput: () =>
    ipcRenderer.invoke("open-output"),

  copyHtml: () =>
    ipcRenderer.invoke("copy-html"),

  openInBrowser: () => ipcRenderer.invoke("open-in-browser"),
});