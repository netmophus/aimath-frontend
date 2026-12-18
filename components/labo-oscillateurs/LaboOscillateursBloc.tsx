"use client";

import { Component, useMemo, type ReactNode } from "react";

import { LaboOscillateursSyntaxeError, parserBlocOscillateurs } from "@/lib/laboOscillateurs";
import LaboOscillateurs from "./LaboOscillateurs";

/** Repli lisible : si un rendu du laboratoire échoue, la leçon reste affichable. */
class Garde extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire des oscillateurs n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le laboratoire des oscillateurs mécaniques (bloc ```labo-oscillateurs). */
export default function LaboOscillateursBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocOscillateurs(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboOscillateursSyntaxeError ? erreur.message : "Syntaxe du laboratoire des oscillateurs invalide." };
    }
  }, [source]);
  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire des oscillateurs non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboOscillateurs data={resultat.data} />
    </Garde>
  );
}
