# Laboratoire de pesanteur — syntaxe Markdown

Rubrique visée : « Simuler pour comprendre » (`simuler_pour_comprendre`) de la leçon
« Mouvement dans le champ de pesanteur terrestre » (Physique Terminale D).

## Directive

````markdown
```labo-pesanteur
onglet: gravitation
```
````

Une seule clé, facultative : `onglet:` = expérience affichée à l'ouverture.

| Valeur        | Expérience                                  |
| ------------- | ------------------------------------------- |
| `gravitation` | Gravitation (F = G·m₁·m₂/r²) — par défaut   |
| `champ`       | Champ de gravitation 𝒢(h)                   |
| `satellites`  | Satellites, Kepler, orbite géostationnaire  |
| `chute`       | Chute libre                                 |
| `vertical`    | Lancer vertical                             |
| `projectile`  | Mouvement parabolique                       |

Une valeur inconnue affiche un message d'erreur en français (le reste de la page n'est pas affecté).
Un seul laboratoire par rubrique : le bouton « + Insérer le labo Pesanteur » de l'éditeur
d'administration refuse l'insertion en double.

## Architecture

- `lib/pesanteur.ts` : modèles physiques purs (SI), sans React.
- `lib/laboPesanteur.ts` : analyse de la directive.
- `lib/remarkLaboPesanteur.ts` : plugin remark (bloc → `<figure data-labopesanteur-source>`).
- `components/labo-pesanteur/` : une expérience par fichier, `ui.tsx` (commandes, repliable, mesures, CSV).
- Tests : `lib/__tests__/laboPesanteur.test.ts`.

## Aperçu local (développement uniquement)

`/apercu-labo-pesanteur` lit le Markdown de la rubrique et le rend comme la page élève.
La route répond 404 hors mode `development` et ne doit pas être commitée.
