// Appels à Claude : tri des annonces pour un prospect, puis exemple de mémoire technique.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Env, Prospect } from "./types";
import type { Avis } from "./boamp";

// Modèles réglables par variables d'environnement.
const modeleTri = (env: Env) => env.MODELE_TRI || "claude-haiku-5-5";             // volume : beaucoup d'annonces
const modeleRedaction = (env: Env) => env.MODELE_REDACTION || "claude-opus-5-5";  // qualité : un texte par prospect

const client = (env: Env) => new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined });

const Tri = z.object({
  resultats: z.array(z.object({
    idweb: z.string(),
    score: z.number().describe("0 à 100 : à quel point l'entreprise peut répondre à ce marché"),
    raison: z.string().describe("Une phrase, en français, qui dit pourquoi le marché correspond (ou pas)"),
    vigilance: z.string().describe("Point bloquant éventuel (certification, taille, délai), chaîne vide sinon"),
  })),
});
export type Note = z.infer<typeof Tri>["resultats"][number];

const SYSTEME_TRI = `Tu aides une petite entreprise française à repérer les marchés publics auxquels elle peut répondre.
On te donne le profil de l'entreprise et une liste d'avis de marché du BOAMP.
Pour CHAQUE avis, donne un score de 0 à 100 :
- 80-100 : c'est exactement son métier, dans sa zone et à sa taille.
- 60-79 : son métier est une part importante du marché (un lot, par exemple).
- 30-59 : lien partiel, il faudrait sous-traiter ou se grouper.
- 0-29 : hors sujet (mot-clé trompeur, autre métier, mission d'études au lieu de travaux, etc.).
Sois exigeant : un patron qui reçoit un marché hors sujet perd confiance dans l'outil.
Rédige "raison" et "vigilance" en français simple, sans jargon, en une phrase chacune.`;

function decrireProspect(p: Prospect): string {
  return [
    `Entreprise : ${p.entreprise}${p.ville ? ` (${p.ville})` : ""}`,
    `Métier : ${p.metier}`,
    `Zone : départements ${JSON.parse(p.departements).join(", ")}`,
    p.montant_max ? `Taille maximale d'un marché : ${p.montant_max} €` : "",
  ].filter(Boolean).join("\n");
}

function decrireAvis(a: Avis): string {
  return [
    `[${a.idweb}] ${a.objet}`,
    `Acheteur : ${a.acheteur ?? "?"} — départements ${a.departements.replace(/^,|,$/g, "")} — ${a.type_marche.replace(/^,|,$/g, "")}`,
    a.montant ? `Montant estimé : ${Math.round(a.montant)} €` : "",
    a.descripteurs ? `Catégories : ${a.descripteurs}` : "",
    a.resume ? `Description : ${a.resume.slice(0, 700)}` : "",
  ].filter(Boolean).join("\n");
}

/** Note chaque annonce candidate pour ce prospect (par paquets de 20). */
export async function trier(env: Env, p: Prospect, avis: Avis[]): Promise<Note[]> {
  const notes: Note[] = [];
  for (let i = 0; i < avis.length; i += 20) {
    const paquet = avis.slice(i, i + 20);
    const res = await client(env).beta.messages.parse({
      model: modeleTri(env),
      max_tokens: 8000,
      output_config: { effort: "low", format: betaZodOutputFormat(Tri) },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEME_TRI,
      messages: [{
        role: "user",
        content: `PROFIL DE L'ENTREPRISE\n${decrireProspect(p)}\n\nAVIS À NOTER (${paquet.length})\n\n` +
          paquet.map(decrireAvis).join("\n\n"),
      }],
    });
    if (res.stop_reason === "refusal") throw new Error("Claude a refusé de noter les annonces");
    if (!res.parsed_output) throw new Error(`Réponse de tri illisible (arrêt : ${res.stop_reason})`);
    const connus = new Set(paquet.map(a => a.idweb));
    notes.push(...res.parsed_output.resultats.filter(n => connus.has(n.idweb)));
  }
  return notes;
}

const SYSTEME_MEMOIRE = `Tu rédiges, en français, des mémoires techniques pour des PME qui répondent à des marchés publics.
Ton texte sert d'exemple : le dirigeant doit se dire « c'est exactement ce que j'aurais mis, en mieux ».
Règles :
- Appuie-toi sur l'objet et la description de l'avis : reprends les besoins de l'acheteur avec ses mots.
- N'invente AUCUN fait sur l'entreprise (effectif, chiffres, références, certifications, matériel précis).
  Là où il faut une information propre à l'entreprise, écris un champ à compléter entre crochets,
  par exemple [nombre de compagnons affectés] ou [référence d'un chantier similaire].
- Style direct, phrases courtes, pas de formules creuses ni de superlatifs.
- Format Markdown : titres ## et ###, listes à puces quand c'est utile. Pas de tableau.
- Longueur : 600 à 900 mots.`;

/** Premier jet de mémoire technique (extrait) pour un marché, à montrer au prospect. */
export async function redigerExemple(env: Env, p: Prospect, a: Avis): Promise<string> {
  const res = await client(env).beta.messages.create({
    model: modeleRedaction(env),
    max_tokens: 16000,
    output_config: { effort: "medium" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEME_MEMOIRE,
    messages: [{
      role: "user",
      content: `ENTREPRISE\n${decrireProspect(p)}\n\nMARCHÉ\n${decrireAvis(a)}\n\n` +
        `Rédige un extrait de mémoire technique pour ce marché avec ces parties :\n` +
        `## Compréhension du besoin\n## Moyens humains et matériels\n## Méthodologie et organisation du chantier\n` +
        `## Planning prévisionnel\n## Qualité, sécurité et environnement`,
    }],
  });
  if (res.stop_reason === "refusal") throw new Error("Claude a refusé de rédiger le mémoire");
  const texte = res.content.flatMap(b => b.type === "text" ? [b.text] : []).join("\n").trim();
  if (!texte) throw new Error(`Mémoire vide (arrêt : ${res.stop_reason})`);
  return texte;
}
