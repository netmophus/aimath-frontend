"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { IconTarget } from "@tabler/icons-react";
import { MousePointerClick } from "lucide-react";

import { ApiError } from "@/lib/api";
import type { LeconResume, TermeGlossaireEleve } from "@/lib/eleveApi";
import { useAuth } from "@/lib/auth";
import { appliquerDroitsLocaux } from "@/lib/lecon/acces";
import { erreurAffichable, estAnnulation } from "@/lib/lecon/chargement";
import { cleSession, fournisseurLocal, fournisseurReseau, resumeDepuisLecon, resumeReseau, type FournisseurContenu } from "@/lib/lecon/fournisseur";
import { getLeconLocale, listerIdsTelecharges } from "@/lib/offlineStore";
import { extraireMatiere, matiereCourte } from "@/lib/contexteLecon";
import {
  etatRubrique,
  extraireClasseDuLibelle,
  MESSAGE_RUBRIQUE_VIDE,
  rubriqueEffective,
  rubriquesVerrouillees,
  rubriquesDisponibles,
  sansTitreObjectifs,
  type ContenuLecon,
  type RubriqueId,
} from "@/lib/lecon/rubriques";
import RenduMarkdown from "@/components/RenduMarkdown";
import EncadreLecon from "@/components/eleve/EncadreLecon";
import { idOnglet, idPanneau } from "@/components/eleve/OngletsLecon";
import EnTeteLecon from "@/components/eleve/lecon/EnTeteLecon";
import MenuRubriquesLecon from "@/components/eleve/lecon/MenuRubriquesLecon";
import CoursLecon from "@/components/eleve/lecon/CoursLecon";
import CatalogueExercices from "@/components/eleve/lecon/CatalogueExercices";
import RubriqueMarkdown from "@/components/eleve/lecon/RubriqueMarkdown";
import GlossaireLecon from "@/components/eleve/lecon/GlossaireLecon";
import { MessageErreur } from "@/components/eleve/lecon/useChargement";
import { useDeclarerProgrammeActif } from "@/components/eleve/navigation/ContexteProgrammes";
import ModaleTerme from "@/components/eleve/ModaleTerme";
import BoutonTelecharger from "@/components/eleve/BoutonTelecharger";
import { IDENTITES_RUBRIQUES } from "@/components/eleve/teintesLecon";
import { enregistrerOuvreurSimulation } from "@/lib/lecon/simulerNotion";
import MurDeblocage from "@/components/eleve/MurDeblocage";

import "./lecon.css";

type OngletId = RubriqueId;

/** Préfixe des identifiants ARIA (onglets / panneaux) de cette page. */
const PREFIXE_ARIA = "lecon";

function estVide(texte: string): boolean {
  return texte.trim().length === 0;
}

/** D'où vient le contenu actuellement affiché — détermine comment le
 * glossaire résout ses termes (voir ModaleTerme) : réseau → API classique,
 * locale → dictionnaire stocké avec le téléchargement (jamais d'appel réseau). */
type SourceLecon = "reseau" | "locale";

/** Ce que la page connaît de la leçon pour dessiner le menu, sans aucun texte de rubrique. */
function contenuPourMenu(r: LeconResume): ContenuLecon {
  const marque = (v: boolean) => (v ? "x" : "");
  return {
    histoire: marque(r.presence.pourquoi),
    demonstrations: marque(r.presence.demonstrations),
    sujet_examen: marque(r.presence.examen),
    simuler_pour_comprendre: marque(r.presence.simuler),
    pour_aller_plus_loin: marque(r.presence.plus_loin),
    exercices: r.exercices,
    verrouille: r.verrouille,
    acces: r.acces,
  };
}

/**
 * Page de lecture d'une leçon — CHARGEMENT PROGRESSIF.
 * À l'ouverture : seulement le résumé (identité, menu, droits, objectifs, catalogue des exercices). Le contenu d'une
 * rubrique n'est demandé — et rendu — que lorsque l'élève l'ouvre ; une rubrique volumineuse est elle-même présentée
 * partie par partie. Les autres rubriques ne sont JAMAIS montées dans le DOM. Une erreur sur une rubrique n'empêche
 * pas d'utiliser le reste de la leçon, et aucune attente n'est infinie (délai maximal + « Réessayer »).
 */
export default function LeconEleveDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const leconId = Number(params.id);
  const { user } = useAuth();
  // Les droits dépendent de l'abonnement : après un paiement NITA ou l'activation d'une carte, la leçon est rechargée.
  const abonne = user?.aUnAbonnementActif ?? false;
  const session = useMemo(() => cleSession(user?.telephone ?? "anonyme", abonne), [user?.telephone, abonne]);

  const [resume, setResume] = useState<LeconResume | null>(null);
  const [fournisseur, setFournisseur] = useState<FournisseurContenu | null>(null);
  const [source, setSource] = useState<SourceLecon | null>(null);
  const [termesLocaux, setTermesLocaux] = useState<Record<string, TermeGlossaireEleve> | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<ReturnType<typeof erreurAffichable> | null>(null);
  const [tentative, setTentative] = useState(0);
  // null à l'arrivée : aucune rubrique n'est présélectionnée, la présentation de la leçon s'affiche ; une rubrique
  // devient active uniquement quand l'élève clique dessus.
  const [ongletActif, setOngletActif] = useState<OngletId | null>(null);
  const [slugOuvert, setSlugOuvert] = useState<string | null>(null);
  const [idsTelecharges, setIdsTelecharges] = useState<Set<number>>(new Set());

  // La matière de la leçon est marquée active dans la barre latérale.
  useDeclarerProgrammeActif(resume?.notion.programme.id ?? null);

  // Bouton « Simuler cette notion » placé dans une autre rubrique : ouvre « Simuler pour comprendre » (le laboratoire lit l'expérience demandée).
  const simulerPresent = Boolean(resume?.presence?.simuler);
  const ongletRef = useRef<OngletId | null>(null);
  useEffect(() => {
    ongletRef.current = ongletActif;
  }, [ongletActif]);
  // Rubrique et position de lecture d'où l'élève est parti : le bandeau « Retour » les restitue.
  const [origineSimulation, setOrigineSimulation] = useState<{ onglet: OngletId; y: number } | null>(null);
  useEffect(() => {
    if (!simulerPresent) return;
    return enregistrerOuvreurSimulation(() => {
      const depart = ongletRef.current;
      if (depart !== null && depart !== "simuler") setOrigineSimulation({ onglet: depart, y: window.scrollY });
      setOngletActif("simuler");
      window.scrollTo({ top: 0 });
      return true;
    });
  }, [simulerPresent]);
  function retourDepuisSimulation() {
    const o = origineSimulation;
    if (!o) return;
    setOrigineSimulation(null);
    setOngletActif(o.onglet);
    for (const delai of [60, 400, 1200]) window.setTimeout(() => window.scrollTo({ top: o.y }), delai);
  }

  // Stratégie de lecture : réseau d'abord — TOUJOURS tenté, indépendamment de navigator.onLine — puis repli sur la
  // copie locale (IndexedDB) si l'appel échoue. Le réseau ne renvoie plus que le RÉSUMÉ (léger) ; la copie locale, elle,
  // est complète et lue sans réseau. Délai maximal sur la requête : jamais d'indicateur qui tourne indéfiniment.
  useEffect(() => {
    let actif = true;
    const controleur = new AbortController();

    async function charger() {
      setChargement(true);
      setErreur(null);
      setOngletActif(null);
      setSource(null);
      setTermesLocaux(null);

      let donneesReseau: LeconResume | null = null;
      let erreurReseau: unknown = null;
      try {
        donneesReseau = await resumeReseau(leconId, session, controleur.signal);
      } catch (error) {
        erreurReseau = error;
      }

      if (!actif || (erreurReseau && estAnnulation(erreurReseau))) return;

      if (donneesReseau) {
        setResume(donneesReseau);
        setFournisseur(fournisseurReseau(leconId, session));
        setSource("reseau");
        setChargement(false);
        return;
      }

      const locale = await getLeconLocale(leconId);
      if (!actif) return;

      if (locale) {
        const complete = appliquerDroitsLocaux(locale.contenuComplet, abonne);
        setResume(resumeDepuisLecon(complete, Object.keys(locale.termesGlossaire).length));
        setFournisseur(fournisseurLocal(complete, locale.termesGlossaire));
        setTermesLocaux(locale.termesGlossaire);
        setSource("locale");
        setChargement(false);
        return;
      }

      const e = erreurAffichable(erreurReseau);
      setErreur(
        erreurReseau instanceof ApiError && erreurReseau.status === 404
          ? { ...e, message: "Cette leçon n'est pas disponible." }
          : e.reessayable
            ? { ...e, message: `${e.message} Cette leçon n'est pas non plus téléchargée sur cet appareil.` }
            : e
      );
      setChargement(false);
    }

    charger();
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [leconId, abonne, session, tentative]);

  // Pour le bouton "Voir la leçon" du glossaire en mode hors-ligne (voir
  // ModaleTerme) : quelles leçons sont, elles aussi, disponibles localement.
  useEffect(() => {
    let actif = true;
    listerIdsTelecharges().then((ids) => {
      if (actif) setIdsTelecharges(ids);
    });
    return () => {
      actif = false;
    };
  }, []);

  function surChangementTelechargement(telechargee: boolean) {
    setIdsTelecharges((precedent) => {
      const suivant = new Set(precedent);
      if (telechargee) suivant.add(leconId);
      else suivant.delete(leconId);
      return suivant;
    });
  }

  const reessayer = useCallback(() => setTentative((n) => n + 1), []);

  if (chargement) {
    return (
      <div className="mx-auto flex w-full max-w-[1214px] flex-col gap-5" aria-busy="true" aria-label="Chargement de la leçon">
        <div className="h-40 animate-pulse rounded-3xl bg-fh-sable/50" />
        <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
          <div className="h-16 animate-pulse rounded-2xl bg-fh-sable/50 lg:h-72" />
          <div className="h-64 animate-pulse rounded-3xl bg-fh-sable/50" />
        </div>
      </div>
    );
  }

  if (erreur || !resume || !fournisseur) {
    return (
      <div className="mx-auto flex w-full max-w-[720px] flex-col items-center gap-4 py-10 text-center">
        <MessageErreur erreur={erreur ?? { message: "Leçon introuvable.", reessayable: false, statut: 404 }} onReessayer={reessayer} nom="Cette leçon" />
        <button
          type="button"
          onClick={() => router.push("/eleve")}
          className="min-h-11 rounded-full border border-fh-bleu/20 px-4 text-sm font-medium text-fh-bleu transition-colors hover:bg-fh-sable/60"
        >
          ← Retour
        </button>
      </div>
    );
  }

  const libelleProgramme = resume.notion.programme.libelle;
  const matiere = matiereCourte(extraireMatiere(libelleProgramme));
  const classe = extraireClasseDuLibelle(libelleProgramme);

  const contenuMenu = contenuPourMenu(resume);
  // Un onglet ne s'affiche que si son contenu existe (pas d'onglet vide) — "Cours" reste toujours présent.
  const idsDisponibles = rubriquesDisponibles((resume.glossaire_nb ?? 0) > 0);
  const ongletAffiche = ongletActif === null ? null : rubriqueEffective(idsDisponibles, ongletActif);
  const aObjectifs = !estVide(resume.objectifs_pedagogiques);

  /** Contenu de chaque rubrique — monté UNIQUEMENT quand la rubrique est active. */
  function contenuRubrique(id: OngletId): ReactNode {
    const etat = etatRubrique(id, contenuMenu);
    const f = fournisseur as FournisseurContenu;
    const r = resume as LeconResume;
    switch (id) {
      case "pourquoi":
        if (etat === "verrouille") return <MurDeblocage sujet="Cette rubrique" />;
        if (etat === "vide") return <p className="text-base text-slate-600">{MESSAGE_RUBRIQUE_VIDE}</p>;
        return <RubriqueMarkdown fournisseur={f} cle="pourquoi" identite="pourquoi" onTermeClick={setSlugOuvert} />;

      case "cours":
        return <CoursLecon fournisseur={f} resume={r} aObjectifs={aObjectifs} onTermeClick={setSlugOuvert} />;

      case "demonstrations":
        // Leçon verrouillée : le serveur a vidé le contenu ; on invite à débloquer au lieu d'affirmer qu'il n'y en a pas.
        if (etat === "verrouille") return <MurDeblocage />;
        if (etat === "vide") return <p className="text-base text-slate-600">Pas de démonstration pour cette leçon.</p>;
        return <RubriqueMarkdown fournisseur={f} cle="demonstrations" identite="demonstrations" mode="catalogue" nomPartie="démonstration" onTermeClick={setSlugOuvert} />;

      case "exercices":
        if (etat === "verrouille") return <MurDeblocage />;
        if (etat === "vide") return <p className="text-base text-slate-600">Pas d&apos;exercice pour cette leçon.</p>;
        return <CatalogueExercices fournisseur={f} exercices={r.exercices} onTermeClick={setSlugOuvert} />;

      case "examen":
        if (etat === "verrouille") return <MurDeblocage />;
        if (etat === "vide") return <p className="text-base text-slate-600">Pas de sujet type examen pour cette leçon.</p>;
        return <RubriqueMarkdown fournisseur={f} cle="examen" identite="examen" onTermeClick={setSlugOuvert} />;

      case "simuler":
        if (etat === "verrouille") return <MurDeblocage />;
        if (etat === "vide") return <p className="text-base text-slate-600">{MESSAGE_RUBRIQUE_VIDE}</p>;
        return (
          <>
            {origineSimulation && (
              <button
                type="button"
                onClick={retourDepuisSimulation}
                className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-fh-bleu/30 bg-white px-4 text-sm font-bold text-fh-bleu hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
              >
                ← Retour à la rubrique « {IDENTITES_RUBRIQUES[origineSimulation.onglet].label} »
              </button>
            )}
            <RubriqueMarkdown fournisseur={f} cle="simuler" identite="simuler" onTermeClick={setSlugOuvert} />
          </>
        );

      case "plus_loin":
        if (etat === "verrouille") return <MurDeblocage />;
        if (etat === "vide") return <p className="text-base text-slate-600">{MESSAGE_RUBRIQUE_VIDE}</p>;
        return <RubriqueMarkdown fournisseur={f} cle="plus_loin" identite="plus_loin" onTermeClick={setSlugOuvert} />;

      case "glossaire":
        // Toujours gratuit : jamais de mur. Seul le catalogue compact est chargé ; chaque définition s'ouvre à la demande.
        return <GlossaireLecon fournisseur={f} leconId={r.id} onOuvrirTerme={setSlugOuvert} />;
    }
  }

  /** Présentation de la leçon : affichée tant qu'aucune rubrique n'a été choisie. */
  function presentation(): ReactNode {
    return (
      <section aria-label="Présentation de la leçon" className="flex flex-col gap-4">
        {aObjectifs && (
          <EncadreLecon titre="Objectifs du chapitre" icone={IconTarget} couleur="#2563EB">
            <RenduMarkdown contenu={sansTitreObjectifs(resume!.objectifs_pedagogiques)} onTermeClick={setSlugOuvert} />
          </EncadreLecon>
        )}
        <p className="flex items-center gap-2.5 rounded-2xl border border-dashed border-[#102A66]/25 bg-white px-4 py-3 text-sm text-slate-700">
          <MousePointerClick size={20} strokeWidth={1.9} aria-hidden="true" className="shrink-0 text-[#2563EB]" />
          Choisis une rubrique dans le menu pour commencer.
        </p>
      </section>
    );
  }

  return (
    <>
      <div className="lecon-lecture mx-auto flex w-full max-w-[1500px] flex-col gap-4">
        <EnTeteLecon
          fil={[
            { libelle: "Mes cours", href: "/eleve/cours" },
            { libelle: matiere, href: `/eleve/programmes/${resume.notion.programme.id}` },
            { libelle: resume.notion.theme.titre },
            { libelle: resume.titre },
          ]}
          titre={resume.titre}
          matiere={matiere}
          classe={classe}
          contexte={resume.notion.chapitre.titre}
          horsLigne={source === "locale"}
          verrouille={resume.verrouille}
          actions={<BoutonTelecharger leconId={leconId} verrouille={resume.verrouille} onChange={surChangementTelechargement} />}
        />

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:items-start lg:gap-6">
          <nav aria-label="Navigation de la leçon" className="lg:sticky lg:top-4">
            <MenuRubriquesLecon disponibles={idsDisponibles} actif={ongletAffiche} onChange={(id) => { setOrigineSimulation(null); setOngletActif(id); }} prefixe={PREFIXE_ARIA} verrouillees={rubriquesVerrouillees(contenuMenu)} />
          </nav>

          <div className={`min-w-0 ${["cours", "pourquoi", "plus_loin"].includes(ongletAffiche ?? "") ? "max-w-[1000px]" : ""}`}>
            {ongletAffiche === null && presentation()}
            {/* Un panneau par rubrique (les ids référencés par aria-controls existent toujours) ;
                seul celui de la rubrique active est rempli : les autres ne sont jamais montés. */}
            {idsDisponibles.map((id) => (
              <div
                key={id}
                role="tabpanel"
                id={idPanneau(PREFIXE_ARIA, id)}
                aria-labelledby={idOnglet(PREFIXE_ARIA, id)}
                hidden={id !== ongletAffiche}
                tabIndex={0}
                className="rounded-3xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#102A66]"
              >
                {id === ongletAffiche ? contenuRubrique(id) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      <ModaleTerme
        slug={slugOuvert}
        onClose={() => setSlugOuvert(null)}
        onNaviguer={setSlugOuvert}
        termesLocaux={source === "locale" ? termesLocaux ?? {} : undefined}
        leconsDisponibles={idsTelecharges}
      />
    </>
  );
}
