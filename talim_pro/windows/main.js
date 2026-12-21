const { app, BrowserWindow, shell, Menu } = require("electron");
const fs = require("fs");
const path = require("path");

// config.json avval .exe yonidan, keyin ilova ichidan o'qiladi: saytni qayta yig'masdan almashtirish mumkin.
function siteUrl() {
  for (const file of [path.join(path.dirname(process.execPath), "config.json"), path.join(__dirname, "config.json")]) {
    try {
      const url = JSON.parse(fs.readFileSync(file, "utf8")).siteUrl;
      if (/^https:\/\//.test(url || "") && !/\/\/(www\.)?example\.com/.test(url)) return url;
    } catch (_) { /* keyingi fayl */ }
  }
  return "";
}

const url = siteUrl();
const origin = url ? new URL(url).origin : "";
const page = (name, query = {}) => ({ file: path.join(__dirname, name), query });

if (!app.requestSingleInstanceLock()) app.quit();

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600,
    title: "TA'LIM PRO", icon: path.join(__dirname, "icon.png"), backgroundColor: "#102544",
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  const show = (name, query) => win.loadFile(path.join(__dirname, name), { query });

  if (!url) return show("offline.html", { setup: "1" });
  win.loadURL(url);

  // Faqat o'z saytimiz ilova ichida ochiladi; tashqi havolalar brauzerga o'tadi.
  win.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https:\/\//.test(target)) shell.openExternal(target);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, target) => {
    if (new URL(target).origin !== origin && !target.startsWith("file:")) {
      event.preventDefault();
      if (/^https:\/\//.test(target)) shell.openExternal(target);
    }
  });
  win.webContents.on("did-fail-load", (_e, code, _d, failedUrl, isMain) => {
    if (isMain && code !== -3) show("offline.html", { u: failedUrl });
  });
  app.on("second-instance", () => { if (win.isMinimized()) win.restore(); win.focus(); });
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
