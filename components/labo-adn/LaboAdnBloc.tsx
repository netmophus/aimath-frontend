"use client";

import { Component, useMemo, type ReactNode } from "react";

import { LaboAdnSyntaxeError, parserLaboAdn } from "@/lib/laboAdn";
import LaboAdn from "./LaboAdn";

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
          <p className="font-semibold text-amber-800">Les activités sur l&apos;ADN ne sont pas disponibles pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers « Explorer et comprendre l'ADN » : `source` est le texte brut du bloc ```labo-adn. */
export default function LaboAdnBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserLaboAdn(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboAdnSyntaxeError ? erreur.message : "Syntaxe du bloc « labo-adn » invalide." };
    }
  }, [source]);
  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Activités sur l&apos;ADN non affichables</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboAdn activite={resultat.data.activite} />
    </Garde>
  );
}
