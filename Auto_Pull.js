// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: blue; icon-glyph: sf:arrow.down.message.fill;
// === CONFIGURATION ===
const CONFIG = {
  owner: "Blasto33",
  repo: "Scriptable_Auto_Pull_Script",
  branch: "main",
  // Token optionnel (requis uniquement si le dépôt est privé)
  token: "",
  // Dossier cible dans iCloud Drive/Scriptable/
  targetFolder: "./",
  // Liste des chemins de fichiers dans le dépôt à récupérer
  files: [
    "README.md",
//     "data/config.json",
    "scripts/homelab_status.js"
  ]
};

// === GESTION FICHIERS (iCloud Drive avec repli local) ===
const fm = FileManager.iCloud();
const baseDir = fm.documentsDirectory();
// fm.joinPath(fm.documentsDirectory(), CONFIG.targetFolder);

if (!fm.fileExists(baseDir)) {
  fm.createDirectory(baseDir, true);
}

function buildHeaders() {
  const headers = {
    "User-Agent": "Scriptable-Git-Sync"
  };
  if (CONFIG.token && CONFIG.token.trim().length > 0) {
    headers["Authorization"] = `Bearer ${CONFIG.token.trim()}`;
  }
  return headers;
}

async function fetchFileContent(filePath) {
  // Utilise l'API Contents de GitHub (fonctionne pour dépôts publics et privés)
  const encodedPath = filePath
    .split("/")
    .map(segment => encodeURIComponent(segment))
    .join("/");

  const url = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/contents/${encodedPath}?ref=${encodeURIComponent(CONFIG.branch)}`;
  const req = new Request(url);
  req.headers = buildHeaders();

  const json = await req.loadJSON();

  if (!json || !json.content) {
    throw new Error(`Contenu introuvable pour ${filePath}`);
  }

  const cleanBase64 = json.content.replace(/\n/g, "");
  return Data.fromBase64String(cleanBase64);
}

function writeDataToTarget(relativePath, data) {
  const fullPath = fm.joinPath(baseDir, relativePath);
  const parentDir = fullPath.substring(0, fullPath.lastIndexOf("/"));

  if (parentDir && !fm.fileExists(parentDir)) {
    fm.createDirectory(parentDir, true);
  }

  fm.write(fullPath, data);
  return fullPath;
}

// === Main ===
async function runSync() {
  const results = [];

  for (const filePath of CONFIG.files) {
    try {
      const data = await fetchFileContent(filePath);
      const savedPath = writeDataToTarget("scripts/" + filePath, data);
      results.push({ file: filePath, ok: true, path: savedPath });
    } catch (err) {
      results.push({ file: filePath, ok: false, error: err.message });
    }
  }

  const okCount = results.filter(r => r.ok).length;
  const failCount = results.length - okCount;
  const summary = `Git Pull (${CONFIG.branch}) : ${okCount} OK, ${failCount} erreur(s)`;

  // Notification si lancé hors widget ou en raccourci
  if (!config.runsInWidget) {
    const notif = new Notification();
    notif.title = "Scriptable Git Sync";
    notif.body = summary;
    await notif.schedule();
  }

  // Affichage widget si utilisé comme widget
  if (config.runsInWidget) {
    const widget = new ListWidget();
    widget.setPadding(14, 14, 14, 14);
    widget.backgroundColor = new Color("#111827");

    const title = widget.addText(`${CONFIG.repo} (${CONFIG.branch})`);
    title.font = Font.boldSystemFont(14);
    title.textColor = Color.white();

    widget.addSpacer(6);

    const status = widget.addText(summary);
    status.font = Font.mediumSystemFont(12);
    status.textColor = failCount === 0 ? new Color("#34D399") : new Color("#FBBF24");

    widget.addSpacer(8);

    const time = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    const updated = widget.addText(`MAJ : ${time}`);
    updated.font = Font.regularSystemFont(10);
    updated.textColor = new Color("#9CA3AF");

    Script.setWidget(widget);
  } else {
    console.log(summary);
    console.log(JSON.stringify(results, null, 2));
  }

  Script.complete();
}

await runSync();