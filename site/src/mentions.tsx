import React from "react";
import ReactDOM from "react-dom/client";
import { ArrowLeft } from "lucide-react";
import { EDITEUR, HEBERGEUR, SERVICE } from "./donnees";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "./index.css";

function Bloc({ id, titre, children }: { id: string; titre: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-gray-200 py-10">
      <h2 className="text-2xl font-medium tracking-tight text-gray-900 md:text-3xl">{titre}</h2>
      <div className="mt-5 grid gap-4 leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}

const mail = <a className="font-semibold text-gray-900 underline underline-offset-4" href={`mailto:${EDITEUR.contact}`}>{EDITEUR.contact}</a>;

function Page() {
  return (
    <>
      <header className="px-6 pt-8 md:px-12">
        <a href="/" className="inline-flex min-h-[44px] items-center gap-3 text-[11px] font-bold uppercase tracking-[0.25em] text-gray-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {SERVICE}
        </a>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-16 md:px-12">
        <h1 className="text-5xl font-medium leading-[1.05] tracking-tight text-gray-900 md:text-7xl">Mentions légales</h1>

        <div className="mt-14">
          <Bloc id="editeur" titre="Éditeur du site">
            <p>Le service {SERVICE} est édité par {EDITEUR.nom}.</p>
            <p>SIREN : {EDITEUR.siren} — Code APE : {EDITEUR.ape}.</p>
            <p>Directeur de la publication : {EDITEUR.directeur}.</p>
            <p>Contact : {mail}.</p>
          </Bloc>

          <Bloc id="hebergement" titre="Hébergement">
            <p>Le site, les pages de marchés et la base de données du service sont hébergés par {HEBERGEUR}.</p>
          </Bloc>

          <Bloc id="donnees" titre="Données personnelles">
            <p>
              <b className="text-gray-900">Responsable du traitement :</b> {EDITEUR.nom}, joignable à {mail}.
            </p>
            <p>
              <b className="text-gray-900">Données collectées :</b> l'adresse e-mail, le métier, les départements et la précision que vous indiquez dans le formulaire d'essai.
            </p>
            <p>
              <b className="text-gray-900">Finalité :</b> vous envoyer les marchés publics qui correspondent à votre activité et vous répondre. Les données ne sont ni vendues ni cédées.
            </p>
            <p>
              <b className="text-gray-900">Base légale :</b> votre demande d'essai, c'est-à-dire l'exécution de mesures précontractuelles prises à votre demande (article 6.1.b du RGPD).
            </p>
            <p>
              <b className="text-gray-900">Durée de conservation :</b> le temps de l'essai et de l'abonnement, puis trois ans après le dernier échange, sauf demande de suppression de votre part.
            </p>
            <p>
              <b className="text-gray-900">Destinataire et transfert :</b> les données sont stockées chez Cloudflare, Inc. (États-Unis), sous-traitant de l'hébergement, qui encadre les transferts hors de l'Union européenne par les clauses contractuelles types de la Commission européenne.
            </p>
            <p>
              <b className="text-gray-900">Vos droits :</b> accès, rectification, effacement, opposition, limitation et portabilité. Écrivez à {mail} ; vous pouvez aussi saisir la CNIL (cnil.fr).
            </p>
            <p>
              <b className="text-gray-900">Cookies :</b> ce site ne dépose aucun cookie et n'utilise aucun outil de mesure d'audience.
            </p>
          </Bloc>

          <Bloc id="sources" titre="Sources des marchés">
            <p>
              Les avis proviennent du Bulletin officiel des annonces des marchés publics (BOAMP), publiés en données ouvertes par la Direction de l'information légale et administrative (DILA). Le tri, les scores et les mémoires techniques sont produits automatiquement : vérifiez toujours l'avis officiel et le dossier de consultation avant de répondre.
            </p>
          </Bloc>
        </div>
      </main>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>,
);
