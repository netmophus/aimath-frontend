import http from "node:http";
import https from "node:https";

export interface ReponseBrute {
  status: number;
  contentType: string | null;
  corps: ArrayBuffer;
}

/**
 * Requête sortante qui respecte l'en-tête `Host` (le `fetch` de Node l'ignore). Sert uniquement quand le relais
 * appelle Django par le réseau Docker interne mais doit lui présenter son nom public (BACKEND_HOST_HEADER).
 * Aucune redirection suivie ; erreur réseau = rejet (le relais répond alors 502).
 */
export function requeteAvecHote(
  cible: string,
  methode: string,
  entetes: Headers,
  corps: ArrayBuffer | undefined,
  delaiMs = 60_000,
): Promise<ReponseBrute> {
  return new Promise((resolve, reject) => {
    const url = new URL(cible);
    const brut: Record<string, string> = {};
    entetes.forEach((v, k) => {
      brut[k] = v;
    });
    delete brut["accept-encoding"]; // node:http ne décompresse pas : le backend répond en clair
    delete brut["connection"];
    delete brut["transfer-encoding"];
    if (corps) brut["content-length"] = String(corps.byteLength);
    const moteur = url.protocol === "https:" ? https : http;
    const req = moteur.request(url, { method: methode, headers: brut, timeout: delaiMs }, (res) => {
      const morceaux: Buffer[] = [];
      res.on("data", (c: Buffer) => morceaux.push(c));
      res.on("end", () => {
        const b = Buffer.concat(morceaux);
        resolve({
          status: res.statusCode ?? 502,
          contentType: (res.headers["content-type"] as string | undefined) ?? null,
          corps: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer,
        });
      });
      res.on("error", reject);
    });
    req.on("timeout", () => req.destroy(new Error("delai depasse")));
    req.on("error", reject);
    if (corps) req.write(Buffer.from(corps));
    req.end();
  });
}
