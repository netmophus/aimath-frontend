"use client";

import { useMemo } from "react";

import { parserBlocCesar } from "@/lib/cesar";
import { SimSyntaxeError } from "@/lib/simArith";
import CesarChiffrement from "./CesarChiffrement";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```cesar (voir docs/syntaxe-cesar.md) — même rôle que TablesZnZBloc. */
export default function CesarChiffrementBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocCesar(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Chiffrement de César" message={resultat.message} />;
  return <CesarChiffrement data={resultat.data} />;
}
