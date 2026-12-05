"use client";

import { useState, type DragEvent } from "react";
import { Eraser } from "lucide-react";

import { COULEURS_BASES, COULEUR_PHOSPHATE, COULEUR_SUCRE } from "@/lib/adn/sequences";
import {
  BASES_N,
  COMPARAISON_SUCRES,
  CONSTRUCTION_VIDE,
  DEFIS,
  NOM_BASE,
  NOM_SUCRE,
  SUCRES,
  basculerBase,
  basculerPhosphate,
  basculerSucre,
  classer,
  verifierDefi,
  type BaseN,
  type Construction,
  type IdDefi,
  type Sucre,
} from "@/lib/adn/nucleotides";
import { QUESTIONS } from "@/lib/adn/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "./ui";

type Mode = "nucleoside" | "adn" | "arn" | "sucres" | "defis";
const MODES: ReadonlyArray<{ id: Mode; nom: string; consigne: string }> = [
  { id: "nucleoside", nom: "1. Nucléoside", consigne: "Associe un sucre et une base azotée, sans phosphate." },
  { id: "adn", nom: "2. Nucléotide de l'ADN", consigne: "Sélectionne un désoxyribose, une base parmi A, T, G ou C et un groupement phosphate." },
  { id: "arn", nom: "3. Nucléotide de l'ARN", consigne: "Sélectionne un ribose, une base parmi A, U, G ou C et un groupement phosphate." },
  { id: "sucres", nom: "4. Comparer les sucres", consigne: "Compare le ribose et le désoxyribose, en position 2′." },
  { id: "defis", nom: "Défis", consigne: "Relève les quatre défis de construction." },
];

const FOND_RIBOSE = "#FBCFE8";

/** Sucre pentagonal : le désoxyribose est gris (convention du chapitre), le ribose a un fond rose et un contour pointillé. */
function Pentagone({ sucre, x, y, grand = false, met2 = false }: { sucre: Sucre; x: number; y: number; grand?: boolean; met2?: boolean }) {
  const r = grand ? 34 : 26;
  const pts = [0, 1, 2, 3, 4].map((i) => `${x + r * Math.cos((-90 + i * 72) * (Math.PI / 180))},${y + r * Math.sin((-90 + i * 72) * (Math.PI / 180))}`).join(" ");
  const ribose = sucre === "ribose";
  return (
    <g>
      <polygon points={pts} fill={ribose ? FOND_RIBOSE : COULEUR_SUCRE} stroke="#475569" strokeWidth="2.5" strokeDasharray={ribose ? "6 3" : undefined} strokeLinejoin="round" />
      {grand && met2 && (
        <>
          <circle cx={x - r * 0.951} cy={y - r * 0.309} r="9" fill="none" stroke="#F59E0B" strokeWidth="3" />
          <text x={x - r * 0.951 - 14} y={y - r * 0.309 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#102A66">2′</text>
        </>
      )}
    </g>
  );
}

function SceneConstruction({ c }: { c: Construction }) {
  return (
    <svg viewBox="0 0 300 150" role="img" aria-label="Zone de construction : phosphate, sucre et base azotée" className="block h-auto w-full rounded-lg bg-[#F8FAFC]">
      {/* phosphate */}
      {c.phosphate ? (
        <g>
          <circle cx="50" cy="70" r="24" fill={COULEUR_PHOSPHATE} stroke="#A16207" strokeWidth="3" />
          <text x="50" y="77" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0F172A">P</text>
        </g>
      ) : (
        <circle cx="50" cy="70" r="24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5 4" />
      )}
      <text x="50" y="112" textAnchor="middle" fontSize="12" fill="#334155">Phosphate</text>
      {/* sucre */}
      {c.sucre ? <Pentagone sucre={c.sucre} x={150} y={70} grand /> : <circle cx="150" cy="70" r="30" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5 4" />}
      <text x="150" y="118" textAnchor="middle" fontSize="12" fill="#334155">{c.sucre ? NOM_SUCRE[c.sucre] : "Sucre"}</text>
      {/* base */}
      {c.base ? (
        <g>
          <rect x="226" y="42" width="56" height="56" rx="9" fill={COULEURS_BASES[c.base]} stroke="#FFFFFF" strokeWidth="2" />
          <text x="254" y="79" textAnchor="middle" fontSize="28" fontWeight="700" fill="#FFFFFF">{c.base}</text>
        </g>
      ) : (
        <rect x="226" y="42" width="56" height="56" rx="9" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5 4" />
      )}
      <text x="254" y="118" textAnchor="middle" fontSize="12" fill="#334155">{c.base ? `Base : ${NOM_BASE[c.base]}` : "Base azotée"}</text>
      {/* liaisons */}
      {c.phosphate && c.sucre && <line x1="74" y1="70" x2="118" y2="70" stroke="#475569" strokeWidth="4" strokeLinecap="round" />}
      {c.sucre && c.base && <line x1="182" y1="70" x2="226" y2="70" stroke="#475569" strokeWidth="4" strokeLinecap="round" />}
      <text x="150" y="20" textAnchor="middle" fontSize="11" fill="#475569">Zone de construction (schéma simplifié)</text>
    </svg>
  );
}

function ComparaisonSucres() {
  const [met, setMet] = useState(true);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 grid-cols-1 gap-3 @2xl:grid-cols-2">
        {COMPARAISON_SUCRES.map((s) => (
          <div key={s.sucre} className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl border border-[#c9d8f5] bg-white p-3 text-[#102A66]">
            <svg viewBox="0 0 150 110" role="img" aria-label={`${NOM_SUCRE[s.sucre]} : position 2′ avec ${s.position2}`} className="block h-auto w-full max-w-[200px]">
              <Pentagone sucre={s.sucre} x={75} y={52} grand met2={met} />
              <text x="75" y="104" textAnchor="middle" fontSize="12" fontWeight="700" fill="#102A66">{met ? (s.sucre === "ribose" ? "2′ : OH" : "2′ : H") : ""}</text>
            </svg>
            <p className="m-0 text-base font-extrabold">{NOM_SUCRE[s.sucre]}</p>
            <p className="m-0 text-base font-bold">{s.formule}</p>
            <p className="m-0 text-center text-sm">Position 2′ : {s.position2}.</p>
          </div>
        ))}
      </div>
      <Bouton onClick={() => setMet((m) => !m)} pressed={met}>Mettre en évidence la position 2′</Bouton>
      <p className="m-0 rounded-lg bg-[#EFF6FF] px-3 py-2 text-sm text-[#102A66]">
        Le désoxyribose possède un atome d&apos;oxygène de moins que le ribose : un hydrogène remplace le groupement OH en position 2′. Les formules sont données dans le cours ; le schéma est simplifié.
      </p>
    </div>
  );
}

export default function DnaNucleotideBuilder({ onBilan, onRecommencer, onRetour }: PropsActivite) {
  const [mode, setMode] = useState<Mode>("nucleoside");
  const [c, setC] = useState<Construction>(CONSTRUCTION_VIDE);
  const [defi, setDefi] = useState<IdDefi>(1);
  const [faits, setFaits] = useState<IdDefi[]>([]);
  const [tentatives, setTentatives] = useState<Partial<Record<IdDefi, number>>>({});
  const [indices, setIndices] = useState<IdDefi[]>([]);
  const [retourDefi, setRetourDefi] = useState<"ok" | "ko" | null>(null);

  const cl = classer(c);
  const info = MODES.find((m) => m.id === mode)!;
  const d = DEFIS.find((x) => x.id === defi)!;
  const objectifAtteint = (mode === "nucleoside" && cl.categorie === "nucleoside") || (mode === "adn" && cl.categorie === "nucleotide-adn") || (mode === "arn" && cl.categorie === "nucleotide-arn");

  const choisirMode = (m: Mode) => {
    setMode(m);
    setRetourDefi(null);
  };
  const modifier = (f: (x: Construction) => Construction) => {
    setC(f);
    setRetourDefi(null);
  };
  const deposer = (e: DragEvent) => {
    e.preventDefault();
    const [type, valeur] = e.dataTransfer.getData("text/plain").split(":");
    if (type === "sucre" && (SUCRES as readonly string[]).includes(valeur)) modifier((x) => ({ ...x, sucre: valeur as Sucre }));
    if (type === "base" && (BASES_N as readonly string[]).includes(valeur)) modifier((x) => ({ ...x, base: valeur as BaseN }));
    if (type === "phosphate") modifier((x) => ({ ...x, phosphate: true }));
  };
  const glisse = (e: DragEvent, v: string) => e.dataTransfer.setData("text/plain", v);
  const verifierLeDefi = () => {
    const ok = verifierDefi(defi, c);
    setTentatives((t) => ({ ...t, [defi]: (t[defi] ?? 0) + 1 }));
    setRetourDefi(ok ? "ok" : "ko");
    if (ok) setFaits((f) => (f.includes(defi) ? f : [...f, defi]));
  };

  const palette = (
    <div className="flex min-w-0 flex-col gap-3">
      <Groupe legende="Sucres (clique, touche ou glisse)">
        {SUCRES.map((s) => (
          <span key={s} draggable onDragStart={(e) => glisse(e, `sucre:${s}`)} className="inline-flex">
            <Pastille actif={c.sucre === s} onClick={() => modifier((x) => basculerSucre(x, s))} couleur={s === "ribose" ? "#BE185D" : "#475569"}>
              {NOM_SUCRE[s]}
            </Pastille>
          </span>
        ))}
      </Groupe>
      <Groupe legende="Bases azotées">
        {BASES_N.map((b) => (
          <span key={b} draggable onDragStart={(e) => glisse(e, `base:${b}`)} className="inline-flex">
            <Pastille actif={c.base === b} onClick={() => modifier((x) => basculerBase(x, b))} couleur={COULEURS_BASES[b]}>
              {b} · {NOM_BASE[b]}
            </Pastille>
          </span>
        ))}
      </Groupe>
      <Groupe legende="Groupement phosphate">
        <span draggable onDragStart={(e) => glisse(e, "phosphate:")} className="inline-flex">
          <Pastille actif={c.phosphate} onClick={() => modifier(basculerPhosphate)} couleur="#A16207">
            Phosphate (P)
          </Pastille>
        </span>
      </Groupe>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => modifier(() => CONSTRUCTION_VIDE)} disabled={cl.categorie === "vide"}>
          <Eraser size={18} aria-hidden="true" />
          Tout retirer
        </Bouton>
      </div>
      <p className="m-0 text-xs text-[#102A66]/70">Clique à nouveau sur un constituant pour le retirer ; en choisir un autre le remplace.</p>
    </div>
  );

  const scene = (
    <div onDragOver={(e) => e.preventDefault()} onDrop={deposer} className="flex min-w-0 flex-col gap-2">
      <SceneConstruction c={c} />
      <p className="m-0 text-center text-[0.7rem] text-[#102A66]/70">Couleurs : A bleu, T orange, G vert, C violet, U cyan ; désoxyribose gris, ribose rose pointillé, phosphate jaune.</p>
    </div>
  );

  const observation = (
    <>
      <p className="m-0 text-xs font-semibold text-[#102A66]/70">{mode === "defis" ? `Défi ${defi}` : info.nom}</p>
      {cl.titre ? (
        <div>
          <p data-testid="classement" className="m-0 text-base font-extrabold">{cl.titre}</p>
          <p className="m-0">{cl.detail}</p>
        </div>
      ) : (
        <p className="m-0">{cl.detail}</p>
      )}
      {cl.categorie === "nucleotide-adn" && <p className="m-0 text-[0.85rem]">Les nucléotides de l&apos;ADN diffèrent ici par leur base azotée : A, T, G ou C.</p>}
      {mode !== "defis" && objectifAtteint && <p role="status" className="m-0 rounded-lg bg-emerald-100 px-2.5 py-1.5 font-bold text-emerald-900">Objectif atteint.</p>}
    </>
  );

  const corpsDefis = (
    <div className="flex min-w-0 flex-col gap-3.5">
      <Groupe legende="Défis">
        {DEFIS.map((x) => (
          <Pastille key={x.id} actif={defi === x.id} onClick={() => { setDefi(x.id); setRetourDefi(null); }}>
            Défi {x.id}{faits.includes(x.id) ? " ✓" : ""}
          </Pastille>
        ))}
      </Groupe>
      <p className="m-0 rounded-lg bg-[#EFF6FF] px-3 py-2 text-sm font-semibold text-[#102A66]">Défi {d.id} : {d.enonce}</p>
      <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">{scene}</div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <Panneau titre="Commandes">{palette}</Panneau>
          <Panneau titre="Observation" ton="resultat">
            <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">{observation}</div>
          </Panneau>
          <div className="flex flex-wrap gap-2">
            <Bouton variante="plein" onClick={verifierLeDefi} disabled={cl.categorie === "vide"}>Vérifier ma construction</Bouton>
            <Bouton onClick={() => setIndices((i) => (i.includes(defi) ? i : [...i, defi]))}>Indice</Bouton>
          </div>
          {indices.includes(defi) && <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">Indice : {d.indice}</p>}
          {retourDefi === "ok" && <p role="status" className="m-0 rounded-lg bg-emerald-100 px-3 py-2 text-sm font-bold text-emerald-900">{d.succes}</p>}
          {retourDefi === "ko" && <p role="status" className="m-0 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-950">La construction ne correspond pas encore à la consigne. Modifie un constituant (tu peux en retirer ou en remplacer) puis vérifie de nouveau{(tentatives[defi] ?? 0) >= 2 ? ", ou demande un indice" : ""}.</p>}
          <p className="m-0 text-xs text-[#102A66]/70">Défis réussis : {faits.length} / 4</p>
        </div>
      </div>
    </div>
  );

  return (
    <CadreActivite
      titre="Construire un nucléotide"
      objectif="identifier les constituants chimiques des nucléotides et distinguer une base azotée, un nucléoside et un nucléotide."
      introduction={
        <>
          <p>L&apos;ADN est une macromolécule constituée de petites unités chimiques appelées nucléotides.</p>
          <p>Dans cette activité, construis ces unités en associant leurs différents constituants.</p>
        </>
      }
      consigne={info.consigne}
      selecteur={
        <Groupe legende="Mode">
          {MODES.map((m) => (
            <Pastille key={m.id} actif={mode === m.id} onClick={() => choisirMode(m.id)}>{m.nom}</Pastille>
          ))}
        </Groupe>
      }
      corps={mode === "sucres" ? <ComparaisonSucres /> : mode === "defis" ? corpsDefis : undefined}
      scene={scene}
      commandes={palette}
      observation={observation}
      questions={QUESTIONS.nucleotide}
      onBilan={onBilan}
      onRecommencer={onRecommencer}
      onRetour={onRetour}
      limites={
        <>
          <p>Les schémas sont simplifiés : les pentagones représentent les sucres sans détailler tous les atomes.</p>
          <p>Seules les combinaisons habituelles du modèle scolaire sont reconnues (ADN : désoxyribose, phosphate et A, T, G, C ; ARN : ribose, phosphate et A, U, G, C). Une autre combinaison n&apos;est pas qualifiée d&apos;impossible : elle ne correspond simplement pas aux nucléotides habituels attendus.</p>
          <p>Le glisser-déposer fonctionne sur ordinateur ; le clic ou le toucher est toujours disponible.</p>
        </>
      }
    />
  );
}
