"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api";
import { appliquerAcces, enregistrerPolitiqueAcces, getPolitiqueAcces, type DroitsRubriques } from "@/lib/accesAdminApi";
import { listerProgrammes, type ProgrammeListe } from "@/lib/programmeApi";
import DroitsAcces from "@/components/admin/lecons/DroitsAcces";
import Toast from "@/components/admin/Toast";

type Politique = "defaut" | "tout_gratuit" | "tout_premium";

/** Politique par défaut des nouvelles leçons + application en masse (toutes les leçons, une matière ou un programme). */
export default function DroitsAccesPage() {
  const [politique, setPolitique] = useState<DroitsRubriques | null>(null);
  const [programmes, setProgrammes] = useState<ProgrammeListe[]>([]);
  const [portee, setPortee] = useState<"tout" | "programme">("tout");
  const [programmeId, setProgrammeId] = useState<number | "">("");
  const [choix, setChoix] = useState<Politique>("defaut");
  const [reinit, setReinit] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "succes" | "erreur" } | null>(null);

  useEffect(() => {
    getPolitiqueAcces().then((r) => setPolitique(r.politique)).catch(() => setToast({ message: "Chargement impossible.", tone: "erreur" }));
    listerProgrammes().then((r) => setProgrammes(r.results)).catch(() => undefined);
  }, []);

  async function executer(action: () => Promise<string>) {
    setOccupe(true);
    try {
      setToast({ message: await action(), tone: "succes" });
    } catch (e) {
      setToast({ message: e instanceof ApiError ? e.message : "L'opération a échoué.", tone: "erreur" });
    } finally {
      setOccupe(false);
    }
  }

  function appliquer() {
    if (portee === "programme" && programmeId === "") return setToast({ message: "Choisissez un programme.", tone: "erreur" });
    const cible = portee === "tout" ? "TOUTES les leçons" : "les leçons de ce programme";
    if (!window.confirm(`Appliquer cette politique à ${cible} ? Le contenu n'est pas modifié, seuls les droits d'accès le sont.`)) return;
    void executer(async () => {
      const r = await appliquerAcces({
        portee, ids: portee === "programme" ? [Number(programmeId)] : undefined,
        politique: choix, reinitialiser_exercices: reinit,
      });
      return `${r.lecons_modifiees} leçon(s) mise(s) à jour.`;
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold text-fh-bleu">Droits d&apos;accès Gratuit / Premium</h2>

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-fh-sable sm:p-6">
        <h3 className="text-base font-bold text-fh-bleu">Politique par défaut (nouvelles leçons)</h3>
        {politique && <DroitsAcces droits={politique} onChange={setPolitique} />}
        <button
          type="button" disabled={occupe || !politique}
          onClick={() => politique && void executer(async () => { await enregistrerPolitiqueAcces(politique); return "Politique enregistrée."; })}
          className="min-h-11 self-start rounded-full bg-fh-orange px-6 text-sm font-semibold text-white hover:bg-fh-orange-fonce disabled:opacity-60"
        >
          Enregistrer la politique
        </button>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-fh-sable sm:p-6">
        <h3 className="text-base font-bold text-fh-bleu">Appliquer à des leçons existantes</h3>
        <p className="text-sm text-fh-ardoise">Tant qu&apos;aucune politique n&apos;est appliquée, chaque leçon garde ses droits actuels.</p>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Portée" value={portee} onChange={(e) => setPortee(e.target.value as "tout" | "programme")} className="min-h-11 rounded-lg border border-fh-bleu-vif/20 bg-white px-3 text-sm">
            <option value="tout">Toutes les leçons</option>
            <option value="programme">Un programme</option>
          </select>
          {portee === "programme" && (
            <select aria-label="Programme" value={programmeId} onChange={(e) => setProgrammeId(e.target.value ? Number(e.target.value) : "")} className="min-h-11 rounded-lg border border-fh-bleu-vif/20 bg-white px-3 text-sm">
              <option value="">Choisir…</option>
              {programmes.map((p) => <option key={p.id} value={p.id}>{p.libelle}</option>)}
            </select>
          )}
          <select aria-label="Politique à appliquer" value={choix} onChange={(e) => setChoix(e.target.value as Politique)} className="min-h-11 rounded-lg border border-fh-bleu-vif/20 bg-white px-3 text-sm">
            <option value="defaut">Politique par défaut ci-dessus</option>
            <option value="tout_gratuit">Tout gratuit</option>
            <option value="tout_premium">Tout Premium</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-fh-bleu">
          <input type="checkbox" checked={reinit} onChange={(e) => setReinit(e.target.checked)} />
          Réinitialiser aussi les réglages individuels des exercices
        </label>
        <button type="button" disabled={occupe} onClick={appliquer} className="min-h-11 self-start rounded-full bg-fh-bleu px-6 text-sm font-semibold text-white disabled:opacity-60">
          Appliquer
        </button>
      </section>
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </div>
  );
}
