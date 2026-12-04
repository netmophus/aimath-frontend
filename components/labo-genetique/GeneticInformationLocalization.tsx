"use client";

import { useCallback, useState, type ReactNode } from "react";

import { QUESTIONS_LOCALISATION } from "@/lib/laboGenetique";
import { CadreSimulation, Pastille, Questions, Groupe } from "./ui";
import HammerlingVirtualLab, { type ProgresHammerling } from "./HammerlingVirtualLab";
import HumanCellExplorer, { type ProgresExploration } from "./HumanCellExplorer";

type Mode = "exploration" | "hammerling";

/**
 * Simulation 4 : deux modes (exploration d'une cellule humaine ; laboratoire virtuel de Hämmerling). Les deux modes restent montés
 * (l'inactif est simplement masqué) pour ne perdre aucun état en changeant de mode ; tout est démonté en quittant la simulation.
 */
export default function GeneticInformationLocalization({ modeInitial = "exploration", haut }: { modeInitial?: Mode; haut?: ReactNode }) {
  const [mode, setMode] = useState<Mode>(modeInitial);
  const [cle, setCle] = useState(0);
  const [exp, setExp] = useState<ProgresExploration>({ structuresVues: 0 });
  const [ham, setHam] = useState<ProgresHammerling>({ experiences: 0, reciproques: false });
  const onExp = useCallback((p: ProgresExploration) => setExp(p), []);
  const onHam = useCallback((p: ProgresHammerling) => setHam(p), []);

  const recommencer = () => {
    setExp({ structuresVues: 0 });
    setHam({ experiences: 0, reciproques: false });
    setCle((c) => c + 1);
  };

  const manipule = exp.structuresVues >= 1 || ham.experiences >= 1;
  const complet = exp.structuresVues >= 1 && ham.reciproques;

  return (
    <CadreSimulation
      haut={haut}
      titre="À la recherche de l'information génétique"
      objectif="localiser l'information génétique dans les cellules humaines et comprendre les expériences qui ont mis en évidence le rôle du noyau."
      introduction={
        <>
          <p>Où se trouve l&apos;information génétique dans nos cellules ? Le noyau est-il son seul emplacement ? Comment les scientifiques ont-ils déterminé le rôle du noyau dans la réalisation des caractères biologiques ?</p>
          <p>Explore les cellules humaines, puis réalise virtuellement les expériences de Hämmerling.</p>
        </>
      }
      consigne={mode === "exploration" ? "sélectionne chaque structure de la cellule, puis affiche le matériel génétique." : "associe une tige et un rhizoïde, prévois le résultat, puis observe la régénération."}
      selecteurModes={
        <Groupe legende="Mode">
          <Pastille actif={mode === "exploration"} onClick={() => setMode("exploration")}>Exploration d&apos;une cellule humaine</Pastille>
          <Pastille actif={mode === "hammerling"} onClick={() => setMode("hammerling")}>Laboratoire de Hämmerling</Pastille>
        </Groupe>
      }
      corps={
        <>
          <div hidden={mode !== "exploration"} key={`e${cle}`}>
            <HumanCellExplorer onProgres={onExp} />
          </div>
          <div hidden={mode !== "hammerling"} key={`h${cle}`}>
            <HammerlingVirtualLab onProgres={onHam} />
          </div>
        </>
      }
      questions={<Questions key={cle} questions={QUESTIONS_LOCALISATION} deverrouille={manipule} consigneVerrou="Explore d'abord une structure de la cellule ou réalise une greffe : les questions apparaissent ensuite." />}
      conclusion="Chez les cellules humaines nucléées, l'essentiel de l'information génétique est localisé dans le noyau. Le cytoplasme participe à la réalisation de cette information. Les mitochondries possèdent également leur propre matériel génétique."
      conclusionVisible={complet}
      onRecommencer={recommencer}
      limites={
        <>
          <p>La mise en évidence du matériel génétique est une représentation pédagogique et non une véritable technique de coloration microscopique. Les schémas ne sont pas à l&apos;échelle.</p>
          <p>Dans le laboratoire de Hämmerling, les associations M/M et C/C sont des témoins pédagogiques. Seules les greffes M/C et C/M correspondent au principe des greffes réciproques historiques : les quatre résultats ne sont pas quatre expériences historiques distinctes. L&apos;animation représente le résultat caractéristique à terme, après une ou plusieurs régénérations, sans durée réelle.</p>
          <p>Ces expériences ne démontrent pas que tous les caractères humains dépendent exclusivement du noyau. La conclusion s&apos;étend aux cellules humaines grâce à d&apos;autres connaissances. {complet ? "" : "La conclusion s'affiche après l'exploration d'une structure et les deux greffes réciproques."}</p>
        </>
      }
    />
  );
}
