"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { ApiError } from "@/lib/api";
import { depublierLecon, messageErreurEnregistrementLecon, publierLecon } from "@/lib/leconApi";
import {
  enregistrerMeta,
  enregistrerRubrique,
  getResume,
  getRubrique,
  type ExerciceResume,
  type ResumeLecon,
} from "@/lib/leconAdminApi";
import { enregistrerPromptsNotion, getPromptsNotion, type PromptsNotion } from "@/lib/promptIaApi";
import type { DroitsRubriques } from "@/lib/accesAdminApi";
import StatutBadge from "@/components/admin/StatutBadge";
import Toast from "@/components/admin/Toast";
import { LECON_STATUT_LABELS, LECON_STATUT_STYLES } from "@/components/admin/lecons/leconStatutStyles";
import { nouvelleClef } from "@/components/admin/lecons/clefsLocales";
import ChampPromptPerso from "@/components/admin/lecons/ChampPromptPerso";
import BoutonGenererSectionIA from "@/components/admin/lecons/BoutonGenererSectionIA";
import DroitsAcces from "@/components/admin/lecons/DroitsAcces";
import EditeurVideos, { type VideoDraft } from "@/components/admin/lecons/EditeurVideos";
import EditeurRessources, { type RessourceDraft } from "@/components/admin/lecons/EditeurRessources";
import EditeurRubrique from "@/components/admin/lecons/EditeurRubrique";
import CatalogueExercices from "@/components/admin/lecons/CatalogueExercices";
import TiroirExercice from "@/components/admin/lecons/TiroirExercice";
import { CONFIG_PAR_CHAMP, MENU } from "@/components/admin/lecons/rubriquesAdmin";

/**
 * Éditeur de leçon À LA DEMANDE. À l'ouverture on ne charge qu'un résumé léger (titres, tailles, catalogue des exercices) ;
 * le contenu d'une rubrique n'est chargé — et son éditeur monté — que lorsqu'on la sélectionne. Un seul éditeur de rubrique
 * existe à la fois ; les modifications non enregistrées sont gardées dans des brouillons, donc changer de rubrique ne perd rien.
 * Voir programme/admin_rubriques_views.py (contrôle d'écrasement par etag, historique avant chaque écriture).
 */

interface Brouillon {
  /** Dernier état connu du serveur. */
  base: string;
  etag: string;
  /** État courant de l'éditeur (peut différer de `base`). */
  texte: string;
}

interface MetaDraft {
  titre: string;
  acces: DroitsRubriques;
  videos: VideoDraft[];
  ressources: RessourceDraft[];
}

function metaDepuis(r: ResumeLecon): MetaDraft {
  return {
    titre: r.meta.titre,
    acces: r.meta.acces_rubriques,
    videos: [...r.meta.videos].sort((a, b) => a.ordre - b.ordre).map((v) => ({ clef: nouvelleClef(), id: v.id, titre: v.titre, url: v.url, description: v.description })),
    ressources: [...r.meta.ressources].sort((a, b) => a.ordre - b.ordre).map((x) => ({ clef: nouvelleClef(), id: x.id, titre: x.titre, url: x.url })),
  };
}

const sansClef = <T extends { clef: string }>(l: T[]) => l.map((x) => { const { clef, ...reste } = x; void clef; return reste; });

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-fh-sable sm:p-6">
      <h3 className="m-0 text-base font-bold text-fh-bleu">{titre}</h3>
      {children}
    </section>
  );
}

export default function LeconEditeurPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const leconId = Number(params.id);

  const [resume, setResume] = useState<ResumeLecon | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [promptsPerso, setPromptsPerso] = useState<PromptsNotion | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: "succes" | "erreur" } | null>(null);
  const [actionStatutEnCours, setActionStatutEnCours] = useState(false);

  const [selection, setSelection] = useState("infos");
  const [menuMobile, setMenuMobile] = useState(false);

  // Brouillons de rubriques (hors état React : la frappe n'est pas liée à un rendu de la page).
  const brouillons = useRef(new Map<string, Brouillon>());
  const [salesRub, setSalesRub] = useState<ReadonlySet<string>>(new Set());
  const [versionBrouillons, setVersionBrouillons] = useState(0);
  const [cleEditeur, setCleEditeur] = useState<Record<string, number>>({});
  const [chargementRubrique, setChargementRubrique] = useState<string | null>(null);
  const [erreurRubrique, setErreurRubrique] = useState<string | null>(null);
  const [enregistrementRub, setEnregistrementRub] = useState<string | null>(null);
  const [conflits, setConflits] = useState<Record<string, string>>({});

  const [meta, setMeta] = useState<MetaDraft | null>(null);
  const [metaBase, setMetaBase] = useState<MetaDraft | null>(null);
  const [enregistrementMeta, setEnregistrementMeta] = useState(false);
  const [conflitMeta, setConflitMeta] = useState<string | null>(null);

  const [exerciceOuvert, setExerciceOuvert] = useState<{ id: number | null; numero: number | null } | null>(null);

  const charger = useCallback(async () => {
    const r = await getResume(leconId);
    setResume(r);
    return r;
  }, [leconId]);

  useEffect(() => {
    let actif = true;
    async function init() {
      setChargement(true);
      setErreur(null);
      try {
        const r = await getResume(leconId);
        const prompts = await getPromptsNotion(r.notion.id);
        if (!actif) return;
        setResume(r);
        const m = metaDepuis(r);
        setMeta(m);
        setMetaBase(m);
        setPromptsPerso(prompts);
      } catch (e) {
        if (actif) setErreur(e instanceof ApiError ? e.message : "Impossible de charger cette leçon.");
      } finally {
        if (actif) setChargement(false);
      }
    }
    init();
    return () => {
      actif = false;
    };
  }, [leconId]);

  // Charge la rubrique sélectionnée (une seule requête, une seule fois : ensuite le brouillon fait foi).
  useEffect(() => {
    const cfg = CONFIG_PAR_CHAMP[selection];
    if (!cfg || brouillons.current.has(selection) || !resume) return;
    let actif = true;
    setChargementRubrique(selection);
    setErreurRubrique(null);
    getRubrique(leconId, cfg.champ)
      .then((d) => {
        if (!actif) return;
        brouillons.current.set(selection, { base: d.contenu, etag: d.etag, texte: d.contenu });
        setVersionBrouillons((v) => v + 1);
      })
      .catch((e) => actif && setErreurRubrique(e instanceof ApiError ? e.message : "Impossible de charger cette rubrique."))
      .finally(() => actif && setChargementRubrique(null));
    return () => {
      actif = false;
    };
  }, [selection, leconId, resume]);

  const metaSale = !!meta && !!metaBase && JSON.stringify([meta.titre, meta.acces, sansClef(meta.videos), sansClef(meta.ressources)]) !== JSON.stringify([metaBase.titre, metaBase.acces, sansClef(metaBase.videos), sansClef(metaBase.ressources)]);
  const nbSales = salesRub.size + (metaSale ? 1 : 0) + 0;

  useEffect(() => {
    function handler(event: BeforeUnloadEvent) {
      if (nbSales === 0) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [nbSales]);

  const marquerSale = useCallback((champ: string, sale: boolean) => {
    setSalesRub((courant) => {
      if (courant.has(champ) === sale) return courant;
      const copie = new Set(courant);
      if (sale) copie.add(champ);
      else copie.delete(champ);
      return copie;
    });
  }, []);

  async function enregistrerRub(champ: string, etagForce?: string) {
    const b = brouillons.current.get(champ);
    const cfg = CONFIG_PAR_CHAMP[champ];
    if (!b || !cfg) return;
    setEnregistrementRub(champ);
    const texte = b.texte;
    try {
      const r = await enregistrerRubrique(leconId, cfg.champ, texte, etagForce ?? b.etag);
      brouillons.current.set(champ, { base: texte, etag: r.etag, texte: brouillons.current.get(champ)?.texte ?? texte });
      setConflits(({ [champ]: _, ...reste }) => { void _; return reste; });
      setResume((courant) => (courant ? { ...courant, rubriques: courant.rubriques.map((x) => (x.champ === cfg.champ ? { ...x, caracteres: texte.length, etag: r.etag } : x)) } : courant));
      setVersionBrouillons((v) => v + 1);
      setToast({ message: `« ${cfg.libelle} » enregistrée.`, tone: "succes" });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setConflits((c) => ({ ...c, [champ]: ((e.body as { etag_courant?: string })?.etag_courant) ?? "" }));
      } else {
        setToast({ message: e instanceof ApiError ? e.message : "Enregistrement impossible.", tone: "erreur" });
      }
    } finally {
      setEnregistrementRub(null);
    }
  }

  async function rechargerRub(champ: string) {
    const cfg = CONFIG_PAR_CHAMP[champ];
    try {
      const d = await getRubrique(leconId, cfg.champ);
      brouillons.current.set(champ, { base: d.contenu, etag: d.etag, texte: d.contenu });
      setConflits(({ [champ]: _, ...reste }) => { void _; return reste; });
      marquerSale(champ, false);
      setCleEditeur((c) => ({ ...c, [champ]: (c[champ] ?? 0) + 1 }));
    } catch (e) {
      setToast({ message: e instanceof ApiError ? e.message : "Rechargement impossible.", tone: "erreur" });
    }
  }

  function remplacerTexte(champ: string, texte: string) {
    const b = brouillons.current.get(champ);
    if (!b) return;
    brouillons.current.set(champ, { ...b, texte });
    setCleEditeur((c) => ({ ...c, [champ]: (c[champ] ?? 0) + 1 }));
  }

  async function enregistrerMetaLecon(etagForce?: string) {
    if (!resume || !meta || !metaBase) return;
    const donnees: Parameters<typeof enregistrerMeta>[1] = {};
    if (meta.titre !== metaBase.titre) donnees.titre = meta.titre;
    if (JSON.stringify(meta.acces) !== JSON.stringify(metaBase.acces)) donnees.acces_rubriques = meta.acces;
    if (JSON.stringify(sansClef(meta.videos)) !== JSON.stringify(sansClef(metaBase.videos))) {
      for (const [i, v] of meta.videos.entries()) {
        if (!v.titre.trim() || !v.url.trim()) return setToast({ message: `Vidéo ${i + 1} : le titre et l'URL sont obligatoires.`, tone: "erreur" });
      }
      donnees.videos = meta.videos.map((v, i) => ({ id: v.id, titre: v.titre, url: v.url, description: v.description, ordre: i + 1 })) as never;
    }
    if (JSON.stringify(sansClef(meta.ressources)) !== JSON.stringify(sansClef(metaBase.ressources))) {
      for (const [i, r] of meta.ressources.entries()) {
        if (!r.titre.trim() || !r.url.trim()) return setToast({ message: `Ressource ${i + 1} : le titre et l'URL sont obligatoires.`, tone: "erreur" });
      }
      donnees.ressources = meta.ressources.map((r, i) => ({ id: r.id, titre: r.titre, url: r.url, ordre: i + 1 }));
    }
    setEnregistrementMeta(true);
    try {
      const r = await enregistrerMeta(leconId, donnees, etagForce ?? resume.meta.etag);
      setResume(r);
      const m = metaDepuis(r);
      setMeta(m);
      setMetaBase(m);
      setConflitMeta(null);
      setToast({ message: "Informations enregistrées.", tone: "succes" });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setConflitMeta(((e.body as { etag_courant?: string })?.etag_courant) ?? "");
      else setToast({ message: messageErreurEnregistrementLecon(e), tone: "erreur" });
    } finally {
      setEnregistrementMeta(false);
    }
  }

  async function rechargerMeta() {
    const r = await charger();
    const m = metaDepuis(r);
    setMeta(m);
    setMetaBase(m);
    setConflitMeta(null);
  }

  async function enregistrerPromptPerso(section: keyof PromptsNotion, valeur: string) {
    if (!resume || !promptsPerso) return;
    setPromptsPerso(await enregistrerPromptsNotion(resume.notion.id, { ...promptsPerso, [section]: valeur }));
  }

  async function handlePublier() {
    if (nbSales > 0) return setToast({ message: "Enregistre d'abord tes modifications avant de publier.", tone: "erreur" });
    setActionStatutEnCours(true);
    try {
      const l = await publierLecon(leconId);
      setResume((r) => (r ? { ...r, statut: l.statut } : r));
      setToast({ message: "Leçon publiée.", tone: "succes" });
    } catch (e) {
      setToast({ message: e instanceof ApiError ? e.message : "Action impossible.", tone: "erreur" });
    } finally {
      setActionStatutEnCours(false);
    }
  }

  async function handleDepublier() {
    setActionStatutEnCours(true);
    try {
      const l = await depublierLecon(leconId);
      setResume((r) => (r ? { ...r, statut: l.statut } : r));
      setToast({ message: "Leçon repassée en brouillon.", tone: "succes" });
    } catch (e) {
      setToast({ message: e instanceof ApiError ? e.message : "Action impossible.", tone: "erreur" });
    } finally {
      setActionStatutEnCours(false);
    }
  }

  function handleRetour() {
    if (nbSales > 0 && !window.confirm("Des modifications ne sont pas enregistrées. Quitter quand même ?")) return;
    router.push("/admin/lecons");
  }

  function sale(cle: string) {
    return cle === "infos" || cle === "videos" || cle === "ressources" ? metaSale : salesRub.has(cle);
  }

  if (chargement) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Chargement de la leçon">
        <div className="h-16 animate-pulse rounded-2xl bg-fh-sable/50" />
        <div className="h-64 animate-pulse rounded-2xl bg-fh-sable/50" />
      </div>
    );
  }

  if (erreur || !resume || !meta || !promptsPerso) {
    return (
      <div className="flex flex-col gap-4">
        <button type="button" onClick={() => router.push("/admin/lecons")} className="self-start text-sm font-medium text-fh-bleu hover:underline">
          ← Retour aux leçons
        </button>
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur ?? "Leçon introuvable."}</p>
      </div>
    );
  }

  const entree = MENU.find((m) => m.cle === selection) ?? MENU[0];
  const cfg = CONFIG_PAR_CHAMP[selection];
  const brouillon = brouillons.current.get(selection);
  const taille = (champ: string) => resume.rubriques.find((r) => r.champ === champ)?.caracteres;

  function pied(cle: string, libelleSection: string) {
    const c = CONFIG_PAR_CHAMP[cle];
    void libelleSection;
    return c?.promptCle && c.libellePrompt ? (
      <ChampPromptPerso libelleSection={c.libellePrompt} valeur={promptsPerso![c.promptCle]} onEnregistrer={(v) => enregistrerPromptPerso(c.promptCle!, v)} />
    ) : null;
  }

  return (
    <div className="flex flex-col gap-4 pb-16">
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-3 bg-fh-creme/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-lg font-bold text-fh-bleu">{meta.titre}</h2>
            <p className="m-0 truncate text-sm text-fh-ardoise">
              {resume.notion.programme.libelle} · {resume.notion.theme.titre} · {resume.notion.chapitre.titre} · {resume.notion.titre}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <StatutBadge statut={resume.statut} styles={LECON_STATUT_STYLES} labels={LECON_STATUT_LABELS} />
            {nbSales > 0 && <span className="rounded-full bg-fh-accent px-3 py-1 text-xs font-semibold text-fh-orange-fonce">{nbSales} section{nbSales > 1 ? "s" : ""} modifiée{nbSales > 1 ? "s" : ""}</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {resume.statut === "publie" ? (
            <button type="button" disabled={actionStatutEnCours} onClick={handleDepublier} className="min-h-10 rounded-full border border-fh-bleu/20 px-4 text-sm font-medium text-fh-bleu hover:bg-fh-sable/60 disabled:opacity-60">Dépublier</button>
          ) : (
            <button type="button" disabled={actionStatutEnCours} onClick={handlePublier} className="min-h-10 rounded-full border border-green-600 px-4 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-60">Publier</button>
          )}
          <button type="button" onClick={handleRetour} className="min-h-10 rounded-full border border-fh-bleu/20 px-4 text-sm font-medium text-fh-bleu hover:bg-fh-sable/60">Retour</button>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Menu des rubriques : liste sur grand écran, liste repliable sur mobile */}
        <nav aria-label="Rubriques de la leçon" className="lg:sticky lg:top-28 lg:w-72 lg:shrink-0">
          <button type="button" aria-expanded={menuMobile} onClick={() => setMenuMobile((o) => !o)} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-white px-4 text-left text-sm font-semibold text-fh-bleu ring-1 ring-fh-sable lg:hidden">
            <span className="truncate">{entree.numero ? `${entree.numero}. ` : ""}{entree.libelle}{sale(entree.cle) ? " ●" : ""}</span>
            <span aria-hidden>{menuMobile ? "▲" : "▼"}</span>
          </button>
          <ul className={`m-0 list-none flex-col gap-1 p-0 ${menuMobile ? "mt-2 flex" : "hidden"} lg:mt-0 lg:flex`}>
            {MENU.map((m) => {
              const t = m.type === "rubrique" ? taille(m.cle) : undefined;
              const actif = m.cle === selection;
              return (
                <li key={m.cle}>
                  <button
                    type="button"
                    aria-current={actif ? "page" : undefined}
                    onClick={() => {
                      setSelection(m.cle);
                      setMenuMobile(false);
                    }}
                    className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm transition-colors ${actif ? "bg-fh-bleu font-semibold text-white" : "bg-white text-fh-bleu ring-1 ring-fh-sable hover:bg-fh-sable/60"}`}
                  >
                    <span className="w-6 shrink-0 text-center font-bold tabular-nums">{m.numero}</span>
                    <span className="min-w-0 flex-1 truncate">{m.libelle}</span>
                    {sale(m.cle) && <span aria-label="modifications non enregistrées" className={actif ? "text-white" : "text-fh-orange"}>●</span>}
                    {m.type === "rubrique" && <span className={`shrink-0 text-xs ${actif ? "text-white/80" : t === 0 ? "text-fh-ardoise/40" : "text-fh-ardoise/70"}`}>{t === 0 ? "vide" : t !== undefined ? `${(t / 1000).toFixed(1)} k` : ""}</span>}
                    {m.type === "exercices" && <span className={`shrink-0 text-xs ${actif ? "text-white/80" : "text-fh-ardoise/70"}`}>{resume.exercices.length}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {entree.type === "infos" && (
            <Section titre="Titre et droits d'accès (Gratuit / Premium)">
              <MetaActions sale={metaSale} enCours={enregistrementMeta} conflit={conflitMeta} onEnregistrer={() => enregistrerMetaLecon()} onEcraser={() => enregistrerMetaLecon(conflitMeta ?? undefined)} onRecharger={rechargerMeta} />
              <label className="flex flex-col gap-1 text-sm font-semibold text-fh-bleu">
                Titre de la leçon
                <input type="text" value={meta.titre} onChange={(e) => setMeta({ ...meta, titre: e.target.value })} className="w-full min-w-0 rounded-lg border border-fh-bleu-vif/20 bg-white px-3 py-2 text-base font-normal text-fh-bleu outline-none focus:border-fh-orange" />
              </label>
              <DroitsAcces droits={meta.acces} onChange={(acces) => setMeta({ ...meta, acces })} />
            </Section>
          )}

          {entree.type === "videos" && (
            <Section titre="7. Vidéos">
              <MetaActions sale={metaSale} enCours={enregistrementMeta} conflit={conflitMeta} onEnregistrer={() => enregistrerMetaLecon()} onEcraser={() => enregistrerMetaLecon(conflitMeta ?? undefined)} onRecharger={rechargerMeta} />
              <EditeurVideos videos={meta.videos} onChange={(videos) => setMeta({ ...meta, videos })} />
            </Section>
          )}

          {entree.type === "ressources" && (
            <Section titre="12. Ressources">
              <MetaActions sale={metaSale} enCours={enregistrementMeta} conflit={conflitMeta} onEnregistrer={() => enregistrerMetaLecon()} onEcraser={() => enregistrerMetaLecon(conflitMeta ?? undefined)} onRecharger={rechargerMeta} />
              <EditeurRessources ressources={meta.ressources} onChange={(ressources) => setMeta({ ...meta, ressources })} />
            </Section>
          )}

          {entree.type === "exercices" && (
            <Section titre="8. Exercices">
              <CatalogueExercices
                leconId={leconId}
                notionId={resume.notion.id}
                exercices={resume.exercices}
                onOuvrir={(id, numero) => setExerciceOuvert({ id, numero })}
                onActualiser={() => void charger()}
                onOrdre={(liste: ExerciceResume[]) => setResume((r) => (r ? { ...r, exercices: liste } : r))}
              />
              <ChampPromptPerso
                libelleSection="exercices"
                valeur={promptsPerso.exercices}
                noteSupplementaire="Ce texte pilote uniquement le contenu pédagogique des exercices — la structure JSON de sortie reste imposée automatiquement."
                onEnregistrer={(v) => enregistrerPromptPerso("exercices", v)}
              />
            </Section>
          )}

          {entree.type === "rubrique" && cfg && (
            <Section titre={`${cfg.numero}. ${cfg.libelle}`}>
              {cfg.aide && <p className="m-0 text-sm text-slate-600">{cfg.aide}</p>}
              {erreurRubrique && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreurRubrique}</p>}
              {!brouillon && !erreurRubrique && (
                <div aria-busy="true" aria-label="Chargement de la rubrique" className="flex flex-col gap-3">
                  <div className="h-10 animate-pulse rounded-xl bg-fh-sable/50" />
                  <div className="h-72 animate-pulse rounded-xl bg-fh-sable/50" />
                  {chargementRubrique === selection && <p className="m-0 text-xs text-fh-ardoise/60">Chargement de la rubrique…</p>}
                </div>
              )}
              {brouillon && (
                <>
                  <EditeurRubrique
                    key={`${selection}-${cleEditeur[selection] ?? 0}`}
                    champ={cfg.champ}
                    libelle={cfg.libelle}
                    texte={brouillon.texte}
                    base={brouillon.base}
                    enregistrement={enregistrementRub === selection}
                    conflit={selection in conflits}
                    onTexte={(t) => {
                      const b = brouillons.current.get(selection);
                      if (b) b.texte = t;
                    }}
                    onSale={(s) => marquerSale(selection, s)}
                    onEnregistrer={() => void enregistrerRub(selection)}
                    onEcraser={() => void enregistrerRub(selection, conflits[selection])}
                    onRecharger={() => void rechargerRub(selection)}
                    options={{
                      placeholder: cfg.placeholder,
                      hauteur: cfg.hauteur,
                      ...Object.fromEntries(cfg.insertions.map((k) => [k, true])),
                      actionsSupplementaires: cfg.sectionIA ? (
                        <BoutonGenererSectionIA
                          section={cfg.sectionIA}
                          notionId={resume.notion.id}
                          valeurActuelle={brouillon.texte}
                          promptPersoActif={!!(cfg.promptCle && promptsPerso[cfg.promptCle])}
                          onInsere={(v) => remplacerTexte(selection, v)}
                        />
                      ) : undefined,
                    }}
                  />
                  {pied(selection, cfg.libelle)}
                </>
              )}
            </Section>
          )}
        </div>
      </div>

      {exerciceOuvert && (
        <TiroirExercice
          key={exerciceOuvert.id ?? "nouveau"}
          leconId={leconId}
          exerciceId={exerciceOuvert.id}
          numero={exerciceOuvert.numero}
          onFermer={() => setExerciceOuvert(null)}
          onChange={() => void charger()}
        />
      )}

      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
      <span hidden>{versionBrouillons}</span>
    </div>
  );
}

function MetaActions({ sale, enCours, conflit, onEnregistrer, onEcraser, onRecharger }: { sale: boolean; enCours: boolean; conflit: string | null; onEnregistrer: () => void; onEcraser: () => void; onRecharger: () => void }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={enCours || !sale} onClick={onEnregistrer} className="min-h-10 rounded-full bg-fh-orange px-5 text-sm font-semibold text-white hover:bg-fh-orange-fonce disabled:cursor-not-allowed disabled:opacity-60">
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
        <span role="status" className={`text-sm font-medium ${sale ? "text-fh-orange-fonce" : "text-green-700"}`}>{sale ? "● Modifications non enregistrées" : "✓ Enregistré"}</span>
      </div>
      {conflit !== null && (
        <div role="alert" className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p className="m-0">Ces informations ont été modifiées ailleurs : <strong>rien n&apos;a été enregistré</strong>. Vos modifications sont conservées ici.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onEcraser} className="min-h-9 rounded-full border border-red-300 bg-white px-3 text-xs font-semibold text-red-700">Écraser avec ma version</button>
            <button type="button" onClick={onRecharger} className="min-h-9 rounded-full border border-fh-bleu/30 bg-white px-3 text-xs font-semibold text-fh-bleu">Recharger la version enregistrée</button>
          </div>
        </div>
      )}
    </div>
  );
}
