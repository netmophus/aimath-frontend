"use client";

import { useMemo } from "react";

import { parserBlocClasses } from "@/lib/classesCongruence";
import { SimSyntaxeError } from "@/lib/simArith";
import ClassesCongruence from "./ClassesCongruence";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```classes (voir docs/syntaxe-classes.md) — même rôle que HorlogeModulaireBloc. */
export default function ClassesCongruenceBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocClasses(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Classes de congruence" message={resultat.message} />;
  return <ClassesCongruence data={resultat.data} />;
}
