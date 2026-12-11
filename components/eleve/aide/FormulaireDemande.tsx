"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, Info, Loader2, Send } from "lucide-react";

import { ApiError } from "@/lib/api";
import {
  LIBELLE_TYPE,
  MESSAGE_MAX,
  TYPES,
  erreurImage,
  erreurMessage,
  libelleMatiere,
  messageNettoye,
  nouvelleCle,
  type TypeDemande,
} from "@/lib/aide";
import { creerDemande, leconsDeMatiere, type Demande } from "@/lib/aideApi";
import { getMonProgramme, type ProgrammeEleve } from "@/lib/eleveApi";
import FilAriane from "@/components/eleve/navigation/FilAriane";
import { CONFIG_TYPE } from "./configTypes";
import PieceJointe from "./PieceJointe";
import { BOUTON_PRIMAIRE, BOUTON_SECONDAIRE, CARTE, CHAMP, IconeType, LABEL, Message } from "./ui";

interface OptionLecon {
  id: number;
  titre: string;
}

function Conseils({ type }: { type: TypeDemande }) {
  const c = CONFIG_TYPE[type];
  return (
    <ul className="flex flex-col gap-1.5 text-[13px] text-ac-texte">
      {c.conseils.map((conseil) => (
        <li key={conseil} className="flex items-start gap-2">
          <CircleCheck className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${c.texte}`} aria-hidden="true" />
          <span>{conseil}</span>
        </li>
      ))}
    </ul>
  );
}

export default function FormulaireDemande({ typeInitial }: { typeInitial: TypeDemande }) {
  const router = useRouter();
  const [type, setType] = useState<TypeDemande>(typeInitial);
  const [matieres, setMatieres] = useState<ProgrammeEleve[]>([]);
  const [erreurMatieres, setErreurMatieres] = useState<string | null>(null);
  const [programme, setProgramme] = useState("");
  // Les leçons sont rangées avec la matière dont elles viennent : changer de matière invalide les anciennes sans effet synchrone.
  const [chargees, setChargees] = useState<{ pour: string; liste: OptionLecon[] }>({ pour: "", liste: [] });
  const lecons = chargees.pour === programme ? chargees.liste : [];
  const leconsEnCours = programme !== "" && chargees.pour !== programme;
  const [lecon, setLecon] = useState("");
  const [message, setMessage] = useState("");
  const [messageTouche, setMessageTouche] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [erreurImageMsg, setErreurImageMsg] = useState<string | null>(null);
  const [erreurMsg, setErreurMsg] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [envoyee, setEnvoyee] = useState<Demande | null>(null);
  const [confirmerAnnulation, setConfirmerAnnulation] = useState(false);
  const verrou = useRef(false);
  // Même clé tant que le contenu ne change pas : un nouvel essai après coupure ne crée jamais de doublon.
  const cle = useRef(nouvelleCle());
  const modifie = () => {
    cle.current = nouvelleCle();
  };

  const config = CONFIG_TYPE[type];
  const matiereChoisie = matieres.find((m) => String(m.id) === programme);
  const leconChoisie = lecons.find((l) => String(l.id) === lecon);
  const travailEnCours = message.trim() !== "" || image !== null;
  const messageValide = erreurMessage(message) === null;

  useEffect(() => {
    let actif = true;
    getMonProgramme()
      .then((m) => actif && setMatieres(m))
      .catch(() => actif && setErreurMatieres("Matières indisponibles. Tu peux quand même écrire ta demande."));
    return () => { actif = false; };
  }, []);

  // Les leçons viennent du programme choisi (données existantes) ; changer de matière remet la leçon à zéro.
  useEffect(() => {
    if (!programme) return;
    let actif = true;
    const matiere = matieres.find((m) => String(m.id) === programme)?.matiere.id;
    if (matiere === undefined) return;
    leconsDeMatiere(matiere)
      .then((liste) => actif && setChargees({ pour: programme, liste }))
      .catch(() => actif && setChargees({ pour: programme, liste: [] }));
    return () => { actif = false; };
  }, [programme, matieres]);

  // Avertit avant de quitter l'onglet avec une demande en cours de rédaction.
  useEffect(() => {
    if (!travailEnCours || envoyee) return;
    const avertir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avertir);
    return () => window.removeEventListener("beforeunload", avertir);
  }, [travailEnCours, envoyee]);

  function choisirImage(f: File) {
    const err = erreurImage(f);
    setErreurImageMsg(err);
    if (!err) {
      setImage(f);
      modifie();
    }
  }

  function retirerImage() {
    setImage(null);
    setErreurImageMsg(null);
    modifie();
  }

  function annuler() {
    if (travailEnCours) setConfirmerAnnulation(true);
    else router.push("/eleve/aide");
  }

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    if (verrou.current) return;
    const errMsg = erreurMessage(message);
    setErreurMsg(errMsg);
    setErreur(null);
    if (errMsg) return;
    verrou.current = true;
    setEnvoiEnCours(true);
    try {
      const creee = await creerDemande({
        cle: cle.current,
        type,
        programme: programme ? Number(programme) : null,
        lecon: programme && lecon ? Number(lecon) : null,
        message: messageNettoye(message),
        image,
      });
      // Confirmation affichée seulement après l'enregistrement réel (réponse du serveur).
      setEnvoyee(creee);
      setEnvoiEnCours(false);
    } catch (err) {
      setErreur(err instanceof ApiError ? err.message : "Envoi impossible. Vérifie ta connexion et réessaie.");
      verrou.current = false;
      setEnvoiEnCours(false);
    }
  }

  if (envoyee) {
    return (
      <div className="flex w-full flex-col gap-4">
        <FilAriane elements={[{ libelle: "Aide", href: "/eleve/aide" }, { libelle: "Nouvelle demande" }]} />
        <div className={`${CARTE} mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-5 py-8 text-center`}>
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-ac-succes-teinte text-ac-succes">
            <CircleCheck className="h-6 w-6" />
          </span>
          <h1 role="status" className="text-xl font-bold text-ac-texte">Ta demande a bien été envoyée</h1>
          <p className="text-sm text-ac-texte-2">Tu pourras consulter son suivi dans Mes demandes.</p>
          <div className="mt-2 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Link href={`/eleve/aide/demandes/${envoyee.id}`} className={BOUTON_PRIMAIRE}>Voir ma demande</Link>
            <Link href="/eleve/aide/demandes" className={BOUTON_SECONDAIRE}>Mes demandes</Link>
            <Link href="/eleve/aide" className={BOUTON_SECONDAIRE}>Retour à l&apos;aide</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate className="flex w-full flex-col gap-4">
      <FilAriane elements={[{ libelle: "Aide", href: "/eleve/aide" }, { libelle: "Nouvelle demande" }]} />
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.fond} ${config.texte}`}>
          <IconeType type={type} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight text-ac-texte sm:text-[26px]">{config.titreFormulaire}</h1>
          <p className="text-sm text-ac-texte-2">Complète les informations ci-dessous. {config.descriptionFormulaire}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[7fr_3fr]">
        <div className={`${CARTE} flex min-w-0 flex-col gap-4 p-4`}>
          <fieldset>
            <legend className={LABEL}>Type de demande</legend>
            <div role="radiogroup" aria-label="Type de demande" className="mt-1.5 grid grid-cols-3 gap-2">
              {TYPES.map((t) => {
                const c = CONFIG_TYPE[t];
                const actif = type === t;
                return (
                  <label key={t} className="cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      checked={actif}
                      onChange={() => { setType(t); modifie(); }}
                      className="peer sr-only"
                    />
                    <span
                      className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${c.focus} ${
                        actif ? `${c.fond} ${c.texte} ${c.bordure} border-2` : "border-ac-bord bg-ac-carte text-ac-texte-2 hover:bg-ac-carte-douce"
                      }`}
                    >
                      <IconeType type={t} className="h-4 w-4 shrink-0" />
                      {LIBELLE_TYPE[t]}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="matiere" className={LABEL}>Matière</label>
              <select
                id="matiere"
                value={programme}
                onChange={(e) => { setProgramme(e.target.value); setLecon(""); modifie(); }}
                className={`${CHAMP} mt-1.5`}
              >
                <option value="">Aucune</option>
                {matieres.map((m) => (
                  <option key={m.id} value={m.id}>{libelleMatiere(m.matiere.nom)}</option>
                ))}
              </select>
              {erreurMatieres && <p className="mt-1.5 text-xs text-ac-texte-2">{erreurMatieres}</p>}
            </div>
            <div>
              <label htmlFor="lecon" className={LABEL}>Leçon</label>
              <select
                id="lecon"
                value={lecon}
                onChange={(e) => { setLecon(e.target.value); modifie(); }}
                disabled={!programme || leconsEnCours}
                className={`${CHAMP} mt-1.5`}
              >
                <option value="">{programme ? (leconsEnCours ? "Chargement…" : "Aucune") : "Choisis d'abord une matière"}</option>
                {lecons.map((l) => (
                  <option key={l.id} value={l.id}>{l.titre}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="message" className={LABEL}>Ma demande</label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => { setMessage(e.target.value); setMessageTouche(true); modifie(); if (erreurMsg) setErreurMsg(null); }}
              onBlur={() => { if (messageTouche) setErreurMsg(erreurMessage(message)); }}
              maxLength={MESSAGE_MAX}
              rows={6}
              placeholder={config.placeholder}
              aria-invalid={erreurMsg ? true : undefined}
              aria-describedby={erreurMsg ? "message-erreur compteur" : "compteur"}
              className={`${CHAMP} mt-1.5 min-h-36 py-2.5 leading-relaxed lg:min-h-40`}
            />
            <div className="mt-1 flex items-start justify-between gap-3">
              {erreurMsg ? <p id="message-erreur" role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{erreurMsg}</p> : <span />}
              <p id="compteur" className="shrink-0 text-xs text-ac-texte-2">{message.length} / {MESSAGE_MAX}</p>
            </div>
          </div>

          <PieceJointe
            image={image}
            erreur={erreurImageMsg}
            onChoisir={choisirImage}
            onRetirer={retirerImage}
            miseEnValeur={type === "erreur"}
            disabled={envoiEnCours}
          />
        </div>

        <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-4">
          <section aria-labelledby="titre-conseils" className={`rounded-2xl border p-4 ${config.fond} ${config.bordure}`}>
            <h2 id="titre-conseils" className={`flex items-center gap-2 text-sm font-bold ${config.texte}`}>
              <Info className="h-4 w-4" aria-hidden="true" />
              Conseils
            </h2>
            <div className="mt-2">
              <Conseils type={type} />
            </div>
            <p className="mt-2 text-xs text-ac-texte-2">Une capture d&apos;écran aide l&apos;équipe à comprendre ta demande.</p>
          </section>

          <section aria-labelledby="titre-recap" className={`${CARTE} hidden p-4 lg:block`}>
            <h2 id="titre-recap" className="text-sm font-bold text-ac-texte">Récapitulatif</h2>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
              <dt className="text-ac-texte-2">Type</dt>
              <dd className="text-right font-medium text-ac-texte">{LIBELLE_TYPE[type]}</dd>
              <dt className="text-ac-texte-2">Matière</dt>
              <dd className="truncate text-right font-medium text-ac-texte">{matiereChoisie ? libelleMatiere(matiereChoisie.matiere.nom) : "Aucune"}</dd>
              {leconChoisie && (
                <>
                  <dt className="text-ac-texte-2">Leçon</dt>
                  <dd className="truncate text-right font-medium text-ac-texte" title={leconChoisie.titre}>{leconChoisie.titre}</dd>
                </>
              )}
              <dt className="text-ac-texte-2">Caractères</dt>
              <dd className="text-right font-medium text-ac-texte">{message.length} / {MESSAGE_MAX}</dd>
              <dt className="text-ac-texte-2">Pièce jointe</dt>
              <dd className="text-right font-medium text-ac-texte">{image ? "Oui" : "Non"}</dd>
            </dl>
          </section>

          {erreur && <Message ton="erreur">{erreur}</Message>}

          {confirmerAnnulation ? (
            <div role="alertdialog" aria-label="Abandonner la demande" className={`${CARTE} flex flex-col gap-2 p-3`}>
              <p className="text-sm font-medium text-ac-texte">Abandonner ta demande ? Ce que tu as écrit sera perdu.</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmerAnnulation(false)} className={`${BOUTON_PRIMAIRE} flex-1`}>Continuer</button>
                <button type="button" onClick={() => router.push("/eleve/aide")} className={`${BOUTON_SECONDAIRE} flex-1`}>Abandonner</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={envoiEnCours || !messageValide}
                aria-busy={envoiEnCours}
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-ac-bord disabled:text-ac-texte-2 ${config.bouton} ${config.focus}`}
              >
                {envoiEnCours ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {envoiEnCours ? "Envoi en cours…" : "Envoyer ma demande"}
              </button>
              <button type="button" onClick={annuler} disabled={envoiEnCours} className={BOUTON_SECONDAIRE}>
                Annuler
              </button>
            </div>
          )}
        </aside>
      </div>
    </form>
  );
}
