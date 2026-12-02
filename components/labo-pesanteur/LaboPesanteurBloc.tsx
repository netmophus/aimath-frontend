"use client";

import { Component, useMemo, type ReactNode } from "react";

import { LaboPesanteurSyntaxeError, parserBlocLaboPesanteur } from "@/lib/laboPesanteur";
import LaboPesanteur from "./LaboPesanteur";

/** Repli lisible : si un rendu du laboratoire échoue, la leçon reste affichable (le reste de la page n'est pas emporté). */
class Garde extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire de pesanteur n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Pont Markdown vers le Laboratoire de pesanteur : même rôle que LaboEquationsBloc. */
export default function LaboPesanteurBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboPesanteur(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboPesanteurSyntaxeError ? erreur.message : "Syntaxe du laboratoire de pesanteur invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire de pesanteur non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return (
    <Garde>
      <LaboPesanteur data={resultat.data} />
    </Garde>
  );
}
