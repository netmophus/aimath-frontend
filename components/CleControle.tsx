"use client";

import { useId, useMemo, useState } from "react";

import { NOMBRE_DEFAUT, calculerCle, estNormalise, verifierNombre, type CleData, type TypeCle } from "@/lib/cle";
import { CadreSimulation, ChampEntier, MessageEntree, Tex } from "./SimArithBase";

/** Calcul et vérification d'une clé de contrôle : EAN-13 et Luhn (normalisés), clé modulo 11 (exemple pédagogique). */

const NOMS: Record<TypeCle, string> = {
  ean13: "EAN-13 (code-barres)",
  luhn: "Luhn (cartes bancaires, IMEI)",
  pedagogique: "Exemple pédagogique (modulo 11)",
};

function Badge({ type }: { type: TypeCle }) {
  return estNormalise(type) ? (
    <p className="inline-block self-start rounded-full bg-green-100 px-4 py-1.5 text-sm font-bold text-green-800 ring-2 ring-green-600">Algorithme normalisé</p>
  ) : (
    <p className="inline-block self-start rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-900 ring-2 ring-amber-500">Exemple pédagogique, non normalisé</p>
  );
}

function Regle({ type }: { type: TypeCle }) {
  if (type === "ean13")
    return (
      <p>
        On multiplie les 12 chiffres, de gauche à droite, par les poids 1, 3, 1, 3, … ; avec la somme <Tex expr="S" />, la clé est{" "}
        <Tex expr="c = (10 - S \bmod 10) \bmod 10" />, de sorte que <Tex expr="S + c \equiv 0 \pmod{10}" />.
      </p>
    );
  if (type === "luhn")
    return (
      <p>
        En partant de la droite du nombre sans clé, on double un chiffre sur deux en commençant par le premier chiffre de droite ; si le double dépasse 9, on retranche 9.
        La clé est <Tex expr="c = (10 - S \bmod 10) \bmod 10" />.
      </p>
    );
  return (
    <p>
      Règle inventée pour l&apos;enseignement : on calcule <Tex expr="S = \sum i \times d_i" /> (<Tex expr="i = 1, 2, \dots" /> depuis la gauche) et la clé est le reste de <Tex expr="S" /> modulo 11 ; si ce reste vaut 10, la clé s&apos;écrit X.
      Aucune norme ne l&apos;impose.
    </p>
  );
}

export default function CleControle({ data }: { data: CleData }) {
  const id = useId();
  const [type, setType] = useState<TypeCle>(data.type);
  const [nombre, setNombre] = useState(data.nombre);
  const [complet, setComplet] = useState(data.verifier ?? "");

  const calcul = useMemo(() => calculerCle(type, nombre.replace(/\s/g, "")), [type, nombre]);
  const verif = useMemo(() => (complet.trim() === "" ? null : verifierNombre(type, complet.replace(/\s/g, ""))), [type, complet]);
  const luhn = type === "luhn";

  function changerType(t: TypeCle) {
    setType(t);
    setNombre(t === data.type ? data.nombre : NOMBRE_DEFAUT[t]);
    setComplet(t === data.type ? (data.verifier ?? "") : "");
  }

  return (
    <CadreSimulation titre="Clé de contrôle">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Une <strong>clé de contrôle</strong> est un chiffre ajouté à la fin d&apos;un numéro et calculé à partir des autres chiffres, par une congruence. En relisant le numéro,
        on recalcule la clé : si elle ne correspond pas, une erreur de saisie s&apos;est glissée dans le numéro. Elle détecte beaucoup d&apos;erreurs, mais pas toutes.
      </aside>

      <div className="flex flex-wrap gap-3">
        <div className="flex min-w-[10rem] flex-1 flex-col gap-1">
          <label htmlFor={`${id}-t`} className="text-xs font-medium text-fh-ardoise/80">Type de clé</label>
          <select
            id={`${id}-t`}
            value={type}
            onChange={(e) => changerType(e.target.value as TypeCle)}
            className="min-h-11 w-full rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
          >
            {(Object.keys(NOMS) as TypeCle[]).map((t) => (
              <option key={t} value={t}>{NOMS[t]}</option>
            ))}
          </select>
        </div>
        <ChampEntier
          id={`${id}-n`}
          etiquette={type === "ean13" ? "Nombre sans la clé (12 chiffres)" : "Nombre sans la clé (chiffres)"}
          valeur={nombre}
          onChange={setNombre}
          invalide={!calcul.ok}
        />
      </div>

      <Badge type={type} />
      <div className="text-sm leading-relaxed text-fh-ardoise"><Regle type={type} /></div>

      {!calcul.ok ? (
        <MessageEntree>{calcul.message}</MessageEntree>
      ) : (
        <>
          <div className="overflow-x-auto [contain:inline-size]">
            <table className="w-full min-w-[320px] border-collapse text-center text-sm">
              <caption className="pb-2 text-left text-xs text-fh-ardoise/70">
                {luhn ? "Calcul chiffre par chiffre (rang compté depuis la droite du nombre sans clé)" : "Calcul chiffre par chiffre (rang compté depuis la gauche)"}
              </caption>
              <thead>
                <tr className="bg-fh-bleu text-white">
                  <th scope="col" className="border border-fh-sable px-2 py-1">Rang</th>
                  <th scope="col" className="border border-fh-sable px-2 py-1">Chiffre</th>
                  <th scope="col" className="border border-fh-sable px-2 py-1">{luhn ? "Doublement" : "Poids"}</th>
                  <th scope="col" className="border border-fh-sable px-2 py-1">{luhn ? "Valeur retenue" : "Produit"}</th>
                </tr>
              </thead>
              <tbody>
                {calcul.calcul.etapes.map((e, i) => (
                  <tr key={i} className={luhn && e.poids === 2 ? "bg-orange-50" : "bg-white"}>
                    <td className="border border-fh-sable px-2 py-1">{e.position}</td>
                    <td className="border border-fh-sable px-2 py-1 font-semibold">{e.chiffre}</td>
                    <td className="border border-fh-sable px-2 py-1">{luhn ? (e.poids === 2 ? `×2 = ${e.doubleBrut}` : "non doublé") : `×${e.poids}`}</td>
                    <td className="border border-fh-sable px-2 py-1 font-bold text-fh-bleu">
                      {luhn && e.poids === 2 && (e.doubleBrut ?? 0) > 9 ? `${e.doubleBrut} − 9 = ${e.produit}` : e.produit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-1 rounded-xl bg-fh-creme px-4 py-3 text-sm text-fh-ardoise" aria-live="polite">
            <p>
              Somme : <Tex expr={`S = ${calcul.calcul.somme}`} /> ; reste modulo {calcul.calcul.modulo} : <Tex expr={`S \\bmod ${calcul.calcul.modulo} = ${calcul.calcul.reste}`} />.
            </p>
            <p className="text-base font-bold text-fh-bleu">
              Clé de contrôle : {calcul.calcul.cle}
              <span className="ml-2 font-mono text-sm font-normal text-fh-ardoise">→ nombre complet {nombre.replace(/\s/g, "")}{calcul.calcul.cle}</span>
            </p>
          </div>
        </>
      )}

      <div className="flex flex-col gap-2 rounded-xl border border-fh-sable px-4 py-3">
        <ChampEntier
          id={`${id}-c`}
          etiquette="Vérifier un nombre complet (la dernière position est la clé)"
          valeur={complet}
          onChange={setComplet}
          invalide={verif !== null && !verif.ok}
          aide={type === "ean13" ? "13 chiffres, par exemple 4006381333931" : type === "luhn" ? "par exemple 79927398713" : "chiffres, dernier caractère : chiffre ou X"}
        />
        <div aria-live="polite" className="text-sm">
          {verif === null ? null : !verif.ok ? (
            <MessageEntree>{verif.message}</MessageEntree>
          ) : verif.valide ? (
            <p className="rounded-lg bg-green-50 px-3 py-2 font-medium text-green-800">
              Nombre valide : la clé lue ({verif.cleLue}) est égale à la clé recalculée ({verif.calcul.cle}), car <Tex expr={`S = ${verif.calcul.somme}`} />.
            </p>
          ) : (
            <p className="rounded-lg bg-red-50 px-3 py-2 font-medium text-red-800">
              Nombre invalide : la clé lue est {verif.cleLue}, mais la clé recalculée à partir de {verif.corps} est {verif.calcul.cle}. Il y a probablement une erreur de saisie.
            </p>
          )}
        </div>
      </div>
    </CadreSimulation>
  );
}
