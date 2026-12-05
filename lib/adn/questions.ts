/** Dix-huit questions de validation (trois par activité). Locales au composant : aucune donnée n'est enregistrée ni notée en base. */
export interface QuestionAdn {
  id: string;
  enonce: string;
  options: readonly string[];
  /** Indice (0-based) de la bonne option. */
  bonne: number;
  explication: string;
  /** Retour spécifique affiché selon l'option choisie (même longueur que `options`). */
  retours: readonly string[];
  /** Connaissance à revoir si la réponse est fausse. */
  revoir: string;
}

export type IdActivite = "noyau" | "colorations" | "experiences" | "nucleotide" | "helice" | "calcul";

export const QUESTIONS: Readonly<Record<IdActivite, readonly QuestionAdn[]>> = {
  noyau: [
    {
      id: "noyau-1",
      enonce: "Combien de membranes constituent l'enveloppe nucléaire ?",
      options: ["Une.", "Deux.", "Trois.", "Quatre."],
      bonne: 1,
      explication: "L'enveloppe nucléaire comprend une membrane interne et une membrane externe séparées par un espace périnucléaire.",
      retours: [
        "Une seule membrane ne suffit pas : l'enveloppe nucléaire est double.",
        "Exact : une membrane interne et une membrane externe.",
        "Trois membranes ne correspondent pas à l'enveloppe nucléaire.",
        "Quatre membranes ne correspondent pas à l'enveloppe nucléaire.",
      ],
      revoir: "L'enveloppe nucléaire : deux membranes séparées par l'espace périnucléaire.",
    },
    {
      id: "noyau-2",
      enonce: "De quoi la chromatine est-elle principalement constituée ?",
      options: ["De lipides uniquement.", "D'ARN uniquement.", "D'ADN associé à des protéines.", "D'eau uniquement."],
      bonne: 2,
      explication: "La chromatine correspond à l'ADN nucléaire associé à des protéines, notamment les histones.",
      retours: [
        "Les lipides constituent surtout les membranes, pas la chromatine.",
        "La chromatine contient de l'ADN ; l'ARN se trouve notamment dans le nucléole.",
        "Exact : de l'ADN associé à des protéines, notamment les histones.",
        "L'eau est abondante dans le nucléoplasme, mais ne constitue pas la chromatine.",
      ],
      revoir: "La chromatine : ADN associé à des protéines (histones).",
    },
    {
      id: "noyau-3",
      enonce: "Quel constituant nucléaire n'est pas entouré d'une membrane ?",
      options: ["Le nucléole.", "L'enveloppe nucléaire.", "La membrane plasmique.", "La mitochondrie."],
      bonne: 0,
      explication: "Le nucléole est une région spécialisée du noyau qui n'est pas délimitée par une membrane.",
      retours: [
        "Exact : le nucléole n'est pas délimité par une membrane.",
        "L'enveloppe nucléaire est elle-même formée de membranes.",
        "La membrane plasmique est une membrane et n'est pas un constituant du noyau.",
        "La mitochondrie est limitée par des membranes et n'est pas un constituant du noyau.",
      ],
      revoir: "Le nucléole : région dense du noyau dépourvue de membrane.",
    },
  ],
  colorations: [
    {
      id: "colorations-1",
      enonce: "Quelle substance est spécifiquement mise en évidence par la réaction de Feulgen dans les conditions appropriées ?",
      options: ["Les protéines.", "L'ADN.", "Les lipides.", "L'ARN uniquement."],
      bonne: 1,
      explication: "La réaction de Feulgen révèle l'ADN par une coloration caractéristique magenta.",
      retours: [
        "Les protéines ne sont pas révélées par la réaction de Feulgen.",
        "Exact : la réaction de Feulgen révèle l'ADN (coloration magenta).",
        "Les lipides ne sont pas révélés par cette réaction.",
        "L'ARN n'est pas ce que la réaction de Feulgen met en évidence : elle est spécifique de l'ADN.",
      ],
      revoir: "La réaction de Feulgen : mise en évidence de l'ADN (magenta).",
    },
    {
      id: "colorations-2",
      enonce: "Dans le modèle du test de Brachet, le signal rouge du nucléole diminue fortement après un traitement efficace par RNase. Que peut-on en déduire ?",
      options: ["Le nucléole contient de l'ARN.", "Le nucléole est constitué uniquement de lipides.", "Le nucléole contient uniquement de l'ADN.", "Le noyau ne contient aucun acide nucléique."],
      bonne: 0,
      explication: "La RNase dégrade l'ARN. La diminution du signal associé à l'ARN constitue un argument en faveur de sa présence dans le nucléole.",
      retours: [
        "Exact : la diminution du signal après RNase est un argument en faveur de la présence d'ARN.",
        "Rien dans cette observation ne permet de conclure à des lipides.",
        "Le signal rouge est associé à l'ARN, pas à l'ADN : la conclusion « uniquement ADN » est contredite.",
        "La chromatine du noyau contient de l'ADN : le noyau contient des acides nucléiques.",
      ],
      revoir: "Contrôle enzymatique : la RNase dégrade l'ARN, le signal rouge diminue.",
    },
    {
      id: "colorations-3",
      enonce: "Le cytoplasme des cellules humaines nucléées peut-il contenir de l'ADN ?",
      options: ["Non, jamais.", "Oui, notamment dans les mitochondries.", "Oui, mais uniquement dans les ribosomes.", "Non, car le cytoplasme ne contient que des protéines."],
      bonne: 1,
      explication: "Les mitochondries possèdent leur propre ADN. Sa localisation est établie également par des méthodes complémentaires aux colorations classiques.",
      retours: [
        "« Jamais » est trop fort : les mitochondries, situées dans le cytoplasme, possèdent leur propre ADN.",
        "Exact : les mitochondries possèdent leur propre ADN.",
        "Les ribosomes ne sont pas le lieu de l'ADN cellulaire.",
        "Le cytoplasme contient aussi de l'ARN, des lipides, de l'eau et d'autres constituants, et l'ADN des mitochondries.",
      ],
      revoir: "L'ADN mitochondrial : un ADN présent dans le cytoplasme, dans les mitochondries.",
    },
  ],
  experiences: [
    {
      id: "experiences-1",
      enonce: "Qu'a montré Griffith en 1928 ?",
      options: ["La structure en double hélice de l'ADN.", "L'existence d'un principe transformant.", "La composition chimique exacte des nucléotides.", "Le fonctionnement des mitochondries."],
      bonne: 1,
      explication: "Griffith met en évidence l'existence d'un principe transformant, mais n'identifie pas sa nature chimique.",
      retours: [
        "La double hélice n'est pas l'objet des travaux de Griffith.",
        "Exact : Griffith met en évidence un principe transformant, sans identifier sa nature chimique.",
        "La composition chimique des nucléotides n'est pas étudiée par Griffith.",
        "Les mitochondries ne sont pas concernées par ces travaux.",
      ],
      revoir: "Griffith (1928) : existence d'un principe transformant.",
    },
    {
      id: "experiences-2",
      enonce: "Quel résultat permet principalement d'identifier l'ADN dans les travaux d'Avery et de ses collaborateurs ?",
      options: [
        "La destruction des protéines supprime l'activité transformante.",
        "La destruction de l'ARN supprime l'activité transformante.",
        "La dégradation de l'ADN supprime l'activité transformante.",
        "Tous les traitements donnent exactement le même résultat.",
      ],
      bonne: 2,
      explication: "Seule la dégradation de l'ADN supprime l'activité transformante : l'ADN est identifié comme le principe transformant.",
      retours: [
        "Après dégradation des protéines, l'activité transformante reste présente.",
        "Après dégradation de l'ARN, l'activité transformante reste présente.",
        "Exact : seule la dégradation de l'ADN supprime l'activité transformante.",
        "Les traitements ne donnent pas le même résultat : c'est justement ce qui permet de conclure.",
      ],
      revoir: "Avery, MacLeod et McCarty : seule la dégradation de l'ADN supprime l'activité transformante.",
    },
    {
      id: "experiences-3",
      enonce: "Que représente la valeur historique de 15 % dans l'expérience de Hershey et Chase ?",
      options: [
        "Le nombre de bactéries étudiées.",
        "La proportion exacte d'ADN entrée dans les bactéries.",
        "La proportion du phosphore marqué libérée dans la solution sous l'effet de l'agitation.",
        "La proportion de protéines constituant tous les virus.",
      ],
      bonne: 2,
      explication: "15 % est la proportion de phosphore 32 (marqueur de l'ADN) libérée dans la solution sous l'effet de l'agitation. Ce n'est pas une mesure exacte de pénétration.",
      retours: [
        "15 % est une proportion, pas un nombre de bactéries.",
        "Le complément à 100 % n'est pas une mesure exacte de pénétration intracellulaire.",
        "Exact : proportion du phosphore marqué libérée dans la solution sous l'effet de l'agitation.",
        "Cette valeur concerne un marqueur de l'ADN, pas la proportion de protéines des virus.",
      ],
      revoir: "Hershey et Chase : 75 % de soufre 35 et 15 % de phosphore 32 libérés dans la solution.",
    },
  ],
  nucleotide: [
    {
      id: "nucleotide-1",
      enonce: "Quels sont les trois constituants fondamentaux d'un nucléotide de l'ADN ?",
      options: ["Eau, glucose et lipide.", "Phosphate, désoxyribose et base azotée.", "Phosphate, protéine et ribose.", "Adénine, thymine et cytosine."],
      bonne: 1,
      explication: "Un nucléotide de l'ADN comprend un groupement phosphate, un désoxyribose et une base azotée.",
      retours: [
        "Ces constituants ne forment pas un nucléotide.",
        "Exact : phosphate, désoxyribose et base azotée.",
        "Le sucre de l'ADN est le désoxyribose, et une protéine n'entre pas dans un nucléotide.",
        "Ce sont des bases azotées : un nucléotide n'est pas réduit à des bases.",
      ],
      revoir: "Les trois constituants d'un nucléotide : phosphate, sucre, base azotée.",
    },
    {
      id: "nucleotide-2",
      enonce: "Quelle structure obtient-on en associant un sucre et une base azotée sans phosphate ?",
      options: ["Un nucléoside.", "Un chromosome.", "Une protéine.", "Une paire de bases."],
      bonne: 0,
      explication: "Un sucre associé à une base azotée, sans groupement phosphate, constitue un nucléoside.",
      retours: [
        "Exact : sucre + base azotée, sans phosphate = nucléoside.",
        "Un chromosome est une structure bien plus grande, formée de chromatine.",
        "Une protéine n'est pas construite à partir de ces constituants.",
        "Une paire de bases associe deux nucléotides complémentaires par liaisons hydrogène.",
      ],
      revoir: "Nucléoside : sucre et base ; nucléotide : sucre, base et phosphate.",
    },
    {
      id: "nucleotide-3",
      enonce: "Quelle différence caractérise le désoxyribose par rapport au ribose ?",
      options: ["Il possède six atomes de carbone.", "Il possède un groupement phosphate supplémentaire.", "Il possède un hydrogène à la place du groupement OH en position 2′.", "Il contient une base thymine."],
      bonne: 2,
      explication: "Le désoxyribose (C₅H₁₀O₄) possède un atome d'hydrogène à la place du groupement OH du ribose (C₅H₁₀O₅) en position 2′.",
      retours: [
        "Ribose et désoxyribose possèdent tous deux cinq atomes de carbone.",
        "Le phosphate est un constituant distinct du sucre.",
        "Exact : un hydrogène remplace le groupement OH en position 2′.",
        "La thymine est une base azotée, pas un constituant du sucre.",
      ],
      revoir: "Désoxyribose et ribose : différence en position 2′ (H ou OH).",
    },
  ],
  helice: [
    {
      id: "helice-1",
      enonce: "Quelle est la base complémentaire de la cytosine ?",
      options: ["L'adénine.", "La thymine.", "La guanine.", "L'uracile."],
      bonne: 2,
      explication: "La cytosine s'apparie à la guanine (paire G-C, trois liaisons hydrogène).",
      retours: [
        "L'adénine s'apparie à la thymine.",
        "La thymine s'apparie à l'adénine.",
        "Exact : la cytosine s'apparie à la guanine.",
        "L'uracile est une base de l'ARN, non de l'ADN.",
      ],
      revoir: "Complémentarité des bases : A-T et G-C.",
    },
    {
      id: "helice-2",
      enonce: "Combien de liaisons hydrogène comporte une paire habituelle G-C ?",
      options: ["Une.", "Deux.", "Trois.", "Quatre."],
      bonne: 2,
      explication: "Une paire G-C comporte trois liaisons hydrogène ; une paire A-T en comporte deux.",
      retours: [
        "Une seule liaison ne correspond à aucune des paires habituelles.",
        "Deux liaisons correspondent à la paire A-T.",
        "Exact : trois liaisons hydrogène pour G-C.",
        "Quatre liaisons ne correspondent à aucune des paires habituelles.",
      ],
      revoir: "Liaisons hydrogène : 2 pour A-T, 3 pour G-C.",
    },
    {
      id: "helice-3",
      enonce: "Que signifie l'antiparallélisme des deux brins ?",
      options: ["Les deux brins sont orientés dans le même sens.", "Les deux brins possèdent des orientations chimiques opposées.", "Les deux brins ne contiennent aucun phosphate.", "Les bases des deux brins sont toutes identiques."],
      bonne: 1,
      explication: "Les deux brins ont des orientations chimiques opposées : l'extrémité 5′ de l'un est en face de l'extrémité 3′ de l'autre.",
      retours: [
        "Ce serait un parallélisme : ici les brins sont orientés en sens opposés.",
        "Exact : orientations chimiques opposées (5′→3′ face à 3′→5′).",
        "Chaque brin possède un squelette sucre-phosphate.",
        "Les bases en vis-à-vis sont complémentaires, pas identiques.",
      ],
      revoir: "Antiparallélisme : orientations 5′→3′ et 3′→5′.",
    },
  ],
  calcul: [
    {
      id: "calcul-1",
      enonce: "Dans un ADN à deux brins complémentaires, l'adénine représente 35 % des bases. Quel est le pourcentage de guanine ?",
      options: ["15 %.", "30 %.", "35 %.", "65 %."],
      bonne: 0,
      explication: "A = T = 35 %. Il reste 30 % pour G et C. Chaque base représente donc 15 %.",
      retours: [
        "Exact : A = T = 35 %, il reste 30 % pour G et C, soit 15 % chacune.",
        "30 % est la part de G et C ensemble, pas celle de la seule guanine.",
        "35 % est le pourcentage de l'adénine (et de la thymine), pas de la guanine.",
        "65 % est le pourcentage de l'ensemble 100 % − 35 % : il faut le répartir et tenir compte de A = T.",
      ],
      revoir: "Relations de Chargaff : A = T, G = C, A + T + G + C = 100 %.",
    },
    {
      id: "calcul-2",
      enonce: "Un fragment d'ADN possède 500 paires de bases. Combien contient-il de nucléotides ?",
      options: ["250.", "500.", "1000.", "1500."],
      bonne: 2,
      explication: "Chaque paire de bases comprend deux nucléotides : N = 2 × 500 = 1000.",
      retours: [
        "250 serait la moitié du nombre de paires : chaque paire contient deux nucléotides.",
        "500 est le nombre de paires de bases, pas de nucléotides.",
        "Exact : N = 2 × Npb = 1000.",
        "1500 ne correspond pas à la relation N = 2 × Npb.",
      ],
      revoir: "Nombre de nucléotides : N = 2 × Npb.",
    },
    {
      id: "calcul-3",
      enonce: "Un ADN entièrement apparié possède 200 paires de bases et 500 liaisons hydrogène. Combien possède-t-il de paires G-C ?",
      options: ["50.", "100.", "150.", "200."],
      bonne: 1,
      explication: "nGC = NH − 2Npb = 500 − 400 = 100.",
      retours: [
        "50 ne vérifie pas nGC = NH − 2Npb.",
        "Exact : nGC = 500 − 2 × 200 = 100.",
        "150 ne vérifie pas nGC = NH − 2Npb.",
        "200 paires G-C donneraient 600 liaisons hydrogène, pas 500.",
      ],
      revoir: "Relation directe : nGC = NH − 2Npb.",
    },
  ],
};

export const toutesLesQuestions = (): QuestionAdn[] => Object.values(QUESTIONS).flat();

export function estBonneReponse(q: QuestionAdn, choix: number | null): boolean {
  return choix !== null && choix === q.bonne;
}

export interface BilanQuiz {
  correctes: number;
  total: number;
  arevoir: string[];
}

/** Bilan d'une série : `reponses[id]` = indice choisi (ou absent). Une question non répondue compte comme à revoir. */
export function bilanQuiz(questions: readonly QuestionAdn[], reponses: Readonly<Record<string, number | undefined>>): BilanQuiz {
  const arevoir: string[] = [];
  let correctes = 0;
  for (const q of questions) {
    if (estBonneReponse(q, reponses[q.id] ?? null)) correctes += 1;
    else arevoir.push(q.revoir);
  }
  return { correctes, total: questions.length, arevoir };
}
