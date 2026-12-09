// Tests des fonctions pures : extraction BOAMP, mots-clés, rendu HTML.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildSync } from "esbuild";

const charger = async (entree) => {
  const code = buildSync({ entryPoints: [entree], bundle: true, format: "esm", write: false, loader: { ".sql": "text" } }).outputFiles[0].text;
  return import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
};
const boamp = await charger("src/boamp.ts");
const moteur = await charger("src/moteur.ts");
const pages = await charger("src/pages.ts");
const bruts = JSON.parse(readFileSync(new URL("./fixture_boamp.json", import.meta.url)));

test("convertit de vraies annonces du BOAMP", () => {
  const avis = bruts.map(boamp.convertir);
  assert.equal(avis.length, 10);
  for (const a of avis) {
    assert.ok(a.idweb && a.objet);
    assert.match(a.date_parution, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(a.departements, /^,(\w+,)+$|^$/);
    assert.match(a.type_marche, /^,[A-Z,]*,$/);
    assert.ok(a.url.startsWith("https://www.boamp.fr/"));
    assert.equal(a.recherche, boamp.normaliser(a.recherche));
  }
  assert.ok(avis.some(a => a.montant > 0), "au moins un montant extrait");
  assert.ok(avis.filter(a => a.resume).length >= 8, "descriptions extraites");
});

test("montant : total du marché prioritaire sur la somme des lots", () => {
  const eforms = { EFORMS: { ContractNotice: {
    "cac:ProcurementProject": { "cac:RequestedTenderTotal": { "cbc:EstimatedOverallContractAmount": { "#text": "500000" } } },
    "cac:ProcurementProjectLot": [
      { "cac:ProcurementProject": { "cac:RequestedTenderTotal": { "cbc:EstimatedOverallContractAmount": { "#text": "200000" } } } },
      { "cac:ProcurementProject": { "cac:RequestedTenderTotal": { "cbc:EstimatedOverallContractAmount": { "#text": "300000" } } } },
    ] } } };
  assert.equal(boamp.extraireMontant(eforms), 500000);
  delete eforms.EFORMS.ContractNotice["cac:ProcurementProject"];
  assert.equal(boamp.extraireMontant(eforms), 500000);
  assert.equal(boamp.extraireMontant({ FNSimple: { initial: { natureMarche: { valeurEstimee: { valeur: "45 000" } } } } }), 45000);
  assert.equal(boamp.extraireMontant({ MAPA: {} }), null);
});

test("mots-clés : accents, pluriels, exclusions", () => {
  const r = boamp.normaliser("Travaux de PEINTURES et revêtements de façades — Lot n°3");
  assert.ok(moteur.correspond(r, ["peinture"], []));
  assert.ok(moteur.correspond(r, ["Façade"], []));
  assert.ok(moteur.correspond(r, ["revetement de facade"], []) === false); // « de façades » : pas la même suite
  assert.ok(!moteur.correspond(r, ["peinture"], ["lot n 3"]));
  assert.ok(!moteur.correspond(r, ["eint"], []), "un mot-clé correspond au début d'un mot");
  assert.ok(!moteur.correspond(r, [""], []));
});

test("dates", () => {
  assert.equal(moteur.decaler("2026-03-01", -1), "2026-02-28");
  assert.equal(pages.dateLongue("2026-12-09T15:00:00+00:00"), "9 décembre 2026");
});

test("markdown : échappe le HTML et surligne les champs à compléter", () => {
  const h = pages.markdown("## Titre <script>\nTexte **gras** avec [effectif] ici.\n- un\n- deux\n\nFin");
  assert.ok(h.includes("<h3>Titre &lt;script&gt;</h3>"));
  assert.ok(h.includes("<strong>gras</strong>"));
  assert.ok(h.includes('<mark title="À compléter avec vos informations">[effectif]</mark>'));
  assert.ok(h.includes("<ul>\n<li>un</li>\n<li>deux</li>\n</ul>"));
  assert.ok(!h.includes("<script>"));
});

test("page prospect et message", () => {
  const env = { PUBLIC_URL: "https://ex.workers.dev", CONTACT_EMAIL: "moi@ex.fr" };
  const p = { slug: "peinture-martin-abcde", entreprise: "Peinture <Martin>", ville: "Lyon", departements: '["69","38"]' };
  const r = { du: "2026-11-09", au: "2026-12-09", annonces_lues: 300, candidats: 12, montant_total: 210000, sans_montant: 1,
    marches: [
      { idweb: "1", objet: "Peinture école", acheteur: "Ville", departements: ",69,", date_parution: "2026-11-20",
        date_limite: "2026-12-20T12:00:00", montant: 210000, url: "https://www.boamp.fr/x", score: 92, raison: "Votre métier.", vigilance: "" },
      { idweb: "2", objet: "Peinture mairie", acheteur: null, departements: ",38,", date_parution: "2026-11-10",
        date_limite: "2026-11-30", montant: null, url: "https://www.boamp.fr/y", score: 70, raison: "Un lot.", vigilance: "Qualibat exigé" },
    ],
    exemple: { idweb: "1", objet: "Peinture école", texte: "## Compréhension du besoin\nTexte [à compléter]." } };
  const h = pages.pageRapport(env, p, r, "/r/peinture-martin-abcde/essai", "2026-12-09T10:00:00Z");
  assert.ok(h.includes('<h1><span class="chiffre">210 000 €</span> de marchés publics pour vous en 30 jours</h1>'));
  assert.ok(h.includes("210 000 €"));
  assert.ok(h.includes("Un de ces marchés est encore ouvert"));
  assert.ok(h.includes("11 jours restants"), "jours restants calculés à la date de visite");
  assert.ok(h.includes("Le marché déjà clôturé"));
  assert.ok(h.includes("Peinture mairie") && h.includes("Clôturé le 30 nov."));
  // Vu plus tard, le même marché est clôturé.
  assert.ok(pages.pageRapport(env, p, r, "/x", "2027-01-05T10:00:00Z").includes("Les 2 marchés déjà clôturés"));
  assert.ok(h.includes("Peinture &lt;Martin&gt;") && !h.includes("<Martin>"));
  assert.ok(h.includes("noindex"));
  const msg = pages.messageProspect(env, p, r);
  assert.ok(msg.includes("Ces 30 derniers jours, 2 marchés publics"));
  assert.ok(msg.includes("https://ex.workers.dev/r/peinture-martin-abcde"));
  assert.equal(pages.messageProspect(env, p, { ...r, marches: [] }), "");
});
