"use client";

import { useMemo } from "react";

import { parserBlocExpmod } from "@/lib/expmod";
import { SimSyntaxeError } from "@/lib/simArith";
import ExpModulaire from "./ExpModulaire";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```expmod (voir docs/syntaxe-expmod.md) — même rôle que TablesZnZBloc. */
export default function ExpModulaireBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocExpmod(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Exponentiation modulaire" message={resultat.message} />;
  return <ExpModulaire data={resultat.data} />;
}
