"use client";

/** Expérience 4 — Le matériel de dosage : instruments, montage, lecture du ménisque, sécurité. */
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, Grille, Selecteur } from "../commun";
import { melanger, Retour } from "./aide01-06";

type Piece = "burette" | "robinet" | "support" | "pipette" | "propipette" | "becher" | "erlen" | "agitateur" | "barreau" | "phmetre" | "electrode";
const PIECES: Record<Piece, { nom: string; role: string; x: number; y: number }> = {
  burette: { nom: "Burette graduée", role: "Elle délivre la solution titrante et mesure le volume versé V (l'abscisse de la courbe).", x: 178, y: 60 },
  robinet: { nom: "Robinet", role: "Il règle l'écoulement, jusqu'au goutte à goutte.", x: 204, y: 152 },
  support: { nom: "Support et pince", role: "Il maintient la burette bien verticale et stable.", x: 110, y: 60 },
  pipette: { nom: "Pipette jaugée", role: "Elle prélève avec précision un volume fixé de la solution à titrer.", x: 320, y: 60 },
  propipette: { nom: "Propipette", role: "Elle aspire le liquide dans la pipette, sans jamais utiliser la bouche.", x: 320, y: 20 },
  becher: { nom: "Bécher", role: "Il reçoit la solution à titrer et l'électrode du pH-mètre.", x: 145, y: 225 },
  erlen: { nom: "Erlenmeyer", role: "Sa forme limite les projections : on s'en sert pour un dosage avec indicateur coloré.", x: 300, y: 250 },
  agitateur: { nom: "Agitateur magnétique", role: "Il fait tourner le barreau pour homogénéiser le mélange.", x: 215, y: 292 },
  barreau: { nom: "Barreau aimanté", role: "Placé dans le bécher, il mélange la solution après chaque ajout.", x: 192, y: 260 },
  phmetre: { nom: "pH-mètre", role: "Il affiche le pH de la solution (l'ordonnée de la courbe), après étalonnage avec des solutions de pH connu.", x: 38, y: 170 },
  electrode: { nom: "Électrode", role: "Plongée dans la solution, elle est la sonde du pH-mètre ; le barreau ne doit pas la heurter.", x: 166, y: 210 },
};
const IDS = Object.keys(PIECES) as Piece[];

type Dos = "fort" | "ethan" | "nh3";
const DOSAGES: Record<Dos, { nom: string; titrant: Sol; titre: Sol }> = {
  fort: { nom: "Doser de l'acide chlorhydrique avec de la soude", titrant: "naoh", titre: "hcl" },
  ethan: { nom: "Doser de l'acide éthanoïque avec de la soude", titrant: "naoh", titre: "ethan" },
  nh3: { nom: "Doser de l'ammoniac avec de l'acide chlorhydrique", titrant: "hcl", titre: "nh3" },
};
type Sol = "naoh" | "hcl" | "ethan" | "nh3" | "eau";
const SOLS: { id: Sol | ""; libelle: string }[] = [
  { id: "", libelle: "— à choisir —" },
  { id: "naoh", libelle: "soude (NaOH) de concentration connue" },
  { id: "hcl", libelle: "acide chlorhydrique" },
  { id: "ethan", libelle: "solution d'acide éthanoïque" },
  { id: "nh3", libelle: "solution d'ammoniac" },
  { id: "eau", libelle: "eau distillée" },
];
const OUTILS = [
  { id: "", libelle: "— à choisir —" },
  { id: "eprouvette", libelle: "éprouvette graduée" },
  { id: "pipette", libelle: "pipette jaugée avec propipette" },
  { id: "becher", libelle: "bécher gradué" },
];

interface E { sel: Piece | ""; dosage: Dos; burette: Sol | ""; recipient: Sol | ""; outil: string; oeil: "haut" | "niveau" | "bas"; controle: boolean }

const montageJuste = (e: E) => e.burette === DOSAGES[e.dosage].titrant && e.recipient === DOSAGES[e.dosage].titre && e.outil === "pipette";
const remplie = (dosage: Dos): Partial<E> => ({ dosage, burette: DOSAGES[dosage].titrant, recipient: DOSAGES[dosage].titre, outil: "pipette", controle: true });

function Montage({ sel, choisir: prendre, interactif }: { sel: Piece | ""; choisir: (p: Piece) => void; interactif: boolean }) {
  const T = "#102A66";
  const dessins: Record<Piece, React.ReactNode> = {
    support: <><rect x="70" y="282" width="70" height="8" fill="#94A3B8" /><line x1="105" y1="15" x2="105" y2="282" stroke="#64748B" strokeWidth="5" /><line x1="105" y1="70" x2="188" y2="70" stroke="#64748B" strokeWidth="4" /></>,
    burette: <><rect x="189" y="18" width="12" height="130" fill="#DBEAFE" stroke={T} />{[30, 50, 70, 90, 110, 130].map((y) => <line key={y} x1="189" x2="196" y1={y} y2={y} stroke={T} />)}</>,
    robinet: <><path d="M192 148 L193 172 H197 L198 148" fill="#CBD5E1" stroke={T} /><rect x="184" y="153" width="22" height="6" fill={T} /></>,
    becher: <path d="M150 190 V270 Q150 278 158 278 H232 Q240 278 240 270 V190" fill="#EFF6FF" stroke={T} strokeWidth="2" />,
    electrode: <><line x1="165" y1="175" x2="172" y2="250" stroke="#0F766E" strokeWidth="6" /><circle cx="172" cy="251" r="4" fill="#0F766E" /></>,
    barreau: <rect x="183" y="268" width="30" height="7" rx="3" fill="#B45309" />,
    agitateur: <><rect x="140" y="280" width="110" height="20" rx="4" fill="#CBD5E1" stroke={T} /><circle cx="235" cy="290" r="5" fill="#fff" stroke={T} /></>,
    phmetre: <><rect x="8" y="180" width="62" height="45" rx="4" fill="#E2E8F0" stroke={T} /><rect x="16" y="187" width="46" height="16" fill="#fff" stroke={T} /><path d="M70 192 Q120 150 165 175" fill="none" stroke="#0F766E" strokeWidth="2" /></>,
    pipette: <path d="M316 40 V100 Q308 110 308 125 Q308 140 316 150 V210 H320 V150 Q328 140 328 125 Q328 110 320 100 V40 Z" fill="#DBEAFE" stroke={T} />,
    propipette: <><ellipse cx="318" cy="22" rx="12" ry="17" fill="#FCA5A5" stroke={T} /></>,
    erlen: <path d="M292 228 V242 L270 292 H336 L314 242 V228 Z" fill="#EFF6FF" stroke={T} strokeWidth="2" />,
  };
  const ordre: Piece[] = ["support", "phmetre", "becher", "agitateur", "barreau", "electrode", "burette", "robinet", "pipette", "propipette", "erlen"];
  return (
    <figure className="!m-0 min-w-0">
      <svg viewBox="0 0 345 305" role="group" aria-label="Schéma du poste de dosage ; les pièces sont numérotées comme les boutons de la liste" className="h-auto w-full max-w-[480px] rounded-lg border border-[#dbe7ff] bg-white">
        {ordre.map((p) => (
          <g key={p} onClick={interactif ? () => prendre(p) : undefined} className={interactif ? "cursor-pointer" : ""} opacity={sel && sel !== p ? 0.5 : 1}>{dessins[p]}</g>
        ))}
        {IDS.map((p, k) => (
          <g key={p} onClick={interactif ? () => prendre(p) : undefined} className={interactif ? "cursor-pointer" : ""}>
            <circle cx={PIECES[p].x} cy={PIECES[p].y} r="9" fill={sel === p ? T : "#fff"} stroke={T} strokeWidth="1.5" />
            <text x={PIECES[p].x} y={PIECES[p].y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={sel === p ? "#fff" : T}>{k + 1}</text>
          </g>
        ))}
      </svg>
      <figcaption className="text-xs text-fh-ardoise/70">Schéma, pas à l&apos;échelle.</figcaption>
    </figure>
  );
}

/** Vue de côté : la graduation est devant le ménisque ; la ligne de visée coupe la graduation plus haut ou plus bas. */
function Parallaxe({ oeil }: { oeil: E["oeil"] }) {
  const y = { haut: 25, niveau: 70, bas: 115 }[oeil];
  const yLu = y + ((70 - y) * (90 - 20)) / (130 - 20);
  return (
    <svg viewBox="0 0 200 140" role="img" aria-label={`Vue de côté : œil placé ${oeil === "niveau" ? "au niveau du ménisque" : oeil === "haut" ? "au-dessus du ménisque" : "en dessous du ménisque"}`} className="h-auto w-full max-w-[280px] rounded-lg border border-[#dbe7ff] bg-white">
      <line x1="90" y1="8" x2="90" y2="132" stroke="#102A66" strokeWidth="3" />
      <text x="88" y="138" textAnchor="end" fontSize="9" fill="#102A66">graduation</text>
      <line x1="130" y1="8" x2="130" y2="132" stroke="#93C5FD" />
      <path d="M112 66 Q130 76 148 66" fill="none" stroke="#1D4ED8" strokeWidth="2" />
      <text x="152" y="72" fontSize="9" fill="#1D4ED8">ménisque</text>
      <line x1="20" y1={y} x2="130" y2="70" stroke="#B45309" strokeDasharray="4 3" />
      <circle cx="90" cy={yLu} r="4" fill="#B45309" />
      <ellipse cx="18" cy={y} rx="11" ry="7" fill="#fff" stroke="#102A66" /><circle cx="21" cy={y} r="3" fill="#102A66" />
    </svg>
  );
}

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const expliquer = mode !== "defis";
  const maj = (p: Partial<E>) => set({ ...p, controle: false });
  return (
    <Grille>
      <Carte titre="Le poste de dosage">
        <Montage sel={e.sel} choisir={(sel) => set({ sel })} interactif={interactif} />
        <div role="group" aria-label="Instruments" className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {IDS.map((p, k) => <Btn key={p} pressed={e.sel === p} plein={e.sel === p} onClick={() => set({ sel: p })} disabled={!interactif}>{k + 1}. {PIECES[p].nom}</Btn>)}
        </div>
        {expliquer && <p aria-live="polite" className="m-0 rounded-lg bg-sky-50 p-2">{e.sel ? `${PIECES[e.sel].nom} : ${PIECES[e.sel].role}` : "Choisis un instrument pour lire son rôle."}</p>}
      </Carte>
      <Carte titre="Préparer le dosage">
        {expliquer ? <Selecteur etiquette="Dosage à préparer" valeur={e.dosage} options={(Object.keys(DOSAGES) as Dos[]).map((d) => ({ id: d, libelle: DOSAGES[d].nom }))} onChange={(dosage) => set({ dosage, burette: "", recipient: "", outil: "", controle: false })} disabled={!interactif} /> : <p className="m-0 font-semibold">{DOSAGES[e.dosage].nom}</p>}
        <Selecteur etiquette="Dans la burette, on met" valeur={e.burette} options={SOLS} onChange={(burette) => maj({ burette })} disabled={!interactif} />
        <Selecteur etiquette="Dans le bécher, on place la prise d'essai de" valeur={e.recipient} options={SOLS} onChange={(recipient) => maj({ recipient })} disabled={!interactif} />
        <Selecteur etiquette="Pour prélever la prise d'essai, on utilise" valeur={e.outil} options={OUTILS} onChange={(outil) => maj({ outil })} disabled={!interactif} />
        {interactif && expliquer && <Btn plein onClick={() => set({ controle: true })}>Contrôler mon montage</Btn>}
        {interactif && expliquer && e.controle && (
          <Retour ok={montageJuste(e)}>{montageJuste(e) ? "Montage correct." : e.burette !== DOSAGES[e.dosage].titrant ? "Burette : elle contient la solution de concentration connue que l'on verse (le titrant)." : e.recipient !== DOSAGES[e.dosage].titre ? "Bécher : on y place la solution dont on cherche la concentration." : "Prise d'essai : il faut l'instrument le plus précis pour un volume fixé."}</Retour>
        )}
      </Carte>
      {expliquer && (
        <Carte titre="Lire le ménisque et travailler en sécurité">
          <div role="group" aria-label="Position de l'œil" className="flex flex-wrap gap-2">
            {(["haut", "niveau", "bas"] as const).map((o) => <Btn key={o} pressed={e.oeil === o} plein={e.oeil === o} onClick={() => set({ oeil: o })} disabled={!interactif}>{o === "haut" ? "Œil trop haut" : o === "bas" ? "Œil trop bas" : "Œil au niveau"}</Btn>)}
          </div>
          <Parallaxe oeil={e.oeil} />
          <p aria-live="polite" className="m-0">On lit le bas du ménisque. {e.oeil === "niveau" ? "L'œil au niveau du ménisque : la lecture est juste." : e.oeil === "haut" ? "Vu de dessus, on lit une graduation trop haute sur la burette : volume lu trop petit." : "Vu de dessous, on lit une graduation trop basse sur la burette : volume lu trop grand."}</p>
          <ul className="!m-0 !list-disc !pl-5">
            <li>Porte une blouse, des lunettes de protection et des gants.</li>
            <li>La soude et l&apos;acide chlorhydrique, même dilués, irritent la peau et les yeux. En cas de contact, rince abondamment à l&apos;eau et préviens le professeur.</li>
            <li>L&apos;ammoniac dégage des vapeurs irritantes : travaille dans un local aéré et ne le respire pas.</li>
            <li>N&apos;aspire jamais à la bouche. Toute manipulation réelle se fait avec le professeur.</li>
          </ul>
        </Carte>
      )}
    </Grille>
  );
}

const VIDE = { sel: "" as const, burette: "" as const, recipient: "" as const, outil: "", controle: false };
const FONCTIONS: Record<string, Piece> = {
  "maintient la burette verticale": "support",
  "règle l'écoulement goutte à goutte": "robinet",
  "prélève avec précision la solution à titrer": "pipette",
  "aspire le liquide sans utiliser la bouche": "propipette",
  "homogénéise le mélange en faisant tourner un barreau": "agitateur",
  "plonge dans la solution pour mesurer le pH": "electrode",
  "mesure le volume de solution versée": "burette",
  "affiche la valeur du pH": "phmetre",
};
const ROLES_QCM: Partial<Record<Piece, string>> = {
  burette: "Verser le titrant et mesurer le volume V",
  pipette: "Prélever un volume précis de solution à titrer",
  phmetre: "Afficher le pH du mélange",
  agitateur: "Faire tourner le barreau pour mélanger",
  propipette: "Aspirer le liquide en sécurité",
  support: "Maintenir la burette verticale",
};
const RINCAGE = {
  "la burette": "À l'eau distillée, puis avec un peu de la solution titrante",
  "la pipette jaugée": "À l'eau distillée, puis avec un peu de la solution à prélever",
  "le bécher": "À l'eau distillée seulement",
} as const;

const def: ExperienceRab<E> = {
  num: 4,
  titre: "Le matériel de dosage",
  resume: "Reconnais chaque instrument, prépare le montage et lis correctement un ménisque.",
  objectifs: [3, 4],
  hypotheses: ["Montage classique d'un dosage pH-métrique.", "Les schémas ne sont pas à l'échelle.", "Toute manipulation réelle se fait sous la responsabilité du professeur."],
  defaut: { dosage: "ethan", oeil: "niveau", ...VIDE },
  Atelier,
  etapes: [
    { question: "À quoi sert le dosage pH-métrique ?", explication: "On verse peu à peu une solution de concentration connue dans une solution inconnue, et on mesure le pH après chaque ajout.", conclusion: "La burette donne V, le pH-mètre donne le pH : ensemble, ils donnent la courbe pH = f(V).", etat: { sel: "burette" } },
    { question: "Comment prélever la solution à titrer ?", explication: "On utilise une pipette jaugée munie d'une propipette. Son volume est fixé et précis.", conclusion: "La prise d'essai va dans le bécher.", etat: { sel: "pipette" } },
    { question: "Que met-on dans la burette ?", explication: "La solution titrante, de concentration connue. La burette est rincée avec cette solution avant d'être remplie, puis le zéro est ajusté.", conclusion: "Burette : titrant. Bécher : solution à titrer.", etat: remplie("ethan") },
    { question: "Comment lire un volume sans erreur ?", explication: "L'œil est à la hauteur du ménisque et on lit le bas de la courbe du liquide.", conclusion: "Un œil trop haut ou trop bas crée une erreur de parallaxe.", etat: { oeil: "niveau" } },
    { question: "Synthèse : le montage complet", explication: "Support, burette et robinet au-dessus du bécher ; agitateur, barreau, électrode et pH-mètre.", conclusion: "Ajoute, mélange, attends la stabilisation, relève V et pH.", etat: { ...remplie("ethan"), sel: "electrode" } },
  ],
  guidees: [
    { id: "g4-1", titre: "Fixer la burette", situation: "La burette doit rester bien verticale pendant tout le dosage.", hypothese: "Que se passe-t-il si la burette penche ?", prediction: { question: "Quel élément la maintient ?", choix: ["L'agitateur", "Le support et sa pince", "La propipette"], bonne: 1 }, depart: { ...VIDE }, manipulation: "Sélectionne, sur le schéma ou dans la liste, l'élément qui maintient la burette.", manipulee: (e) => e.sel === "support", solution: { sel: "support" }, observation: (e) => (e.sel ? PIECES[e.sel].role : ""), exploitation: { question: "Pourquoi la verticalité compte-t-elle ?", choix: ["Pour lire correctement le volume sur les graduations", "Pour changer le pH", "Pour chauffer la solution"], bonne: 0, explication: "Une burette penchée fausse la lecture du ménisque." }, conclusion: "Le support assure la stabilité et une lecture juste." },
    { id: "g4-2", titre: "Préparer le dosage de l'acide éthanoïque", situation: "On cherche la concentration d'un vinaigre dilué, contenant de l'acide éthanoïque, avec de la soude connue.", hypothese: "Quelle solution mettrais-tu dans la burette ?", prediction: { question: "La solution de concentration connue va :", choix: ["dans le bécher", "dans la pipette", "dans la burette"], bonne: 2 }, depart: { dosage: "ethan", ...VIDE }, manipulation: "Choisis le contenu de la burette, celui du bécher et l'instrument de prélèvement, puis contrôle.", manipulee: (e) => e.dosage === "ethan" && montageJuste(e), solution: remplie("ethan"), observation: () => "La soude, titrante, est dans la burette ; la prise d'essai d'acide éthanoïque, prélevée à la pipette jaugée, est dans le bécher.", exploitation: { question: "Ajouter de l'eau distillée dans le bécher change-t-il la quantité d'acide ?", choix: ["Oui, elle diminue", "Non, la quantité d'acide reste la même", "Oui, elle augmente"], bonne: 1, explication: "L'eau dilue mais n'ajoute ni n'enlève d'acide." }, conclusion: "Titrant dans la burette, titré dans le bécher, prélèvement à la pipette jaugée." },
    { id: "g4-3", titre: "Lire un volume sans parallaxe", situation: "Un élève lit la burette en regardant d'en haut.", hypothese: "Sa lecture sera-t-elle juste ? Pourquoi ?", prediction: { question: "Regardant d'en haut, il lit un volume :", choix: ["trop petit", "trop grand", "exact"], bonne: 0 }, depart: { ...VIDE, oeil: "haut" }, manipulation: "Place l'œil au niveau du ménisque.", manipulee: (e) => e.oeil === "niveau", solution: { oeil: "niveau" }, observation: () => "La ligne de visée est horizontale : elle traverse la graduation à la hauteur exacte du bas du ménisque.", exploitation: { question: "La règle de lecture est :", choix: ["haut du ménisque, œil plus haut", "n'importe où, rapidement", "bas du ménisque, œil à son niveau"], bonne: 2, explication: "C'est le bas du ménisque qu'on lit, à l'horizontale." }, conclusion: "Œil au niveau, bas du ménisque." },
    { id: "g4-4", titre: "Préparer le dosage de l'ammoniac", situation: "On dose maintenant une solution d'ammoniac avec de l'acide chlorhydrique connu.", hypothese: "Qu'est-ce qui change dans le montage ?", prediction: { question: "Dans la burette, on met cette fois :", choix: ["l'ammoniac", "l'acide chlorhydrique", "la soude"], bonne: 1 }, depart: { dosage: "nh3", ...VIDE }, manipulation: "Prépare le montage complet et contrôle-le.", manipulee: (e) => e.dosage === "nh3" && montageJuste(e), solution: remplie("nh3"), observation: () => "La solution d'ammoniac est dans le bécher, l'acide chlorhydrique dans la burette. Le pH diminuera au cours du dosage.", exploitation: { question: "Le matériel est-il différent de celui du dosage d'un acide ?", choix: ["Non : seules les solutions changent", "Oui : il faut une autre burette graduée en pH", "Oui : le pH-mètre est inutile"], bonne: 0, explication: "Le même montage sert aux trois dosages." }, conclusion: "Le titrant est l'acide ; le titré, la base." },
  ],
  defis: [
    { id: "d4-1", niveau: "decouverte", tirer: (r) => { const [f, p] = choisir(r, Object.entries(FONCTIONS)); return { id: "d4-1", niveau: "decouverte", titre: "Trouver l'instrument", consigne: `Désigne l'élément qui ${f}.`, donnees: ["Choisis-le dans la liste ou sur le schéma."], saisie: "etat", etat: { depart: { ...VIDE }, cible: (e) => e.sel === p, solution: { sel: p }, consigneCommande: "Sélectionne un instrument." }, indices: ["Imagine le geste que ce rôle demande pendant le dosage.", "Élimine d'abord les récipients."], correction: `Il s'agit de : ${PIECES[p].nom}. ${PIECES[p].role}` }; } },
    { id: "d4-2", niveau: "decouverte", tirer: (r) => { const p = choisir(r, Object.keys(ROLES_QCM) as Piece[]); const bon = ROLES_QCM[p]!; return { id: "d4-2", niveau: "decouverte", titre: "Quel rôle ?", consigne: `À quoi sert : ${PIECES[p].nom.toLowerCase()} ?`, donnees: ["Un seul rôle convient."], saisie: "choix", choix: melanger(r, bon, Object.values(ROLES_QCM).filter((x) => x !== bon).slice(0, 3) as string[]), indices: ["Pense à ce qu'on mesure : un volume ou un pH.", "Certains objets servent à la sécurité, d'autres au mélange."], correction: `${PIECES[p].nom} : ${PIECES[p].role}` }; } },
    { id: "d4-3", niveau: "application", tirer: (r) => { const d = choisir(r, ["fort", "ethan", "nh3"] as const); return { id: "d4-3", niveau: "application", titre: "Monter le dosage", consigne: `Prépare le montage : ${DOSAGES[d].nom.toLowerCase()}.`, donnees: ["La concentration de la solution titrante est connue."], saisie: "etat", etat: { depart: { ...VIDE, dosage: d }, cible: (e) => e.dosage === d && montageJuste(e), solution: remplie(d), consigneCommande: "Remplis les trois listes « Préparer le dosage »." }, indices: ["Qui est versé peu à peu ? Qui est analysé ?", "La prise d'essai exige un volume précis."], correction: `Burette : ${SOLS.find((s) => s.id === DOSAGES[d].titrant)!.libelle}. Bécher : ${SOLS.find((s) => s.id === DOSAGES[d].titre)!.libelle}, prélevée à la pipette jaugée.` }; } },
    { id: "d4-4", niveau: "application", tirer: (r) => { const o = choisir(r, ["haut", "bas", "niveau"] as const); const v = surGrille(r, 5, 20, 0.5); const t = `${v.toFixed(1).replace(".", ",")} mL`; const bon = o === "haut" ? "Plus petite que le volume réel" : o === "bas" ? "Plus grande que le volume réel" : "Égale au volume réel"; return { id: "d4-4", niveau: "application", titre: "La parallaxe", consigne: "Que vaut la valeur lue, par rapport au volume réel ?", donnees: [`Volume réellement versé : ${t}`, o === "niveau" ? "L'œil est à la hauteur du bas du ménisque." : o === "haut" ? "L'œil est nettement au-dessus du ménisque." : "L'œil est nettement en dessous du ménisque.", "La burette est graduée de haut en bas, à partir de 0."], saisie: "choix", choix: melanger(r, bon, ["Plus petite que le volume réel", "Plus grande que le volume réel", "Égale au volume réel"].filter((x) => x !== bon)), indices: ["La graduation est devant le liquide : trace la ligne de visée.", "Sur une burette, plus le repère est haut, plus le volume indiqué est petit."], correction: `Réponse : ${bon.toLowerCase()}. La ligne de visée ne coupe la graduation à la bonne hauteur que si elle est horizontale.` }; } },
    { id: "d4-5", niveau: "raisonnement", tirer: (r) => { const i = choisir(r, Object.keys(RINCAGE) as (keyof typeof RINCAGE)[]); const bon = RINCAGE[i]; const autres = [...Object.values(RINCAGE).filter((x) => x !== bon), "Il ne faut rien rincer"]; return { id: "d4-5", niveau: "raisonnement", titre: "Rincer la verrerie", consigne: `Comment rincer ${i} avant le dosage ?`, donnees: ["L'objectif est de ne pas changer la concentration ni la quantité à mesurer."], saisie: "choix", choix: melanger(r, bon, autres), indices: ["Demande-toi si des gouttes d'eau changeraient la concentration de ce qu'on verse, ou la quantité de ce qu'on dose.", "Ce qui mesure un volume de solution ne doit pas la diluer."], correction: `${bon}. L'eau restée dans un instrument de mesure diluerait la solution ; dans le bécher, elle ne change pas la quantité de réactif.` }; } },
    { id: "d4-6", niveau: "raisonnement", tirer: (r) => { const eau = surGrille(r, 10, 50, 5); const v = choisir(r, [10, 15, 20, 25]); const q = choisir(r, ["ve", "ph"] as const); const options = q === "ve" ? ["Le volume équivalent ne change pas", "Le volume équivalent augmente", "Le volume équivalent diminue"] : ["Le pH initial augmente un peu", "Le pH initial diminue un peu", "Le pH initial ne change pas"]; return { id: "d4-6", niveau: "raisonnement", titre: "Ajouter de l'eau", consigne: q === "ve" ? "Avant de doser, on ajoute de l'eau distillée dans le bécher. Que devient le volume équivalent ?" : "Avant de doser un acide, on ajoute de l'eau distillée dans le bécher. Que devient le pH initial ?", donnees: [`Prise d'essai d'acide : ${v} mL`, `Eau distillée ajoutée : ${eau} mL`], saisie: "choix", choix: melanger(r, options[0], options.slice(1)), indices: ["Distingue la quantité de matière et la concentration.", "Le volume équivalent dépend de la quantité d'acide ; le pH dépend de la concentration."], correction: q === "ve" ? "La quantité d'acide est inchangée : il faut autant de soude, donc le volume équivalent ne change pas." : "La solution est diluée : elle contient moins d'ions hydronium par litre, donc le pH augmente un peu." }; } },
  ],
};
export default def;
