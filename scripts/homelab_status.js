// 1. Créer le widget
const widget = new ListWidget();
widget.setPadding(-64, 16, 16, 16);

// Dégradé d'arrière-plan
const gradient = new LinearGradient();
gradient.locations = [0, 1];
gradient.colors = [
  new Color("#141E30"),
  new Color("#243B55")
];
widget.backgroundGradient = gradient;

// 2. En-tête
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

// 3. Contenu principal (monitoring)
const mainText = widget.addText("Prêt pour la journée !");
mainText.font = Font.boldSystemFont(18);
mainText.textColor = Color.white();

// Monitoring test
const row = widget.addStack();
row.centerAlignContent();

const icon = SFSymbol.named("flame.fill");
const iconImg = row.addImage(icon.image);
iconImg.imageSize = new Size(16, 16);
iconImg.tintColor = new Color("#F97316");

row.addSpacer(6);

const label = row.addText("Série :");
label.font = Font.mediumSystemFont(14);
label.textColor = Color.white();

row.addSpacer(4);

// 4. Ajouter le second texte côte-à-côte
const value = row.addText("12 jours");
value.font = Font.boldSystemFont(14);
value.textColor = new Color("#38BDF8");

// End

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
  await widget.presentSmall();
}
Script.complete();
