"use client";

import { Component, useMemo, type ReactNode } from "react";

import { LaboSolutionsAqueusesSyntaxeError, parserLaboSolutionsAqueuses } from "@/lib/laboSolutionsAqueuses";
import LaboSolutionsAqueuses from "./LaboSolutionsAqueuses";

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
          <p className="font-semibold text-amber-800">Le laboratoire Solutions aqueuses n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le laboratoire Solutions aqueuses : `source` est le texte brut du bloc ```labo-solutions-aqueuses. */
export default function LaboSolutionsAqueusesBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserLaboSolutionsAqueuses(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboSolutionsAqueusesSyntaxeError ? erreur.message : "Syntaxe du laboratoire Solutions aqueuses invalide." };
    }
  }, [source]);
  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire Solutions aqueuses non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboSolutionsAqueuses experience={resultat.data.experience} />
    </Garde>
  );
}
