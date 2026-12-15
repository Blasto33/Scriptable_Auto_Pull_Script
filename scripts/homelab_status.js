const widget = new ListWidget();
widget.setPadding(-64, 16, 16, 16);

const gradient = new LinearGradient();
gradient.locations = [0, 1];
gradient.colors = [
  new Color("#141E30"),
  new Color("#243B55")
];
widget.backgroundGradient = gradient;

// Header
const headerStack = widget.addStack();
headerStack.centerAlignContent();

const titleText = headerStack.addText("HOMELAB STATUS");
titleText.font = Font.boldSystemFont(11);
titleText.textColor = new Color("#8ECAE6");

headerStack.addSpacer();

const now = new Date();
const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const timeText = headerStack.addText(timeStr);
timeText.font = Font.mediumSystemFont(11);
timeText.textColor = new Color("#FFFFFF", 0.7);

widget.addSpacer(10);

const mainText = widget.addText("Prêt pour la journée !");
mainText.font = Font.boldSystemFont(18);
mainText.textColor = Color.white();

const columns = widget.addStack();
columns.topAlignContent();

const cpu = columns.addStack();
cpu.layoutVertically();
cpu.addText("CPU").font = Font.boldSystemFont(12);
cpu.addText("24%").font = Font.regularSystemFont(16);

columns.addSpacer(); // Espace entre les colonnes

const ram = columns.addStack();
ram.layoutVertically();
ram.addText("RAM").font = Font.boldSystemFont(12);
ram.addText("6.2 Go").font = Font.regularSystemFont(16);

columns.addSpacer();

const disk = columns.addStack();
disk.layoutVertically();
disk.addText("Disk free").font = Font.boldSystemFont(12);
disk.addText("52Go").font = Font.regularSystemFont(16);

widget.addSpacer(4);

const subText = widget.addText("Appuyez pour ouvrir Scriptable");
subText.font = Font.regularSystemFont(12);
subText.textColor = new Color("#FFFFFF", 0.75);

// Ouvrir l'app (ou une URL) au clic sur le widget
widget.url = "scriptable:///run/" + encodeURIComponent(Script.name());

// 4. Affichage (aperçu dans l'app + rendu widget)
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
