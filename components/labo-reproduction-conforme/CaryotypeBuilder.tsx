"use client";

import { useId, useMemo, useState, type DragEvent, type ReactNode } from "react";
import { Check, Eye, RotateCcw, Shuffle } from "lucide-react";

import {
  analyserCaryotype, CARYOTYPES, chromosomesCaryotype, chromosomesFictifs, formeGroupe, formuleDepuisObservations, paireValide, TYPES_FICTIFS,
  type Caryotype, type ChromosomeFictif, type FormeChromosome,
} from "@/lib/rcc/moteur";
import { QUESTIONS_RC } from "@/lib/rcc/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "@/components/labo-adn/ui";

type Niveau = 1 | 2 | 3;

// ─── Dessin d'un chromosome métaphasique fictif : forme, centromère et motif de bandes (jamais la couleur seule) ──────────────
function Forme({ forme, motif = 0, echelle = 1 }: { forme: FormeChromosome; motif?: number; echelle?: number }) {
  const uid = useId().replace(/:/g, "");
  const L = forme.longueur;
  const w = 13;
  const yc = forme.centromere * L;
  const h = L + 8;
  return (
    <svg viewBox={`0 0 ${w + 8} ${h}`} width={(w + 8) * echelle} height={h * echelle} aria-hidden="true" className="block shrink-0">
      <defs>
        <clipPath id={`c${uid}`}>
          <rect x={4} y={4} width={w} height={L} rx={w / 2} />
        </clipPath>
        <pattern id={`p${uid}`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform={motif === 2 ? "rotate(45)" : motif === 1 ? "rotate(0)" : "rotate(90)"}>
          {motif === 1 ? <circle cx={3} cy={3} r={1.6} fill="#0f1f4d" /> : <rect x={0} y={0} width={6} height={2} fill="#0f1f4d" />}
        </pattern>
      </defs>
      <rect x={4} y={4} width={w} height={L} rx={w / 2} fill="#bfdbfe" />
      <g clipPath={`url(#c${uid})`}>
        {motif > 0 || forme.bandes.length === 0
          ? <rect x={4} y={4} width={w} height={L} fill={`url(#p${uid})`} opacity={0.75} />
          : forme.bandes.map((b) => <rect key={b} x={4} y={4 + b * L - 2} width={w} height={4.5} fill="#1e3a8a" opacity={0.85} />)}
      </g>
      <rect x={4} y={4} width={w} height={L} rx={w / 2} fill="none" stroke="#0f1f4d" strokeWidth={1.4} />
      <rect x={2.5} y={4 + yc - 1.6} width={w + 3} height={3.2} fill="#ffffff" />
      <path d={`M${4} ${4 + yc} h${w}`} stroke="#0f1f4d" strokeWidth={0.8} />
    </svg>
  );
}

function formeFictive(t: ChromosomeFictif["type"]): { forme: FormeChromosome; motif: number } {
  const i = TYPES_FICTIFS.findIndex((x) => x.id === t);
  const ty = TYPES_FICTIFS[i];
  return { forme: { longueur: ty.longueur * 8, centromere: ty.centromere, bandes: [] }, motif: i };
}

// ─── Atelier générique : réserve + emplacements, sélection puis placement, glisser-déposer, clavier ───────────────────────────
interface Jeton {
  uid: string;
  nom: string;
  rendu: ReactNode;
}
interface Emplacement {
  id: string;
  nom: string;
  modele?: ReactNode;
  verrouille?: string;
}
interface Carte {
  id: string;
  titre: string;
  emplacements: Emplacement[];
}

type Placement = Readonly<Record<string, string>>;

function Atelier({
  jetons, cartes, placement, onChange, statut,
}: {
  jetons: readonly Jeton[];
  cartes: readonly Carte[];
  placement: Placement;
  onChange: (p: Placement) => void;
  statut: Readonly<Record<string, "ok" | "ko" | undefined>>;
}) {
  const [sel, setSel] = useState<string | null>(null);
  const parUid = useMemo(() => new Map(jetons.map((j) => [j.uid, j])), [jetons]);
  const places = new Set(Object.values(placement));
  const verrouilles = new Set(cartes.flatMap((c) => c.emplacements.map((e) => e.verrouille).filter((x): x is string => !!x)));
  const reserve = jetons.filter((j) => !places.has(j.uid) && !verrouilles.has(j.uid));

  const placer = (slot: string, uid: string) => {
    const p: Record<string, string> = { ...placement };
    for (const k of Object.keys(p)) if (p[k] === uid) delete p[k];
    p[slot] = uid; // l'ancien occupant retourne dans la réserve (il n'est plus référencé)
    onChange(p);
    setSel(null);
  };
  const retirer = (slot: string) => {
    const p: Record<string, string> = { ...placement };
    delete p[slot];
    onChange(p);
  };
  const clicEmplacement = (e: Emplacement) => {
    if (e.verrouille) return;
    if (sel) placer(e.id, sel);
    else if (placement[e.id]) retirer(e.id);
  };
  const debutGlisse = (ev: DragEvent, uid: string) => {
    ev.dataTransfer.setData("text/plain", uid);
    ev.dataTransfer.effectAllowed = "move";
    setSel(uid);
  };
  const deposer = (ev: DragEvent, slot: Emplacement) => {
    ev.preventDefault();
    const uid = ev.dataTransfer.getData("text/plain");
    if (uid && parUid.has(uid) && !slot.verrouille) placer(slot.id, uid);
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        className="min-w-0 rounded-xl border border-dashed border-[#c9d8f5] bg-white p-2"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const uid = e.dataTransfer.getData("text/plain");
          const slot = Object.keys(placement).find((k) => placement[k] === uid);
          if (slot) retirer(slot);
          setSel(null);
        }}
      >
        <p className="m-0 mb-1.5 text-xs font-bold uppercase tracking-wide text-[#102A66]/70">Réserve de chromosomes ({reserve.length}) · touche un chromosome, puis un emplacement</p>
        {reserve.length === 0 ? (
          <p className="m-0 text-sm text-[#102A66]/80">Tous les chromosomes sont placés.</p>
        ) : (
          <ul style={{ listStyle: "none" }} className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {reserve.map((j) => (
              <li key={j.uid} style={{ listStyle: "none" }}>
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => debutGlisse(e, j.uid)}
                  onClick={() => setSel(sel === j.uid ? null : j.uid)}
                  aria-pressed={sel === j.uid}
                  aria-label={j.nom}
                  className={`flex min-h-11 min-w-11 items-center justify-center rounded-lg border-2 bg-[#f8fbff] p-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${sel === j.uid ? "border-[#2563EB] bg-[#DBEAFE]" : "border-[#c9d8f5]"}`}
                >
                  {j.rendu}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-2 gap-2 p-0 min-[520px]:grid-cols-3 lg:grid-cols-4">
        {cartes.map((c) => (
          <li key={c.id} style={{ listStyle: "none" }} className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-1.5">
            <p className="m-0 mb-1 text-center text-xs font-extrabold text-[#102A66]">{c.titre}</p>
            <div className="flex justify-center gap-1.5">
              {c.emplacements.map((e) => {
                const uid = e.verrouille ?? placement[e.id];
                const j = uid ? parUid.get(uid) : undefined;
                const st = statut[e.id];
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => clicEmplacement(e)}
                    onDragOver={(ev) => ev.preventDefault()}
                    onDrop={(ev) => deposer(ev, e)}
                    draggable={!!j && !e.verrouille}
                    onDragStart={(ev) => j && !e.verrouille && debutGlisse(ev, j.uid)}
                    disabled={!!e.verrouille}
                    aria-label={`${e.nom} : ${j ? `occupé par ${j.nom}${e.verrouille ? " (déjà placé)" : ""}` : "vide"}${st === "ok" ? ", juste" : st === "ko" ? ", à revoir" : ""}`}
                    className={`relative flex min-h-[64px] min-w-11 flex-1 items-center justify-center rounded-lg border-2 p-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      st === "ok" ? "border-emerald-600 bg-emerald-50" : st === "ko" ? "border-red-600 bg-red-50" : j ? "border-[#2563EB] bg-[#EFF6FF]" : "border-dashed border-[#c9d8f5] bg-[#f8fbff]"
                    } ${e.verrouille ? "opacity-70" : ""}`}
                  >
                    {j ? j.rendu : (e.modele ?? <span className="text-xs text-[#102A66]/50">vide</span>)}
                    {st && <span className={`absolute right-0.5 top-0 text-xs font-extrabold ${st === "ok" ? "text-emerald-700" : "text-red-700"}`}>{st === "ok" ? "✓" : "✗"}</span>}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Niveau 1 : six chromosomes fictifs ─────────────────────────────────────────────────────────────────────────────────────────
function melange<T>(liste: readonly T[], graine: number): T[] {
  const a = [...liste];
  let s = graine * 9301 + 49297;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Niveau1() {
  const [graine, setGraine] = useState(3);
  const [placement, setPlacement] = useState<Placement>({});
  const [verifie, setVerifie] = useState(false);
  const base = useMemo(() => melange(chromosomesFictifs(), graine), [graine]);
  const jetons: Jeton[] = base.map((c, i) => {
    const f = formeFictive(c.type);
    return { uid: c.uid, nom: `Chromosome n° ${i + 1}`, rendu: <Forme forme={f.forme} motif={f.motif} /> };
  });
  const cartes: Carte[] = [1, 2, 3].map((n) => ({ id: `p${n}`, titre: `Paire ${n}`, emplacements: [1, 2].map((k) => ({ id: `p${n}-${k}`, nom: `Paire ${n}, emplacement ${k}` })) }));
  const byUid = new Map(base.map((c) => [c.uid, c]));
  const paireOk = (n: number): boolean | null => {
    const a = placement[`p${n}-1`];
    const b = placement[`p${n}-2`];
    if (!a || !b) return null;
    return paireValide(byUid.get(a)!, byUid.get(b)!);
  };
  const toutPlace = Object.keys(placement).length === 6;
  const types = [1, 2, 3].map((n) => (placement[`p${n}-1`] ? byUid.get(placement[`p${n}-1`])!.type : null));
  const distincts = new Set(types).size === 3;
  const reussi = toutPlace && [1, 2, 3].every((n) => paireOk(n) === true) && distincts;
  const statut: Record<string, "ok" | "ko" | undefined> = {};
  if (verifie) {
    for (const n of [1, 2, 3]) {
      const r = paireOk(n);
      for (const k of [1, 2]) statut[`p${n}-${k}`] = r === null ? undefined : r && distincts ? "ok" : r ? "ko" : "ko";
    }
  }
  const correction = () => {
    const p: Record<string, string> = {};
    TYPES_FICTIFS.forEach((t, i) => {
      const ids = base.filter((c) => c.type === t.id).map((c) => c.uid);
      p[`p${i + 1}-1`] = ids[0];
      p[`p${i + 1}-2`] = ids[1];
    });
    setPlacement(p);
    setVerifie(true);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Atelier jetons={jetons} cartes={cartes} placement={placement} onChange={(p) => { setPlacement(p); setVerifie(false); }} statut={statut} />
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setVerifie(true)} disabled={Object.keys(placement).length === 0}>
          <Check size={18} aria-hidden="true" />
          Vérifier
        </Bouton>
        <Bouton onClick={() => { setGraine((g) => g + 1); setPlacement({}); setVerifie(false); }}>
          <Shuffle size={18} aria-hidden="true" />
          Mélanger
        </Bouton>
        <Bouton onClick={() => { setPlacement({}); setVerifie(false); }}>
          <RotateCcw size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
        <Bouton onClick={correction}>
          <Eye size={18} aria-hidden="true" />
          Voir la correction
        </Bouton>
      </div>
      <Panneau titre="Résultat" ton="resultat">
        <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
          <p className="m-0">Forme des paires de chromosomes homologues : même longueur, même position du centromère, même motif de bandes.</p>
          {verifie && !reussi && <p className="m-0 font-bold text-red-800">Certaines paires sont à revoir. Compare la longueur, le centromère et le motif.</p>}
          {verifie && reussi && <p className="m-0 font-bold text-emerald-800">Bravo : trois paires d&apos;homologues, soit 2n = 6 chromosomes et n = 3 chromosomes par jeu.</p>}
        </div>
      </Panneau>
    </div>
  );
}

// ─── Niveau 2 : caryotype humain (groupes 1 à 22 + sexuels) ─────────────────────────────────────────────────────────────────
const GROUPES_PARTIELS = ["1", "2", "3", "4", "5", "6", "21"];

function Niveau2() {
  const [config, setConfig] = useState<"46,XX" | "46,XY">("46,XY");
  const [partiel, setPartiel] = useState(true);
  const [placement, setPlacement] = useState<Placement>({});
  const [verifie, setVerifie] = useState(false);
  const [graine, setGraine] = useState(1);
  const tous = useMemo(() => chromosomesCaryotype(config), [config]);
  const actifs = (g: string) => !partiel || GROUPES_PARTIELS.includes(g) || g === "X" || g === "Y";
  const jetonsActifs = useMemo(() => melange(tous.filter((c) => !partiel || GROUPES_PARTIELS.includes(c.groupe) || c.groupe === "X" || c.groupe === "Y"), graine), [tous, partiel, graine]);
  const rangee = (c: { uid: string; groupe: string }): Jeton => ({
    uid: c.uid,
    nom: `Chromosome n° ${jetonsActifs.findIndex((x) => x.uid === c.uid) + 1}`,
    rendu: <Forme forme={formeGroupe(c.groupe)} echelle={0.7} />,
  });
  const jetons = jetonsActifs.map(rangee);
  const groupes = [...Array.from({ length: 22 }, (_, i) => String(i + 1)), "sexuels"];
  const cartes: Carte[] = groupes.map((g) => {
    const cible = g === "sexuels" ? ["X", config === "46,XX" ? "X" : "Y"] : [g, g];
    const modele = g === "sexuels" ? undefined : <Forme forme={formeGroupe(g)} echelle={0.7} />;
    return {
      id: `g${g}`,
      titre: g === "sexuels" ? "Chromosomes sexuels" : `Groupe ${g}`,
      emplacements: cible.map((_, k) => ({
        id: `g${g}-${k}`,
        nom: `${g === "sexuels" ? "Chromosomes sexuels" : `Groupe ${g}`}, emplacement ${k + 1}`,
        modele: g === "sexuels" ? undefined : <span className="opacity-35">{modele}</span>,
      })),
    };
  });
  const parUid = new Map(tous.map((c) => [c.uid, c]));
  const groupeDeCarte = (id: string) => id.slice(1);
  const statut: Record<string, "ok" | "ko" | undefined> = {};
  let juste = 0;
  let total = 0;
  if (verifie) {
    for (const c of cartes) {
      const g = groupeDeCarte(c.id);
      for (const e of c.emplacements) {
        if (e.verrouille) continue;
        const uid = placement[e.id];
        if (!uid) continue;
        const ch = parUid.get(uid)!;
        const bon = g === "sexuels" ? ch.groupe === "X" || ch.groupe === "Y" : ch.groupe === g;
        statut[e.id] = bon ? "ok" : "ko";
      }
    }
    // composition de la zone sexuelle : XX ou XY attendu
    const sx = ["gsexuels-0", "gsexuels-1"].map((k) => placement[k]).filter(Boolean).map((u) => parUid.get(u)!.groupe).sort().join("");
    const attendu = config === "46,XX" ? "XX" : "XY";
    if (sx.length === 2 && sx !== attendu) {
      statut["gsexuels-0"] = "ko";
      statut["gsexuels-1"] = "ko";
    }
  }
  for (const v of Object.values(statut)) {
    total += 1;
    if (v === "ok") juste += 1;
  }
  const aPlacer = jetonsActifs.length;
  const place = Object.keys(placement).length;
  const correction = () => {
    const p: Record<string, string> = {};
    const reste = [...jetonsActifs];
    for (const c of cartes) {
      const g = groupeDeCarte(c.id);
      c.emplacements.forEach((e) => {
        if (e.verrouille) return;
        const i = reste.findIndex((x) => (g === "sexuels" ? (x.groupe === "X" || x.groupe === "Y") : x.groupe === g));
        if (i >= 0) p[e.id] = reste.splice(i, 1)[0].uid;
      });
    }
    // zone sexuelle : X avant Y
    setPlacement(p);
    setVerifie(true);
  };
  const cartesAffichees = cartes.filter((c) => c.titre === "Chromosomes sexuels" || actifs(groupeDeCarte(c.id)) || !partiel);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <Groupe legende="Configuration">
          <Pastille actif={config === "46,XX"} onClick={() => { setConfig("46,XX"); setPlacement({}); setVerifie(false); }}>46,XX</Pastille>
          <Pastille actif={config === "46,XY"} onClick={() => { setConfig("46,XY"); setPlacement({}); setVerifie(false); }}>46,XY</Pastille>
        </Groupe>
        <Groupe legende="Activité">
          <Pastille actif={partiel} onClick={() => { setPartiel(true); setPlacement({}); setVerifie(false); }}>Partielle (groupes 1 à 6, 21, sexuels)</Pastille>
          <Pastille actif={!partiel} onClick={() => { setPartiel(false); setPlacement({}); setVerifie(false); }}>Complète (46 chromosomes)</Pastille>
        </Groupe>
      </div>
      {partiel && <p className="m-0 text-xs font-semibold text-[#102A66]">Activité partielle : les autres groupes (7 à 20 et 22) sont considérés comme déjà classés.</p>}
      <p className="m-0 text-xs text-[#102A66]/80">Un modèle pâle montre la forme attendue de chaque groupe. Chromosomes sexuels : X est de taille moyenne, Y est petit avec un centromère proche d&apos;une extrémité.</p>
      <div className="flex items-center gap-3 rounded-lg bg-[#EFF6FF] px-3 py-2 text-xs font-semibold text-[#102A66]">
        <span className="flex items-center gap-1"><Forme forme={formeGroupe("X")} echelle={0.5} /> X</span>
        <span className="flex items-center gap-1"><Forme forme={formeGroupe("Y")} echelle={0.5} /> Y</span>
      </div>
      <Atelier jetons={jetons} cartes={cartesAffichees} placement={placement} onChange={(p) => { setPlacement(p); setVerifie(false); }} statut={statut} />
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setVerifie(true)} disabled={place === 0}>
          <Check size={18} aria-hidden="true" />
          Vérifier
        </Bouton>
        <Bouton onClick={() => { setGraine((g) => g + 1); setPlacement({}); setVerifie(false); }}>
          <Shuffle size={18} aria-hidden="true" />
          Mélanger
        </Bouton>
        <Bouton onClick={() => { setPlacement({}); setVerifie(false); }}>
          <RotateCcw size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
        <Bouton onClick={correction}>
          <Eye size={18} aria-hidden="true" />
          Voir la correction
        </Bouton>
      </div>
      <Panneau titre="Résultat" ton="resultat">
        <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
          <p className="m-0">Placés : {place} sur {aPlacer}.</p>
          {verifie && total > 0 && <p className={`m-0 font-bold ${juste === total && place === aPlacer ? "text-emerald-800" : "text-red-800"}`}>{juste} placement(s) juste(s) sur {total}{place === aPlacer && juste === total ? ` : caryotype ${config} correctement classé.` : "."}</p>}
        </div>
      </Panneau>
    </div>
  );
}

// ─── Niveau 3 : analyse d'une modification numérique ───────────────────────────────────────────────────────────────────────────
function tirage(): Caryotype {
  return CARYOTYPES[Math.floor(Math.random() * CARYOTYPES.length)];
}

function Niveau3() {
  const [cible, setCible] = useState<Caryotype>(() => tirage());
  const [rep, setRep] = useState<{ total: string; sexuels: string; nb21: string; formule: string; trisomie: string }>({ total: "", sexuels: "", nb21: "", formule: "", trisomie: "" });
  const [verifie, setVerifie] = useState(false);
  const [correction, setCorrection] = useState(false);
  const a = analyserCaryotype(cible);
  const chromos = useMemo(() => chromosomesCaryotype(cible), [cible]);
  const groupes = [...Array.from({ length: 22 }, (_, i) => String(i + 1)), "X", "Y"];
  const bon = {
    total: Number(rep.total) === a.total,
    sexuels: rep.sexuels === a.sexuels,
    nb21: Number(rep.nb21) === a.nb21,
    formule: rep.formule.replace(/\s/g, "").toUpperCase() === a.formule,
    trisomie: rep.trisomie === (a.trisomie21 ? "oui" : "non"),
  };
  const nouveau = () => {
    let c = tirage();
    if (c === cible) c = CARYOTYPES[(CARYOTYPES.indexOf(c) + 1) % 4];
    setCible(c);
    setRep({ total: "", sexuels: "", nb21: "", formule: "", trisomie: "" });
    setVerifie(false);
    setCorrection(false);
  };
  const ligne = (cle: keyof typeof bon, texte: string, saisie: ReactNode) => (
    <div className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
      <span>{texte}</span>
      {saisie}
      {verifie && <span className={`text-xs font-bold ${bon[cle] ? "text-emerald-800" : "text-red-800"}`}>{bon[cle] ? "✓ Correct" : "✗ À revoir"}</span>}
    </div>
  );
  const champ = (cle: "total" | "nb21" | "formule", type: "number" | "text") => (
    <input type={type} inputMode={type === "number" ? "numeric" : "text"} value={rep[cle]} onChange={(e) => { setRep((r) => ({ ...r, [cle]: e.target.value })); setVerifie(false); }} aria-label={cle} placeholder={cle === "formule" ? "ex. 46,XX" : ""} className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]" />
  );
  const choix = (cle: "sexuels" | "trisomie", options: readonly [string, string][]) => (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, l]) => (
        <Pastille key={v} actif={rep[cle] === v} onClick={() => { setRep((r) => ({ ...r, [cle]: v })); setVerifie(false); }}>{l}</Pastille>
      ))}
    </div>
  );
  const toutBon = Object.values(bon).every(Boolean);
  const pret = Object.values(rep).every((x) => x !== "");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm text-[#102A66]">Voici un caryotype classé. Sa formule n&apos;est pas affichée : compte les chromosomes, repère les chromosomes sexuels et le groupe 21.</p>
      <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-4 gap-1.5 rounded-xl border border-[#dbe7ff] bg-white p-2 min-[520px]:grid-cols-6 lg:grid-cols-8 p-0" aria-label="Caryotype à analyser">
        {groupes.map((g) => {
          const n = chromos.filter((c) => c.groupe === g).length;
          if (n === 0) return null;
          return (
            <li key={g} style={{ listStyle: "none" }} className="flex min-w-0 flex-col items-center gap-0.5 rounded-lg bg-[#f8fbff] p-1">
              <div className="flex min-h-[70px] items-end justify-center gap-0.5">
                {Array.from({ length: n }, (_, i) => (
                  <Forme key={i} forme={formeGroupe(g)} echelle={0.55} />
                ))}
              </div>
              <span className="text-[10px] font-bold text-[#102A66]">{g}</span>
            </li>
          );
        })}
      </ul>
      <div className="grid min-w-0 gap-3 min-[560px]:grid-cols-2">
        {ligne("total", "Nombre total de chromosomes", champ("total", "number"))}
        {ligne("sexuels", "Chromosomes sexuels", choix("sexuels", [["XX", "XX"], ["XY", "XY"]]))}
        {ligne("nb21", "Nombre de chromosomes du groupe 21", champ("nb21", "number"))}
        {ligne("formule", "Formule chromosomique", champ("formule", "text"))}
        {ligne("trisomie", "Trisomie 21 libre ?", choix("trisomie", [["oui", "Oui"], ["non", "Non"]]))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setVerifie(true)} disabled={!pret}>
          <Check size={18} aria-hidden="true" />
          Vérifier
        </Bouton>
        <Bouton onClick={() => setCorrection(true)}>
          <Eye size={18} aria-hidden="true" />
          Voir la correction
        </Bouton>
        <Bouton onClick={nouveau}>
          <Shuffle size={18} aria-hidden="true" />
          Nouveau caryotype
        </Bouton>
      </div>
      <Panneau titre="Résultat" ton="resultat">
        <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
          {verifie && <p className={`m-0 font-bold ${toutBon ? "text-emerald-800" : "text-red-800"}`}>{toutBon ? "Toutes les réponses sont justes." : "Au moins une réponse est à revoir."}</p>}
          {correction ? (
            <p className="m-0" data-testid="correction-caryotype">
              Correction : {a.total} chromosomes, chromosomes sexuels {a.sexuels}, {a.nb21} chromosomes 21, formule {formuleDepuisObservations(a.total, a.sexuels, a.nb21)}{a.trisomie21 ? " : trisomie 21 libre (trois chromosomes 21 distincts)." : " : caryotype typique, sans trisomie 21."}
            </p>
          ) : (
            !verifie && <p className="m-0">La correction n&apos;est affichée que si tu la demandes.</p>
          )}
        </div>
      </Panneau>
    </div>
  );
}

/** Atelier de caryotype : trois niveaux, modèles cytogénétiques simplifiés. */
export default function CaryotypeBuilder(props: PropsActivite) {
  const [niveau, setNiveau] = useState<Niveau>(1);
  return (
    <CadreActivite
      titre="Atelier de caryotype"
      objectif="apprendre à identifier, classer et dénombrer les chromosomes."
      introduction={<p>Un caryotype classe les chromosomes d&apos;une cellule en métaphase d&apos;après leur taille, la position du centromère et leur motif de bandes. Ces activités sont des modèles cytogénétiques simplifiés.</p>}
      consigne="choisis un niveau. Touche un chromosome puis un emplacement (ou glisse-le) ; clique sur « Vérifier » pour contrôler."
      selecteur={
        <Groupe legende="Niveau">
          <Pastille actif={niveau === 1} onClick={() => setNiveau(1)}>1. Paires fictives</Pastille>
          <Pastille actif={niveau === 2} onClick={() => setNiveau(2)}>2. Caryotype humain</Pastille>
          <Pastille actif={niveau === 3} onClick={() => setNiveau(3)}>3. Analyser un caryotype</Pastille>
        </Groupe>
      }
      corps={niveau === 1 ? <Niveau1 key="n1" /> : niveau === 2 ? <Niveau2 key="n2" /> : <Niveau3 key="n3" />}
      questions={QUESTIONS_RC.caryotype}
      onBilan={props.onBilan}
      onRecommencer={props.onRecommencer}
      onRetour={props.onRetour}
      limites={
        <>
          <p>Les formes, longueurs et motifs de bandes sont fictifs : ils ne reproduisent pas les vraies bandes cytogénétiques humaines.</p>
          <p>Une trisomie 21 libre est un exemple de modification numérique ; d&apos;autres formes de trisomie 21 existent.</p>
          <p>L&apos;enveloppe de couleur n&apos;est jamais le seul indice : longueur, centromère et motif permettent aussi de distinguer les chromosomes.</p>
        </>
      }
    />
  );
}
