"use client";

import { Component, useMemo, type ReactNode } from "react";

import { LaboReproConformeSyntaxeError, parserLaboReproConforme } from "@/lib/laboReproConforme";
import LaboReproConforme from "./LaboReproConforme";

/** Repli lisible : si un rendu échoue, la leçon reste affichable. */
class Garde extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire de la reproduction conforme n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le laboratoire : `source` est le texte brut du bloc ```labo-reproduction-conforme. */
export default function LaboReproConformeBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserLaboReproConforme(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboReproConformeSyntaxeError ? erreur.message : "Syntaxe du bloc « labo-reproduction-conforme » invalide." };
    }
  }, [source]);
  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboReproConforme activite={resultat.data.activite} />
    </Garde>
  );
}
