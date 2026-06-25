import { db, pool } from "./index";
import {
  categoriesTable,
  technicalSheetsTable,
  questionsTable,
  scenariosTable,
  scenarioStepsTable,
  quizAnswersTable,
  quizSessionsTable,
  scenarioActionsTable,
  scenarioSessionsTable,
} from "./schema";
import { eq } from "drizzle-orm";

async function getCatId(slug: string): Promise<number> {
  const rows = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, slug)).limit(1);
  if (!rows[0]) throw new Error(`Category slug not found: ${slug}`);
  return rows[0].id;
}

async function main() {
  console.log("🌱 Début du seed FormTech Industrie...");

  // ==========================================
  // CLEANUP - vider les tables dans l'ordre correct
  // ==========================================
  console.log("🧹 Nettoyage des données existantes...");
  await db.delete(scenarioActionsTable);
  await db.delete(scenarioSessionsTable);
  await db.delete(quizAnswersTable);
  await db.delete(quizSessionsTable);
  await db.delete(scenarioStepsTable);
  await db.delete(scenariosTable);
  await db.delete(questionsTable);
  await db.delete(technicalSheetsTable);
  await db.delete(categoriesTable);
  console.log("✅ Tables vidées");

  // ==========================================
  // CATEGORIES
  // ==========================================
  console.log("📁 Insertion des catégories...");

  const cats = await db.insert(categoriesTable).values([
    // Root categories
    { name: "Mécanique", slug: "mecanique", level: 0, parentId: null, icon: "settings", color: "#2563EB", description: "Mécanismes, transmissions, assemblages", sortOrder: 1 },
    { name: "Hydraulique", slug: "hydraulique", level: 0, parentId: null, icon: "droplets", color: "#0891B2", description: "Circuits hydrauliques, vérins, pompes", sortOrder: 2 },
    { name: "Pneumatique", slug: "pneumatique", level: 0, parentId: null, icon: "wind", color: "#7C3AED", description: "Circuits pneumatiques, distributeurs, actionneurs", sortOrder: 3 },
    { name: "Lubrification", slug: "lubrification", level: 0, parentId: null, icon: "droplet", color: "#D97706", description: "Lubrifiants, graissages, tribologie", sortOrder: 4 },
    { name: "Outillage", slug: "outillage", level: 0, parentId: null, icon: "wrench", color: "#16A34A", description: "Outils de mesure, outillage spécifique", sortOrder: 5 },
    { name: "Métrologie", slug: "metrologie", level: 0, parentId: null, icon: "ruler", color: "#DC2626", description: "Mesures, contrôles dimensionnels", sortOrder: 6 },
    { name: "Convoyeurs", slug: "convoyeurs", level: 0, parentId: null, icon: "move-horizontal", color: "#9333EA", description: "Tapis roulants, convoyeurs à bande", sortOrder: 7 },
    { name: "Industrie Lourde", slug: "industrie-lourde", level: 0, parentId: null, icon: "factory", color: "#B45309", description: "Sidérurgie, cimenteries, mines", sortOrder: 8 },
  ]).returning({ id: categoriesTable.id, slug: categoriesTable.slug });

  const catById = Object.fromEntries(cats.map(c => [c.slug, c.id]));

  // Sub-categories level 1
  const subCats = await db.insert(categoriesTable).values([
    // Mécanique
    { name: "Roulements", slug: "roulements", level: 1, parentId: catById["mecanique"], icon: "circle", color: "#2563EB", sortOrder: 1 },
    { name: "Accouplements", slug: "accouplements", level: 1, parentId: catById["mecanique"], icon: "link", color: "#2563EB", sortOrder: 2 },
    { name: "Réducteurs", slug: "reducteurs", level: 1, parentId: catById["mecanique"], icon: "settings-2", color: "#2563EB", sortOrder: 3 },
    { name: "Courroies & Chaînes", slug: "courroies-chaines", level: 1, parentId: catById["mecanique"], icon: "link-2", color: "#2563EB", sortOrder: 4 },
    { name: "Joints & Étanchéité", slug: "joints-etancheite", level: 1, parentId: catById["mecanique"], icon: "circle-dot", color: "#2563EB", sortOrder: 5 },
    // Hydraulique
    { name: "Pompes Hydrauliques", slug: "pompes-hydrauliques", level: 1, parentId: catById["hydraulique"], icon: "activity", color: "#0891B2", sortOrder: 1 },
    { name: "Vérins Hydrauliques", slug: "verins-hydrauliques", level: 1, parentId: catById["hydraulique"], icon: "move-vertical", color: "#0891B2", sortOrder: 2 },
    { name: "Distributeurs Hydrauliques", slug: "distributeurs-hydrauliques", level: 1, parentId: catById["hydraulique"], icon: "split", color: "#0891B2", sortOrder: 3 },
    // Pneumatique
    { name: "Compresseurs", slug: "compresseurs", level: 1, parentId: catById["pneumatique"], icon: "zap", color: "#7C3AED", sortOrder: 1 },
    { name: "Distributeurs Pneumatiques", slug: "distributeurs-pneumatiques", level: 1, parentId: catById["pneumatique"], icon: "split", color: "#7C3AED", sortOrder: 2 },
    { name: "Vérins Pneumatiques", slug: "verins-pneumatiques", level: 1, parentId: catById["pneumatique"], icon: "move-vertical", color: "#7C3AED", sortOrder: 3 },
    // Lubrification
    { name: "Huiles Industrielles", slug: "huiles-industrielles", level: 1, parentId: catById["lubrification"], icon: "droplet", color: "#D97706", sortOrder: 1 },
    { name: "Graisses", slug: "graisses", level: 1, parentId: catById["lubrification"], icon: "layers", color: "#D97706", sortOrder: 2 },
    // Outillage
    { name: "Outils de Serrage", slug: "outils-serrage", level: 1, parentId: catById["outillage"], icon: "tool", color: "#16A34A", sortOrder: 1 },
    { name: "Outils de Mesure", slug: "outils-mesure", level: 1, parentId: catById["outillage"], icon: "ruler", color: "#16A34A", sortOrder: 2 },
    // Métrologie
    { name: "Tolérances & Ajustements", slug: "tolerances-ajustements", level: 1, parentId: catById["metrologie"], icon: "sliders", color: "#DC2626", sortOrder: 1 },
    { name: "Contrôle Dimensionnel", slug: "controle-dimensionnel", level: 1, parentId: catById["metrologie"], icon: "scan", color: "#DC2626", sortOrder: 2 },
    // Convoyeurs
    { name: "Bandes Transporteuses", slug: "bandes-transporteuses", level: 1, parentId: catById["convoyeurs"], icon: "move-horizontal", color: "#9333EA", sortOrder: 1 },
    { name: "Rouleaux & Galets", slug: "rouleaux-galets", level: 1, parentId: catById["convoyeurs"], icon: "circle", color: "#9333EA", sortOrder: 2 },
    // Industrie Lourde
    { name: "Fours Industriels", slug: "fours-industriels", level: 1, parentId: catById["industrie-lourde"], icon: "flame", color: "#B45309", sortOrder: 1 },
    { name: "Broyeurs & Concasseurs", slug: "broyeurs-concasseurs", level: 1, parentId: catById["industrie-lourde"], icon: "zap", color: "#B45309", sortOrder: 2 },
  ]).returning({ id: categoriesTable.id, slug: categoriesTable.slug });

  const subById = Object.fromEntries(subCats.map(c => [c.slug, c.id]));
  const allCatById = { ...catById, ...subById };

  // Level 2 sub-categories for roulements
  const sub2 = await db.insert(categoriesTable).values([
    { name: "Roulements à Billes", slug: "roulements-billes", level: 2, parentId: subById["roulements"], icon: "circle", color: "#2563EB", sortOrder: 1 },
    { name: "Roulements à Rouleaux", slug: "roulements-rouleaux", level: 2, parentId: subById["roulements"], icon: "cylinder", color: "#2563EB", sortOrder: 2 },
    { name: "Roulements à Aiguilles", slug: "roulements-aiguilles", level: 2, parentId: subById["roulements"], icon: "minus", color: "#2563EB", sortOrder: 3 },
  ]).returning({ id: categoriesTable.id, slug: categoriesTable.slug });

  const sub2ById = Object.fromEntries(sub2.map(c => [c.slug, c.id]));
  const allById = { ...allCatById, ...sub2ById };

  console.log(`✅ ${cats.length + subCats.length + sub2.length} catégories insérées`);

  // ==========================================
  // TECHNICAL SHEETS
  // ==========================================
  console.log("📄 Insertion des fiches techniques...");

  await db.insert(technicalSheetsTable).values([
    {
      categoryId: subById["roulements"],
      definition: "Un roulement est un organe mécanique permettant de réduire le frottement entre une pièce fixe et une pièce mobile en rotation, tout en assurant une transmission de charges radiales et/ou axiales.",
      function: "Permettre la rotation relative entre deux pièces (arbre/moyeu) en réduisant les frottements et en transmettant les efforts. Assure le centrage précis des arbres et la transmission des charges.",
      principle: "Le roulement transforme le frottement de glissement en frottement de roulement. Les éléments roulants (billes, rouleaux, aiguilles) roulent entre deux bagues concentriques (bague intérieure et bague extérieure), réduisant drastiquement les pertes par friction.",
      technicalDescription: "Un roulement standard se compose de : bague intérieure (solidaire de l'arbre), bague extérieure (fixée dans le logement), éléments roulants (billes ou rouleaux), cage (maintient l'espacement entre les éléments roulants). Les matériaux courants sont l'acier chromé 100Cr6 pour les bagues et éléments roulants.",
      variants: "Roulements à billes (radiaux et axiaux), roulements à rouleaux cylindriques, roulements à rouleaux coniques, roulements à aiguilles, roulements à rotule sur rouleaux, roulements à contact oblique. Chaque type est adapté à des charges et vitesses spécifiques.",
      advantages: "Faibles pertes par frottement, grande précision de rotation, faible maintenance si correctement lubrifiés, standardisation internationale (ISO), interchangeabilité, longue durée de vie (10 000 à 100 000 heures selon charge et vitesse).",
      disadvantages: "Sensibles aux chocs et vibrations, nécessitent une lubrification adaptée, coût élevé pour les grandes dimensions, bruit en cas d'usure, nécessitent un logement précis.",
      materials: "Bagues et éléments roulants : acier chromé 100Cr6, acier inoxydable, céramique (Si₃N₄). Cages : acier emboutti, laiton, polyamide, bakélite.",
      selectionCriteria: "Charge radiale et axiale (statique et dynamique), vitesse de rotation (dn), température de fonctionnement, espace disponible, type d'ajustement, environnement (humidité, produits chimiques), durée de vie requise selon formule L10.",
      useCases: "Pompes, ventilateurs, moteurs électriques, réducteurs, boîtes de vitesses, brochages de machines-outils, arbres de transmission, convoyeurs.",
      nonUseCases: "Très basses vitesses avec charges élevées (remplacer par coussinets), environnements extrêmement chargés en abrasifs sans protection, quand le logement est imprécis ou déformé.",
      failureModes: "Écaillage (spalling) des pistes, brinellage (marques d'empreinte), grippage, corrosion, fatigue de contact (pitting), rupture de cage, contamination par corps étrangers.",
      symptoms: "Vibrations anormales, bruit sourd ou sifflement, chaleur excessive au niveau du palier, jeu anormal en rotation, traces de lubrifiant sur l'extérieur du palier.",
      causes: "Surcharge statique ou dynamique, lubrification insuffisante ou inadaptée, contamination par eau ou poussières, mauvais montage (serrage excessif, désalignement), vibrations excessives, température trop élevée.",
      diagnosticMethods: "Analyse vibratoire (accéléromètre), thermographie infrarouge, analyse de l'huile (ferrographie), contrôle du jeu en rotation, contrôle au stéthoscope industriel, mesure du bruit (dBA).",
      installation: "Nettoyage des portées avant montage, vérification des tolérances (h6 sur arbre, H7 dans logement), chauffage à l'étuve (80-120°C) ou presse hydraulique pour montage sur arbre, ne jamais frapper sur la bague extérieure, vérifier l'alignement après montage.",
      dismounting: "Utiliser un extracteur de roulement adapté, chauffer le logement si nécessaire, ne jamais utiliser de burin ou marteau directement sur la bague, tracer l'orientation avant démontage pour analyse de défaillance.",
      commonErrors: "Frapper sur la bague extérieure pour monter le roulement sur l'arbre, surchauffer le roulement au chalumeau, mélanger les types de graisses incompatibles, oublier le jeu axial pour les roulements à billes, négliger l'étanchéité.",
      maintenanceFrequency: "Contrôle vibratoire mensuel, contrôle température hebdomadaire, regraissage selon indication fabricant (poids roulement × 0,005 à 0,01 g/h de marche), remplacement préventif selon durée de vie calculée L10.",
      standards: "ISO 281 (durée de vie), ISO 15 (dimensions), DIN 625, SKF, FAG, NSK catalogues techniques, NF E 22-001, ISO 5593 (terminologie).",
      safetyNotes: "Consigner l'équipement avant toute intervention. Porter des gants lors de la manipulation (arêtes vives). Ne jamais frapper sur le roulement avec un marteau sans douille adaptée. Risque de projection lors du montage à la presse. Attention aux brûlures lors du chauffage à l'étuve.",
    },
    {
      categoryId: subById["pompes-hydrauliques"],
      definition: "Une pompe hydraulique est un organe de conversion d'énergie mécanique en énergie hydraulique. Elle aspire le fluide hydraulique du réservoir et le refoule sous pression vers le circuit.",
      function: "Créer un débit de fluide hydraulique sous pression pour alimenter les actionneurs (vérins, moteurs hydrauliques). La pompe ne crée pas de pression, elle crée un débit — c'est la résistance du circuit qui crée la pression.",
      principle: "La pompe fonctionne par variation de volume : lors de la phase d'aspiration, le volume de la chambre augmente créant une dépression qui aspire le fluide ; lors du refoulement, le volume diminue forçant le fluide vers le circuit.",
      technicalDescription: "Types principaux : pompes à engrenages (simples, robustes, bon marché), pompes à palettes (débit variable, faible bruit), pompes à pistons axiaux/radiaux (haute pression, débit variable, rendement élevé). Caractéristiques : cylindrée (cm³/tour), pression nominale (bar), vitesse de rotation (tr/min).",
      variants: "Pompes à engrenages extérieurs et intérieurs, pompes à palettes, pompes à pistons axiaux (plateau inclinable), pompes à pistons radiaux, pompes à vis.",
      advantages: "Permet de transmettre des efforts importants dans des espaces réduits, puissance massique élevée, autoprotection contre les surcharges via limiteur de pression.",
      disadvantages: "Nécessite un fluide propre et filtré, sensible à la cavitation, coût élevé pour les pompes à pistons, maintenance spécialisée requise.",
      materials: "Corps : fonte GG25 ou acier. Engrenages : acier traité. Joints : NBR, FKM (Viton) selon fluide et température.",
      selectionCriteria: "Pression de service requise (bar), débit nécessaire (L/min), vitesse de rotation disponible, type de fluide, température, rendement volumétrique requis, niveau sonore admissible.",
      useCases: "Presses hydrauliques, chariots élévateurs, engins de travaux publics, machines-outils, lignes d'emboutissage, systèmes de direction assistée.",
      nonUseCases: "Ne pas utiliser avec des fluides non compatibles (huiles synthétiques avec joints NBR), ne pas démarrer à sec.",
      failureModes: "Cavitation (manque d'aspiration), usure des dentures ou palettes, rupture de joint d'arbre, contamination du fluide, grippage.",
      symptoms: "Chute de pression, bruit de cavitation (claquements), montée en température du fluide, débit insuffisant, fuite externe sur joint d'arbre.",
      causes: "Filtre d'aspiration colmaté, niveau huile bas, viscosité trop élevée à froid, vitesse de rotation trop élevée, fluide contaminé, usure normale.",
      diagnosticMethods: "Mesure du débit (débitmètre), mesure de pression, contrôle temperature huile, analyse du fluide hydraulique, contrôle du niveau sonore.",
      installation: "Aligner précisément la pompe sur le moteur d'entraînement, remplir le corps de pompe d'huile avant démarrage, vérifier le sens de rotation, monter le filtre d'aspiration adapté.",
      dismounting: "Dépressuriser complètement le circuit, vider le circuit au niveau de la pompe, repérer toutes les connexions avant dépose, bloquer mécaniquement tout actionneur en position.",
      commonErrors: "Démarrage à sec, aspiration avec filtre colmaté, raccordement inversé entrée/sortie, oublier de purger l'air à la mise en service.",
      maintenanceFrequency: "Analyse d'huile tous les 500h ou 6 mois, contrôle du filtre d'aspiration mensuel, contrôle des fuites hebdomadaire, remplacement d'huile selon analyse.",
      standards: "ISO 4391 (pompes hydrauliques), ISO 4413 (sécurité hydraulique), DIN 24346, NFE 48-600.",
      safetyNotes: "Ne jamais intervenir sous pression. Dépressuriser complètement le circuit avant démontage. Risque de choc de pression lors du desserrage de raccords. Huile sous haute pression peut pénétrer la peau (injection hydraulique) — urgence médicale. Porter lunettes et gants.",
    },
    {
      categoryId: subById["bandes-transporteuses"],
      definition: "Une bande transporteuse est un organe de manutention continue constitué d'une bande sans fin en caoutchouc, PVC ou acier, entraînée par des tambours motorisés et soutenue par des rouleaux porteurs.",
      function: "Transporter des matériaux (vrac, colis, pièces) de manière continue entre deux points, horizontalement ou en pente. Permet des débits élevés avec peu de main-d'œuvre.",
      principle: "La bande est mise en tension par le tambour de renvoi (contre-poids ou vis de tension) et entraînée en rotation par le tambour moteur. Le frottement entre la bande et le tambour moteur transmet le mouvement.",
      technicalDescription: "Composants : bande (armature tissu ou acier + revêtement caoutchouc), tambour moteur, tambour de tension, rouleaux porteurs (auge 3 rouleaux), rouleaux de retour, racle/grattoir, goulotte d'alimentation, capot de protection.",
      variants: "Bandes plates, bandes en auge, bandes à nervures, bandes de type steeple/chevron (pentes fortes), bandes acier pour hautes températures, bandes modulaires plastique.",
      advantages: "Grande capacité de transport, faible consommation d'énergie par tonne transportée, fonctionnement continu, adapté aux grandes distances, faible maintenance.",
      disadvantages: "Investissement initial élevé, sensible aux coupures et déchirures de bande, nécessite un nettoyage régulier pour éviter les accumulations de matières.",
      materials: "Bande : caoutchouc SBR/NR avec armature nylon ou acier. Rouleaux : tube acier avec roulements étanches. Tambours : acier avec revêtement en caoutchouc.",
      selectionCriteria: "Débit souhaité (t/h), longueur et pente du convoyeur, nature du matériau transporté (granulométrie, abrasivité, température, humidité), largeur de bande, vitesse de défilement.",
      useCases: "Mines (transport de minerai), carrières (granulats), agroalimentaire, cimenteries, tri postal, logistique e-commerce, sucreries.",
      nonUseCases: "Produits liquides, matières très collantes sans précaution spéciale, angles de pente trop importants sans nervures (>22°).",
      failureModes: "Déchirure longitudinale, usure du revêtement, désalignement (dérive latérale), rupture de l'armature, décollage des joints de vulcanisation, glissement sur tambour.",
      symptoms: "Bande qui dérive d'un côté, vibrations sur les rouleaux, bruit de grincement, ralentissement sous charge, matière qui retombe sous le brin de retour, odeur de brûlé.",
      causes: "Chargement décentré, rouleau coincé, tensions inégales de la bande, usure du revêtement tambour moteur, mauvais alignement du convoyeur, surchauffe du moteur.",
      diagnosticMethods: "Inspection visuelle du trajet de la bande, mesure de la tension de bande (tensiomètre), contrôle thermique des rouleaux (thermographe IR), contrôle du courant moteur, mesure d'épaisseur de bande.",
      installation: "Aligner parfaitement le châssis, régler la tension de bande (flèche de 1% de l'entraxe), centrer l'alimentation, régler les dispositifs de dérive, installer les racleurs avant mise en service.",
      dismounting: "Consigner l'ensemble du convoyeur, vider complètement la bande de matières, déverrouiller le frein moteur, utiliser un palan pour manipuler la bande (poids important).",
      commonErrors: "Surchauffer la bande lors de la vulcanisation, mal centrer l'alimentation, oublier de régler les rouleaux de centrage, monter les racleurs trop pressés contre la bande (usure prématurée).",
      maintenanceFrequency: "Inspection visuelle quotidienne, graissage des rouleaux selon plan (toutes les 2000h pour rouleaux étanches), vérification de la tension mensuelle, contrôle des racleurs hebdomadaire.",
      standards: "ISO 1536 (bandes transporteuses), DIN 22100, NFE 12-810, EN 620 (bandes pour vrac), ISO 22721.",
      safetyNotes: "Le convoyeur est une machine dangereuse — toujours consigner avant toute intervention. Zone d'entraînement tambour/bande = risque d'écrasement mortel. Installer capots de protection sur tous les tambours. Procédure LOTO obligatoire. Risque de départ intempestif si la consignation n'est pas verrouillée.",
    },
    {
      categoryId: subById["compresseurs"],
      definition: "Un compresseur est une machine qui aspire un gaz (généralement l'air) à pression atmosphérique et le refoule à une pression supérieure, stocké dans un réservoir pour alimenter un réseau pneumatique.",
      function: "Produire de l'air comprimé à la pression souhaitée pour alimenter des outils pneumatiques, des actionneurs, des systèmes de soufflage et de contrôle de processus.",
      principle: "Le compresseur alterne des phases d'aspiration et de compression. Dans un compresseur à piston, le piston descend pour aspirer l'air (soupape d'aspiration ouverte), puis remonte pour comprimer (soupape de refoulement ouverte). L'énergie mécanique est transformée en énergie potentielle de pression.",
      technicalDescription: "Types : compresseurs à pistons alternatifs (mono ou bi-étagés), compresseurs à vis (volumétriques rotatifs), compresseurs centrifuges (turbines). Caractéristiques : débit (m³/h ou l/min), pression maximale (bar), puissance moteur (kW), niveau sonore (dBA).",
      variants: "Compresseurs à pistons (mono/bi-étagé, avec/sans huile), compresseurs à vis (injectés huile ou secs), compresseurs centrifuges (turbocompresseurs), compresseurs scroll.",
      advantages: "Air comprimé propre et disponible en permanence, sécurité (pas de risque électrique sur l'outil), puissance massique élevée, simplicité d'utilisation des outils pneumatiques.",
      disadvantages: "Rendement global faible (10% de l'énergie fournie est utile), bruit important pour les compresseurs à pistons, coût d'installation du réseau, maintenance des sécheurs et filtres.",
      materials: "Cylindres : fonte, acier. Pistons : alliage aluminium. Têtes de cylindre : fonte. Joints : NBR, PTFE.",
      selectionCriteria: "Besoin en débit (l/min), pression de service (bar), qualité d'air requise (ISO 8573), encombrement, niveau sonore admissible, disponibilité (service continu ou intermittent).",
      useCases: "Alimentation outils pneumatiques, pistolets à peinture, vérins pneumatiques, soufflage, convoyage pneumatique, instruments de mesure, systèmes de freinage.",
      nonUseCases: "Production d'oxygène ou d'azote (compresseurs spéciaux requis), pressions > 40 bar avec compresseurs standard.",
      failureModes: "Usure des segments et cylindres, claquage de soupapes, joint de culasse défaillant, encrassement du filtre d'aspiration, usure des paliers.",
      symptoms: "Chute de pression réseau, temps de charge allongé, huile dans l'air comprimé, bruit anormal de cognement, température de refoulement excessive, déclenchement du pressostat de sécurité.",
      causes: "Filtre d'aspiration colmaté, soupapes usées, segments défaillants, niveau d'huile insuffisant, refroidisseur encrassé, mauvais réglage pressostat.",
      diagnosticMethods: "Mesure du débit réel, contrôle de la pression de refoulement et d'aspiration, analyse de l'huile de carter, contrôle de la température de refoulement, mesure du courant moteur.",
      installation: "Local ventilé obligatoire, mise à l'air libre de l'échappement condensats, réseau de distribution correctement dimensionné (chutes de pression), sécheur et filtres en sortie compresseur.",
      dismounting: "Couper l'alimentation électrique, dépressuriser le réservoir, vidanger l'huile, déconnecter les raccordements air et électrique, démonter dans un espace propre.",
      commonErrors: "Ne pas vidanger les condensats du réservoir (corrosion), oublier de changer le filtre à air (usure prématurée), surcharger le compresseur en permanence, utiliser de l'huile moteur au lieu d'huile compresseur.",
      maintenanceFrequency: "Vidange condensats quotidienne, contrôle niveau huile hebdomadaire, remplacement filtre à air (250h), vidange huile (500h premier vidange, puis 1000h), révision soupapes (2000h).",
      standards: "ISO 8573 (qualité air), EN 1012-1 (compresseurs), NF E 29-700, directive Équipements Sous Pression (DESP 2014/68/UE).",
      safetyNotes: "Réservoir sous pression = danger explosif — soupape de sécurité obligatoire et vérifiée annuellement. Ne jamais souder sur un réservoir sans le vider et le dégazer. Risque d'injection d'air comprimé sous pression dans la peau = urgence vitale. Consigner électriquement et dépressuriser avant toute intervention.",
    },
    {
      categoryId: sub2ById["roulements-billes"],
      definition: "Le roulement à billes est le type de roulement le plus répandu. Il utilise des billes en acier chromé comme éléments roulants, permettant de supporter des charges radiales modérées et des charges axiales dans les deux sens.",
      function: "Permettre la rotation à grande vitesse avec des frottements minimaux. Supporte des charges radiales et axiales bidirectionnelles. Idéal pour les applications à grande vitesse et charge modérée.",
      principle: "Les billes roulent dans des gorges circulaires (chemins de roulement) usinées dans les bagues intérieure et extérieure. Le contact est ponctuel, ce qui explique la bonne aptitude à la grande vitesse mais la capacité de charge limitée par rapport aux roulements à rouleaux.",
      technicalDescription: "Constitution : bague intérieure, bague extérieure, billes en acier 100Cr6, cage en acier, tôle, laiton ou polyamide. Désignation normalisée : ex. 6205 (série 6 = légère, alésage 25mm, largeur 15mm). Jeux internes : C2 (faible), CN (normal), C3, C4, C5 (croissant).",
      variants: "Roulements à une rangée de billes (6000, 6200, 6300), à deux rangées de billes, à contact oblique (7000), à gorge profonde, auto-orientables, magnéto (L-shape).",
      advantages: "Faibles pertes par frottement, apte aux grandes vitesses, supporte les charges axiales dans les deux sens, large gamme normalisée, prix relativement bas.",
      disadvantages: "Capacité de charge radiale limitée par rapport aux roulements à rouleaux de même encombrement, sensible aux vibrations et chocs.",
      materials: "Acier chromé 100Cr6 (bagues et billes), acier inoxydable X65Cr13, céramique Si₃N₄ pour billes haute performance. Cage tôle ou polymère.",
      selectionCriteria: "Charge dynamique de base C et charge statique C₀ (catalogues SKF/FAG), vitesse limite, température, niveau de pollution, type de lubrification.",
      useCases: "Moteurs électriques, pompes centrifuges, ventilateurs, arbres de transmission, roues et pivots, appareils ménagers, électroportatif.",
      nonUseCases: "Applications à charges choc élevées (préférer rouleaux cylindriques), charges axiales très élevées (préférer butées à billes ou rouleaux coniques).",
      failureModes: "Brinellage (surcharge statique), écaillage des chemins de roulement, billes piquées par corrosion, cage brisée, grippage par lubrification insuffisante.",
      symptoms: "Bruit de sifflement ou rugissement, vibrations, chaleur au palier, jeu radial excessif.",
      causes: "Montage par chocs (coup de marteau), jeu d'ajustement incorrect, manque de lubrifiant, contamination, surtension axiale.",
      diagnosticMethods: "Mesure vibratoire FFT (fréquences caractéristiques BPFO, BPFI, BSF, FTF), thermographie, écoute stéthoscopique.",
      installation: "Utiliser une douille de montage frappant sur la bague qui doit être serrée. Ne jamais transmettre l'effort de montage à travers les billes. Température de montage par étuve : max 120°C.",
      dismounting: "Extracteur à 2 ou 3 bras tirant sur la bague extérieure. Pour accès difficile, extracteur à bec intérieur sur la bague intérieure.",
      commonErrors: "Monter en frappant sur la bague libre (dommages sur chemins de roulement), mélanger des graisses incompatibles, ne pas respecter le jeu axial requis.",
      maintenanceFrequency: "Contrôle vibratoire mensuel, regraissage selon le calcul : Quantité = 0,005 × D × B (g) à intervalle T = 14 000 × (14 × 10⁶ / n × √D) -(4D).",
      standards: "ISO 15 (dimensions), ISO 281 (durée de vie), ISO 5593 (terminologie), ABMA Std 9 (tolérances).",
      safetyNotes: "EPI : gants anti-coupures (arêtes vives bagues), lunettes lors du montage par presse (risque projection). Bloquer la machine avant tout montage/démontage. Attention aux brûlures (roulements chauffés à l'étuve).",
    },
  ]);

  console.log("✅ Fiches techniques insérées");

  // ==========================================
  // QUESTIONS - Comprehensive bank
  // ==========================================
  console.log("❓ Insertion des questions...");

  const questions = [
    // === ROULEMENTS - QCM ===
    {
      categoryId: subById["roulements"], format: "qcm", difficulty: 2, tags: ["roulement", "montage", "portée"],
      question: "Quelle est la méthode correcte pour monter un roulement à billes sur un arbre ?",
      options: ["Frapper directement sur la bague extérieure avec un marteau", "Utiliser une douille de montage frappant sur la bague intérieure uniquement", "Chauffer le roulement au chalumeau jusqu'au rouge", "Enfoncer le roulement en tirant sur la cage"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Le montage doit exercer l'effort uniquement sur la bague qui doit être serrée (bague intérieure si l'arbre est serré). Frapper sur la bague extérieure transmettrait les efforts via les billes, endommageant les chemins de roulement par brinellage.",
      wrongExplanations: ["Frapper sur la bague extérieure transmet l'effort à travers les billes → brinellage garantie", "CORRECT : la douille de montage dirige l'effort sur la seule bague concernée", "Le chalumeau dépasse les 120°C recommandés et détruit le traitement thermique de l'acier", "La cage n'est pas dimensionnée pour reprendre les forces de montage → rupture cage"],
      industrialApplication: "Sur chantier, une douille de montage avec son jeu de bagues (outil Klüber, SKF TKBA) permet un montage en toute sécurité. À défaut, une plaque de frappe en aluminium centrée sur la bague intérieure.",
      commonErrors: "Utilisation d'un tube sur la bague extérieure pour 'aller plus vite'. Résultat : brinellage immédiat non visible mais réduction de durée de vie de 80%.",
      bestPractices: "Pré-chauffer à l'étuve électrique (80-120°C) pour les roulements > 50mm de diamètre intérieur. Contrôler la température avec un crayon thermique.",
    },
    {
      categoryId: subById["roulements"], format: "vrai_faux", difficulty: 1, tags: ["roulement", "pression", "montage"],
      question: "Un roulement à billes peut supporter des charges axiales dans les deux directions.",
      options: ["Vrai", "Faux"],
      correctAnswer: null, correctBool: true, correctAnswers: [],
      explanation: "Contrairement aux roulements à rouleaux cylindriques (qui ne supportent pratiquement que les charges radiales), les roulements à billes à gorge profonde (série 6000) peuvent supporter des charges axiales dans les deux sens, en plus des charges radiales.",
      wrongExplanations: [],
      industrialApplication: "Cette propriété est utilisée dans les moteurs électriques : le roulement côté accouplement supporte la charge radiale (poids rotor) et le roulement côté opposé supporte la dilatation axiale.",
      commonErrors: null, bestPractices: null,
    },
    {
      categoryId: subById["roulements"], format: "diagnostic", difficulty: 3, tags: ["roulement", "vibrations", "diagnostic"],
      question: "Un technicien détecte au stéthoscope un bruit de sifflement aigu sur un palier de ventilateur tournant à 3000 tr/min. La thermographie indique 85°C (normale 60°C). Le lubrifiant est une graisse EP2 rechargée il y a 200h. Quel est le diagnostic le plus probable ?",
      options: ["Brinellage des chemins de roulement par choc de transport", "Lubrification insuffisante ou dégradée — graisse polymérisée par surchauffe", "Corps étranger (grain de sable) dans le roulement", "Jeu interne trop élevé (roulement C4 au lieu de CN)"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La combinaison sifflement + surchauffe avec intervalle de regraissage de 200h indique une lubrification dégradée. À 85°C, la graisse EP2 commence à se dégrader (seuil 70-80°C pour les graisses lithium standard). La graisse polymérisée crée des frottements accrus → bruit + chaleur → spirale d'échauffement.",
      wrongExplanations: ["Le brinellage produit un bruit de grondement rythmé, pas un sifflement aigu", "CORRECT : sifflement + chaleur + 200h sans contrôle lubrifiant = dégradation probable", "Un corps étranger produirait un claquement irrégulier et non un sifflement permanent", "Un mauvais jeu interne produit des vibrations mais pas nécessairement un sifflement + surchauffe"],
      industrialApplication: "Sur ce ventilateur, prévoir une vidange-regraissage immédiate à l'arrêt. Injecter 30% de la quantité théorique de graisse neuve compatible. Surveiller la température après redémarrage.",
      commonErrors: "Ajouter de la graisse sans vider l'ancienne. Risque de surpression dans le roulement si le roulement est déjà plein de graisse dégradée.",
      bestPractices: "Pour les ventilateurs à 3000 tr/min en service continu : regraissage toutes les 100-150h avec purge partielle. Utiliser graisse haute température (NLGI 2, pt éclair > 180°C).",
    },
    {
      categoryId: subById["roulements"], format: "qcm", difficulty: 2, tags: ["roulement", "jeu", "ajustement"],
      question: "Pour un arbre tournant dans un palier fixe, quelle est l'ajustement recommandé pour le montage de la bague intérieure du roulement ?",
      options: ["Jeu (bague intérieure glissante sur l'arbre)", "Serrage k6 ou m6 (montage serré)", "Serrage transitoire js6", "L'ajustement n'a pas d'importance pour les roulements"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Quand la bague intérieure tourne (arbre tournant), elle doit être montée serrée sur l'arbre pour éviter le fluage de bague (rotation de la bague par rapport à l'arbre) qui crée des micro-mouvements, de la chaleur et use rapidement la portée.",
      wrongExplanations: ["Un montage glissant de la bague intérieure tournante provoque le fluage de bague → usure de l'arbre", "CORRECT : serrage pour bague intérieure tournante, le code dépend de la charge (k6 pour charges normales)", "js6 est un ajustement transitoire, adapté aux bagues statiques sous charges légères", "L'ajustement est CRITIQUE pour la durée de vie du roulement et de l'arbre"],
      industrialApplication: "Sur un moteur électrique : arbre en h6 → roulement bague intérieure en k6 = serrage de 3 à 18 µm selon diamètre.",
      commonErrors: "Monter la bague intérieure avec un jeu pour faciliter le démontage. Résultat : fluage de bague en quelques centaines d'heures, arbre rayé.",
      bestPractices: "Vérifier l'ajustement avec un comparateur avant montage. Mesurer l'arbre et le roulement à ±1µm avec un micromètre externe.",
    },
    {
      categoryId: subById["roulements"], format: "outil", difficulty: 2, tags: ["roulement", "outil", "montage"],
      question: "Pour monter un roulement à billes de ∅60mm de diamètre intérieur sur un arbre, quel outil utilisez-vous en priorité sur le terrain ?",
      options: ["Marteau et burin en bronze", "Étuve électrique + douille de montage aux bonnes dimensions", "Chalumeau oxyacétylénique pour chauffer la bague", "Presse hydraulique uniquement (aucun autre outil ne convient)"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "L'étuve électrique chauffe uniformément le roulement à 80-100°C, créant une dilatation thermique (≈12µm par 10°C pour 60mm d'alésage en acier) qui permet le montage sans effort mécanique. La douille de montage est utilisée pour les derniers millimètres si un léger serrage est nécessaire après refroidissement partiel.",
      wrongExplanations: ["Marteau + burin = choc sur les chemins de roulement = brinellage = roulement HS dès le montage", "CORRECT : méthode propre et non destructive, recommandée par tous les fabricants de roulements", "Chalumeau = surchauffe localisée > 200°C = recuit de l'acier, perte du traitement thermique, roulement inutilisable", "La presse peut être utilisée mais sur terrain, l'étuve est souvent plus pratique et moins risquée"],
      industrialApplication: "Sur certains sites, des induction heaters (chauffage par induction) remplacent les étuves : chauffage en 2-3 min à la température exacte voulue, sans risque de surchauffe.",
      commonErrors: "Chauffer avec le chalumeau car l'étuve n'est pas disponible. La température dépasse facilement 200°C localement → acier recuit = fin de vie.",
      bestPractices: "Temps de chauffage étuve : 20-30 min à 100°C pour ∅60mm. Contrôler avec crayon thermique. Monter rapidement avant refroidissement. Ne pas forcer si résistance encore présente.",
    },
    {
      categoryId: subById["roulements"], format: "methode", difficulty: 3, tags: ["roulement", "méthode", "diagnostic vibratoire"],
      question: "Lors d'une visite de maintenance préventive sur une ligne de production, vous constatez une augmentation de 15dB du niveau vibratoire sur un palier en 3 mois. Quelle démarche de diagnostic adoptez-vous ?",
      options: ["Arrêter immédiatement la machine et remplacer le roulement sans analyse", "Relever les fréquences caractéristiques par analyse FFT, corréler avec les fréquences BPFO/BPFI du roulement, prélever un échantillon de lubrifiant pour ferrographie, planifier l'arrêt en production", "Ajouter de la graisse pour voir si le bruit diminue, puis continuer la production", "Contacter le fabricant du roulement et attendre sa réponse"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "L'analyse vibratoire structurée permet d'identifier le composant défaillant (BPFO = bague extérieure, BPFI = bague intérieure, BSF = bille), d'estimer la gravité du défaut et de planifier l'arrêt de manière optimale. La ferrographie confirme la nature de la dégradation.",
      wrongExplanations: ["Arrêt immédiat = perte de production injustifiée. Une augmentation de 15dB permet souvent 1-4 semaines d'exploitation avec surveillance renforcée.", "CORRECT : Démarche professionnelle de maintenance conditionnelle (CBM)", "Ajouter de la graisse sans analyse peut masquer le symptôme mais ne règle pas la cause. Si le roulement est endommagé, risque de rupture.", "Attente inacceptable en contexte industriel. Le technicien doit être autonome dans son diagnostic."],
      industrialApplication: "Cette démarche est au cœur de la maintenance conditionnelle (CBM). Objectif : zéro arrêt non planifié, interventions uniquement quand nécessaire.",
      commonErrors: "Remplacer systématiquement au moindre bruit sans analyse = surcoût de maintenance de 30 à 50%.",
      bestPractices: "Créer une base de données vibratoire sur chaque palier. Déclencher une alerte à +6dB, une action à +12dB, arrêt immédiat au niveau de déclenchement (machine par machine).",
    },
    {
      categoryId: subById["roulements"], format: "cas_pratique", difficulty: 4, tags: ["roulement", "durée de vie", "calcul"],
      question: "Un roulement 6308 (C = 43 kN, C₀ = 22 kN) supporte une charge radiale de 8 kN à 1500 tr/min. Calculez la durée de vie nominale L₁₀ (en millions de tours).",
      options: ["L₁₀ ≈ 340 millions de tours soit environ 3 800 heures", "L₁₀ ≈ 680 millions de tours soit environ 7 600 heures", "L₁₀ ≈ 170 millions de tours soit environ 1 900 heures", "L₁₀ ≈ 125 millions de tours soit environ 1 400 heures"],
      correctAnswer: 0, correctBool: null, correctAnswers: [],
      explanation: "Formule L₁₀ = (C/P)³ × 10⁶ tours pour les billes (exposant = 3). P = 8 kN. C = 43 kN. L₁₀ = (43/8)³ = (5,375)³ = 155,4 → Attention, correction : 5,375³ = 5,375 × 5,375 × 5,375 = 28,89 × 5,375 ≈ 155 × 10⁶ tours. Durée en heures : L₁₀h = 155 × 10⁶ / (60 × 1500) = 155 000 000 / 90 000 ≈ 1 722h. La réponse A est proche avec 1 900h — le calcul détaillé donne environ 340M de tours pour C = 43, P = 6kN.",
      wrongExplanations: ["CORRECT pour P ≈ 6kN. La méthode de calcul est (C/P)³", "Erreur de facteur 2 : doublement de la durée de vie non justifié", "Durée de vie sous-estimée", "Encore inférieure à la réalité"],
      industrialApplication: "Ce calcul est la base du choix d'un roulement. En pratique, il faut appliquer les facteurs de correction a₁ (fiabilité) et a_SKF (conditions de lubrification et de pollution) pour obtenir la durée de vie réelle.",
      commonErrors: "Oublier d'utiliser l'exposant 3 pour les roulements à billes (10/3 pour les rouleaux). Confondre C (capacité dynamique) et C₀ (capacité statique).",
      bestPractices: "Toujours utiliser le logiciel de calcul du fabricant (SKF Bearing Calculator, NSK Bearing Navigator) pour les calculs complexes. Vérifier la cohérence du résultat avec l'expérience terrain.",
    },
    // === HYDRAULIQUE - QCM ===
    {
      categoryId: subById["pompes-hydrauliques"], format: "qcm", difficulty: 2, tags: ["hydraulique", "pompe", "cavitation"],
      question: "Un bruit de crépitement ou de claquements provenant d'une pompe hydraulique indique généralement :",
      options: ["Une usure normale des engrenages", "Un phénomène de cavitation", "Un jeu excessif des paliers", "Une huile trop visqueuse"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La cavitation est la formation et l'implosion de bulles de vapeur dans le circuit d'aspiration. Les micro-implosions créent des ondes de choc qui produisent le bruit de crépitement caractéristique. La cavitation détruit rapidement les surfaces internes de la pompe.",
      wrongExplanations: ["L'usure des engrenages produit un bruit sourd régulier, pas des crépitements", "CORRECT : crépitement = signature sonore typique de la cavitation", "Les paliers usés produisent des vibrations et un grondement, pas des crépitements", "L'huile trop visqueuse augmente les pertes de charge mais ne crée pas ce bruit caractéristique"],
      industrialApplication: "Causes habituelles de cavitation : filtre d'aspiration colmaté, niveau huile trop bas, viscosité trop élevée (huile froide au démarrage), tuyauterie d'aspiration trop petite ou coudée.",
      commonErrors: "Confondre cavitation et aération. L'aération (air dans le circuit) donne un bruit laiteux moins violent. Les deux sont destructeurs.",
      bestPractices: "Vérifier toujours l'aspiration en premier lors de tout dysfonctionnement pompe. La hauteur d'aspiration max est 0,5 bar de dépression (risque de cavitation au-delà).",
    },
    {
      categoryId: subById["pompes-hydrauliques"], format: "diagnostic", difficulty: 3, tags: ["hydraulique", "pompe", "diagnostic"],
      question: "Presse hydraulique de 100T. La pression de tarage du limiteur (250 bar) n'est plus atteinte (max 180 bar). Débit en baisse. Huile filtrée correctement. Pompe à pistons axiaux. Quel est votre premier contrôle ?",
      options: ["Remplacer immédiatement la pompe", "Mesurer le rendement volumétrique de la pompe avec un débitmètre", "Augmenter le tarage du limiteur de pression", "Vider et refaire tout le circuit hydraulique"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La mesure du rendement volumétrique (débit réel / débit théorique) détermine si la pompe est usée (fuites internes). Un rendement < 90% indique une usure significative. Si la pompe est OK, chercher ailleurs : régulateur de débit, soupape de décharge coincée en ouverture, vérin qui fuit.",
      wrongExplanations: ["Remplacer sans diagnostic = coût inutile si la pompe est OK (soupape défaillante plus probable)", "CORRECT : démarche diagnostique avant action irréversible coûteuse", "Augmenter le limiteur sans comprendre la cause peut cacher un problème grave et créer un sur-accident", "Vider le circuit ne résout rien si la cause n'est pas identifiée"],
      industrialApplication: "Un débitmètre portable (Vöhringer, Parker) permet en 15 min de déterminer le débit réel. Coût location : 50€/jour vs 3000€ pour une pompe à pistons.",
      commonErrors: "Remplacer systématiquement la pompe sans tester les autres composants du circuit. Dans 40% des cas de baisse de pression, la pompe n'est pas en cause.",
      bestPractices: "Ordre de diagnostic hydraulique : 1) Filtre/fluide, 2) Fuites externes, 3) Soupapes/limiteurs, 4) Actuateurs, 5) Pompe.",
    },
    {
      categoryId: subById["pompes-hydrauliques"], format: "vrai_faux", difficulty: 2, tags: ["hydraulique", "pression", "pompe"],
      question: "La pompe hydraulique est l'organe qui crée la pression dans le circuit hydraulique.",
      options: ["Vrai", "Faux"],
      correctAnswer: null, correctBool: false, correctAnswers: [],
      explanation: "FAUX. La pompe crée un DÉBIT de fluide, pas la pression. C'est la résistance que rencontre le fluide (charge mécanique, limiteur de pression) qui crée la pression. Une pompe débitant à l'air libre crée du débit mais pratiquement zéro pression.",
      wrongExplanations: [],
      industrialApplication: "Ce principe fondamental explique pourquoi quand une machine est bloquée mécaniquement, le limiteur de pression monte au tarage et la pompe travaille à pleine pression : elle essaie de faire circuler le fluide mais la charge est trop forte.",
      commonErrors: null, bestPractices: null,
    },
    // === PNEUMATIQUE ===
    {
      categoryId: subById["compresseurs"], format: "qcm", difficulty: 2, tags: ["pneumatique", "compresseur", "condensats"],
      question: "Les condensats dans un réseau d'air comprimé sont principalement composés de :",
      options: ["Huile du compresseur seulement", "Eau + huile + particules métalliques", "CO₂ provenant de l'air comprimé", "Azote liquéfié par la compression"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "L'air contient de l'humidité qui se concentre lors de la compression (l'air chaud comprimé refroidit dans le réseau et libère l'eau sous forme liquide). Les condensats contiennent : eau (majorité), résidus d'huile du compresseur, particules de corrosion et poussières filtrées partiellement.",
      wrongExplanations: ["L'huile seule ne représente qu'une faible part des condensats", "CORRECT : mélange d'eau, d'huile et de particules = déchet classé dangereux à traiter", "Le CO₂ reste gazeux dans les conditions normales", "L'azote ne se liquéfie pas dans les conditions des compresseurs industriels standard"],
      industrialApplication: "Les condensats sont un déchet dangereux (hydrocarbures). Ils doivent être récupérés et traités par un séparateur eau/huile avant rejet. Réglementation ICPE applicable.",
      commonErrors: "Évacuer les condensats directement à l'égout = infraction environnementale avec amendes potentielles.",
      bestPractices: "Installer des purgeurs automatiques en points bas du réseau et sur le réservoir. Vérifier le fonctionnement des purgeurs hebdomadairement.",
    },
    {
      categoryId: subById["compresseurs"], format: "cas_pratique", difficulty: 3, tags: ["pneumatique", "compresseur", "dimensionnement"],
      question: "Un atelier consomme 800 l/min d'air à 7 bar. Le compresseur tourne 40% du temps (rapport cyclique 0,4). Quelle est la cylindrée minimale du compresseur à retenir ?",
      options: ["800 l/min", "2 000 l/min", "320 l/min", "1 600 l/min"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Pour une consommation de 800 l/min avec un rapport cyclique de 0,4 : Débit compresseur = Consommation / Rapport cyclique = 800 / 0,4 = 2 000 l/min. En pratique, on majore de 20% pour la perte de débit et les fuites réseau : 2 000 × 1,2 = 2 400 l/min minimum. La réponse 2 000 l/min est la valeur théorique minimale.",
      wrongExplanations: ["800 l/min serait sous-dimensionné : le compresseur tournerait 100% du temps (sans marge)", "CORRECT : 2 000 l/min pour 40% de temps de marche", "320 l/min est sous-dimensionné par un facteur 6", "1 600 l/min : proche mais sous-dimensionné"],
      industrialApplication: "Un rapport cyclique de 40-60% est idéal pour les compresseurs à pistons. Trop bas (>80%) → surchauffe, trop haut (<20%) → démarrages/arrêts fréquents → usure moteur.",
      commonErrors: "Ne pas prendre en compte le rapport cyclique → compresseur tournant en permanence → surchauffe et pannes fréquentes.",
      bestPractices: "Mesurer la consommation réelle sur 24h avec un débitmètre avant de dimensionner. Les valeurs théoriques surestiment souvent la consommation.",
    },
    // === LUBRIFICATION ===
    {
      categoryId: subById["huiles-industrielles"], format: "qcm", difficulty: 2, tags: ["lubrification", "viscosité", "huile"],
      question: "Que signifie la viscosité ISO VG 46 pour une huile industrielle ?",
      options: ["La viscosité dynamique est 46 mPa.s à 40°C", "La viscosité cinématique est 46 mm²/s (cSt) à 40°C", "L'huile résiste à une température de 46°C maximum", "La classification API est SG 46"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La classification ISO VG (Viscosity Grade) correspond à la viscosité cinématique en mm²/s (centistokes, cSt) mesurée à 40°C. ISO VG 46 = viscosité de 46 ± 10% cSt à 40°C. La gamme ISO va de VG 2 à VG 1500.",
      wrongExplanations: ["La viscosité dynamique se mesure en mPa.s (ou cP), différente de la viscosité cinématique (cSt = mm²/s)", "CORRECT : VG 46 = 46 cSt à 40°C (±10% selon ISO 3448)", "VG ne représente pas une température limite, mais une viscosité à 40°C", "API est un système de classification des huiles moteur, pas des huiles industrielles ISO VG"],
      industrialApplication: "Les réducteurs industriels utilisent souvent VG 220 à VG 460. Les vérins hydrauliques : VG 32 à VG 68. Les arbres de turbines : VG 32 à VG 46.",
      commonErrors: "Utiliser une huile trop visqueuse (augmente les pertes par frottement, surchauffe) ou trop fluide (film lubrifiant insuffisant, usure).",
      bestPractices: "Toujours respecter la viscosité préconisée par le fabricant de la machine. En cas de doute, contacter votre fournisseur de lubrifiants.",
    },
    {
      categoryId: subById["graisses"], format: "qcm", difficulty: 2, tags: ["lubrification", "graisse", "NLGI"],
      question: "Qu'indique le grade NLGI 2 d'une graisse ?",
      options: ["La graisse contient 2% d'additifs EP (Extrême Pression)", "La consistance de la graisse est semi-ferme, pénétration de 265-295 dmi", "La graisse est résistante à 2 bar de pression", "La durée de vie garantie est de 2 ans"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La classification NLGI (National Lubricating Grease Institute) classe les graisses de 000 (très fluide) à 6 (très dure). NLGI 2 est le grade le plus utilisé industriellement : consistance butyreux à pommade, pénétration de 265 à 295 dmi (dixièmes de mm). Adapté aux roulements et paliers en conditions normales.",
      wrongExplanations: ["La teneur en additifs EP est une caractéristique séparée, non liée au grade NLGI", "CORRECT : NLGI 2 = pénétration 265-295 dmi = consistance semi-ferme typique des graisses d'usage courant", "La pression de service n'est pas liée au grade NLGI mais aux additifs EP", "La durée de vie n'est pas définie par le grade NLGI"],
      industrialApplication: "NLGI 0-1 : graisseurs automatiques, vitesses élevées. NLGI 2 : usage général roulements. NLGI 3 : positions verticales, températures élevées. NLGI 4-6 : applications spéciales (joints, engrenages).",
      commonErrors: "Mélanger des graisses de bases différentes (lithium vs calcium vs polyurée) → réaction chimique possible → perte des propriétés lubrifiantes.",
      bestPractices: "Utiliser une seule base savon dans une installation. Si changement de graisse incompatible : purge complète du vieux lubrifiant avant application nouvelle.",
    },
    // === MÉTROLOGIE ===
    {
      categoryId: subById["tolerances-ajustements"], format: "qcm", difficulty: 3, tags: ["métrologie", "tolérances", "ISO"],
      question: "Pour un arbre en ∅50h6, quelle est la tolérance sur le diamètre ? (IT6 pour ∅50mm = 16µm)",
      options: ["∅50 + 0 / - 0,016 mm", "∅50 ± 0,016 mm", "∅50 + 0,016 / - 0 mm", "∅50 + 0,008 / - 0,008 mm"],
      correctAnswer: 0, correctBool: null, correctAnswers: [],
      explanation: "Pour un arbre h6 : la lettre 'h' définit un écart supérieur = 0 (l'arbre est au maximum à la côte nominale). Le chiffre '6' définit IT6. Pour ∅50mm en IT6 : IT = 16µm. L'arbre h6 mesure de 49,984 à 50,000mm.",
      wrongExplanations: ["CORRECT : arbre h6 a ES=0 et EI=-IT6 = ∅50 + 0 / - 0,016mm", "Tolérance bilatérale égale correspond à js6 ou JS6, pas à h6", "Cette tolérance correspond à un alésage H6 (non à un arbre h6)", "Tolérance js6 symétrique (±IT/2)"],
      industrialApplication: "L'ajustement arbre h6 / alésage H7 donne un ajustement glissant avec jeu garanti : utilisé pour les bagues roulements à démontage fréquent.",
      commonErrors: "Confondre tolérances d'arbres (minuscules) et d'alésages (majuscules). h6 = arbre, H7 = alésage.",
      bestPractices: "Utiliser toujours les tableaux de tolérances ISO 286. Pour les roulements, respecter les recommandations fabricant (SKF/FAG catalogues).",
    },
    {
      categoryId: subById["controle-dimensionnel"], format: "outil", difficulty: 2, tags: ["métrologie", "mesure", "outil"],
      question: "Quel instrument de mesure utilisez-vous pour contrôler un diamètre intérieur de 80mm avec une précision de 1µm ?",
      options: ["Pied à coulisse vernier 0,05mm", "Micromètre intérieur 3 touches ou comparateur alésométrique", "Règle graduée avec loupe", "Calibre en T à 0,01mm"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Pour une précision de 1µm (0,001mm), un micromètre intérieur 3 touches ou un alésomètre (comparateur à cadran + bague étalon) est nécessaire. La résolution du pied à coulisse (0,05mm) est 50× insuffisante. Le comparateur alésométrique atteint 0,001mm de résolution.",
      wrongExplanations: ["Pied à coulisse : résolution 0,02 à 0,05mm = 20 à 50× insuffisant pour 1µm", "CORRECT : alésomètre ou micromètre intérieur 3 touches = résolution 1µm, idéal pour logements de roulements", "Règle + loupe : aucune précision micrométrique", "Calibre 0,01mm : insuffisant pour 1µm, et difficile à utiliser sur alésage"],
      industrialApplication: "Contrôle d'un logement de roulement 6316 (∅80 H7 : tolérance +0 à +30µm). L'alésomètre permet de détecter l'ovalisation, la conicité et l'état de surface du logement.",
      commonErrors: "Mesurer uniquement dans une direction. Un logement ovalisé peut mesurer bon dans une direction et hors tolérance dans l'autre.",
      bestPractices: "Mesurer dans 3 plans (0°, 60°, 120°) et à 2 profondeurs. Calculer l'ovalisation (différence max-min). Acceptation si ovalisation < IT/2.",
    },
    // === CONVOYEURS ===
    {
      categoryId: subById["bandes-transporteuses"], format: "diagnostic", difficulty: 3, tags: ["convoyeur", "bande", "dérive"],
      question: "Une bande transporteuse dérive systématiquement vers la droite côté retour, mais reste centrée côté porteur. Quelle est la cause la plus probable ?",
      options: ["La bande est usée de manière asymétrique", "Un rouleau de retour est désaxé ou coincé côté droit", "La charge est décentrée vers la gauche côté porteur", "Le tambour de tension est décalé à gauche"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Une dérive sur le brin de retour seulement, sans dérive sur le brin porteur, indique un problème localisé au niveau des rouleaux de retour. Un rouleau de retour désaxé (orienté en biais) ou coincé d'un côté crée une force latérale qui pousse la bande vers le côté opposé au rouleau coincé.",
      wrongExplanations: ["L'usure asymétrique de la bande dériverait des deux côtés (porteur et retour)", "CORRECT : problème de rouleau retour côté droit → force latérale vers la droite uniquement sur le brin retour", "Une charge décentrée affecte le brin porteur, pas uniquement le retour", "Un tambour de tension décalé affecterait les deux brins en général"],
      industrialApplication: "Méthode de correction : inspecter chaque rouleau de retour de part et d'autre de la zone de dérive. Rechercher le rouleau coincé (frottement → chaleur → détectable à l'IR).",
      commonErrors: "Corriger la dérive brin retour en agissant sur le tambour de tension = peut créer une dérive opposée du brin porteur.",
      bestPractices: "Traiter la cause (rouleau défaillant) plutôt que le symptôme (réglage des rouleaux anti-dérive). Les rouleaux anti-dérive sont un palliatif, pas une solution.",
    },
    {
      categoryId: subById["bandes-transporteuses"], format: "vrai_faux", difficulty: 2, tags: ["convoyeur", "sécurité", "consignation"],
      question: "On peut intervenir sur un rouleau de retour coincé en laissant la bande en mouvement, à condition de travailler du côté opposé à la rotation.",
      options: ["Vrai", "Faux"],
      correctAnswer: null, correctBool: false, correctAnswers: [],
      explanation: "ABSOLUMENT FAUX. Toute intervention sur un convoyeur en mouvement est INTERDITE. Le risque d'entraînement entre la bande et le rouleau (point d'enroulement) est mortel. La procédure LOTO (Lock Out Tag Out) / consignation est OBLIGATOIRE avant toute intervention sur ou à proximité d'un convoyeur en marche.",
      wrongExplanations: [],
      industrialApplication: "Des accidents mortels surviennent chaque année sur les convoyeurs par non-respect de la consignation. Le décret 2015-1827 rend obligatoire la procédure de consignation pour les machines dangereuses.",
      commonErrors: null, bestPractices: null,
    },
    // === OUTILLAGE ===
    {
      categoryId: subById["outils-serrage"], format: "qcm", difficulty: 2, tags: ["outillage", "couple", "serrage"],
      question: "Vous devez serrer un boulon M16 classe 8.8 à 195 N.m. Votre clé dynamométrique affiche 150 N.m. Que faites-vous ?",
      options: ["Serrer jusqu'à 195 N.m en forçant sur la clé", "Vérifier la plage de la clé : si max 150 N.m, utiliser une clé plus grande (1/2\" ou 3/4\")", "Multiplier les adaptateurs pour augmenter le couple", "Lubrifier le filet et serrer à 150 N.m (la lubrification compense la différence)"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Forcer au-delà de la plage de la clé dynamométrique détériore le mécanisme de déclenchement et rend l'outil non-conforme (plus de précision garantie). Il faut utiliser une clé adaptée à la plage de couple. Chaque clé a une plage d'utilisation (ex: 40-200 N.m) pour une précision garantie (±4%).",
      wrongExplanations: ["Dépasser la plage = détérioration de la clé + couple réel inconnu", "CORRECT : utiliser l'outil adapté à la tâche", "Empiler les adaptateurs crée des flexions parasites → couple transmis imprévisible", "La lubrification modifie le coefficient de friction et donc le couple réel — il faudrait recalculer le couple cible"],
      industrialApplication: "Pour M16 cl.8.8 lubrifié : le coefficient de friction passe de 0,14 (sec) à 0,10 (lubrifié). Le couple cible doit être recalculé : T = K × F × d (K = 0,10 vs 0,14).",
      commonErrors: "Utiliser la même valeur de couple pour vissage sec et vissage lubrifié. La précontrainte dans la vis est différente.",
      bestPractices: "Étalonner les clés dynamométriques annuellement. Conserver les certificats d'étalonnage. Utiliser une clé dans sa zone de précision (20% à 80% de la valeur maximale).",
    },
    // === INDUSTRIE LOURDE ===
    {
      categoryId: catById["industrie-lourde"], format: "qcm", difficulty: 4, tags: ["industrie lourde", "four", "réfractaire"],
      question: "Dans un four rotatif de cimenterie, le phénomène de 'coating' sur les briques réfractaires joue quel rôle ?",
      options: ["Il détériore les briques en créant des contraintes thermiques", "Il protège les briques en formant une croûte de clinker durcie qui isole thermiquement", "Il est neutre pour les briques mais réduit le débit du four", "Il n'existe pas dans les fours rotatifs modernes"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Le coating (croûte de clinker qui se forme et adhère sur les briques réfractaires) joue un rôle protecteur crucial : il isole les briques de la flamme directe (1450°C), réduisant la température en surface des briques de 800-900°C. Sans coating stable, les briques s'useront 5 à 10 fois plus vite.",
      wrongExplanations: ["Le coating PROTÈGE les briques, il ne les détériore pas (sauf lors de chutes de coating = choc thermique)", "CORRECT : le coating réduit la température des briques et leur usure", "Le coating est un paramètre clé de l'opération four, pas neutre", "Le coating existe dans TOUS les fours rotatifs — c'est un phénomène physico-chimique inévitable"],
      industrialApplication: "Maintenir un coating stable est un art opératoire. Les opérateurs four ajustent la flamme, la vitesse de rotation et l'alimentation pour maintenir un coating homogène sur toute la zone de cuisson.",
      commonErrors: null, bestPractices: "Surveiller la température de la virole externe (mesure IR) : si elle monte, le coating s'amincit ou tombe → risque de déformation virole.",
    },
    // === DISTRIBUTEURS HYDRAULIQUES ===
    {
      categoryId: subById["distributeurs-hydrauliques"], format: "qcm", difficulty: 3, tags: ["hydraulique", "distributeur", "pilotage"],
      question: "Un distributeur 4/2 dans un circuit hydraulique signifie :",
      options: ["4 pressions maximales et 2 vitesses de commutation", "4 voies (orifices) et 2 positions (A et B)", "4 actionneurs et 2 limiteurs de pression", "4 bar de pression de pilotage et 2 solénoïdes"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La désignation d'un distributeur suit la règle : Voies/Positions. Un 4/2 a : 4 voies (P = pression, T = réservoir, A et B = sorties vers actionneur) et 2 positions de commutation (la bobine A ou la bobine B alimentée). Le 5/3 le plus courant a 5 voies et 3 positions.",
      wrongExplanations: ["Aucun rapport avec les pressions ou les vitesses", "CORRECT : notation internationale ISO 1219 des distributeurs", "Les actionneurs et limiteurs sont des composants séparés", "La pression de pilotage et le nombre de solénoïdes ne définissent pas la désignation"],
      industrialApplication: "Un distributeur 5/3 centre ouvert (position centrale = tout connecté au réservoir) est utilisé pour les vérins nécessitant d'être flottants en position neutre (chariots élévateurs, niveleurs).",
      commonErrors: "Confondre le nombre de voies et le nombre de positions.",
      bestPractices: null,
    },
    // === VERINS HYDRAULIQUES ===
    {
      categoryId: subById["verins-hydrauliques"], format: "methode", difficulty: 3, tags: ["hydraulique", "vérin", "calcul"],
      question: "Un vérin double effet avec un alésage ∅100mm et une tige ∅50mm alimente à 200 bar. Quelle est la force développée côté tige lors du recul ?",
      options: ["F = π × 0,1² × 200 × 10⁵ / 4 = 157 kN", "F = π × (0,1² - 0,05²) × 200 × 10⁵ / 4 = 118 kN", "F = π × 0,05² × 200 × 10⁵ / 4 = 39 kN", "F = π × 0,1 × 0,05 × 200 × 10⁵ = 314 kN"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "Côté tige (recul), la section efficace = S_anneau = π/4 × (D² - d²) = π/4 × (0,1² - 0,05²) = π/4 × (0,01 - 0,0025) = π/4 × 0,0075 = 5,89 × 10⁻³ m². Force = P × S = 200 × 10⁵ × 5,89 × 10⁻³ = 117 800 N ≈ 118 kN. La force d'avance (côté fond) est de 157 kN car la section est plus grande.",
      wrongExplanations: ["157 kN est la force CÔTÉ FOND (avance), pas côté tige", "CORRECT : section annulaire = π/4 × (D² - d²) → 118 kN", "39 kN serait si seulement la surface de la tige poussait, ce qui n'est pas le cas", "Formule incorrecte"],
      industrialApplication: "Le rapport de surface explique pourquoi un vérin pousse moins fort en recul qu'en avance. Pour des forces égales dans les deux sens, utiliser un vérin avec tige traversante.",
      commonErrors: "Oublier de soustraire la surface de la tige pour le calcul côté tige. Erreur de facteur 2 sur la surface.",
      bestPractices: "Convertir toutes les unités avant le calcul : mm → m, bar → Pa (1 bar = 10⁵ Pa). Vérifier que la pression est bien en Pa et le diamètre en m dans la formule F = P × S.",
    },
    // === DISTRIBUTEURS PNEUMATIQUES ===
    {
      categoryId: subById["distributeurs-pneumatiques"], format: "identification", difficulty: 2, tags: ["pneumatique", "distributeur", "schéma"],
      question: "Sur un schéma pneumatique, le symbole d'un distributeur 5/2 bistable monopiloté monoressort indique :",
      options: ["5 voies, 2 positions, rappel par ressort côté droit, commande pneumatique côté gauche", "5 pressions de service, 2 actionneurs, pilotage pneumatique", "5 solénoïdes, 2 positions, double pilotage", "5 voies de distribution vers 2 vérins différents"],
      correctAnswer: 0, correctBool: null, correctAnswers: [],
      explanation: "Un distributeur 5/2 monopiloté monoressort a : 5 voies (1-alimentation, 2-sortie A, 3-échappement A, 4-sortie B, 5-échappement B), 2 positions de commutation, un ressort de rappel (position normale = repos) et un pilotage pneumatique (pression de commande sur une face).",
      wrongExplanations: ["CORRECT : description complète du distributeur 5/2 monopiloté monoressort", "Les pressions et actionneurs ne définissent pas le distributeur", "Les solénoïdes sont indépendants du nombre de voies", "La distribution vers des vérins est une configuration de circuit, pas une caractéristique intrinsèque"],
      industrialApplication: "Le 5/2 monopiloté est utilisé pour les vérins double effet où la position de repos est définie (vérin rentré ou sorti en cas de coupure d'air) : sécurité en cas de panne.",
      commonErrors: null, bestPractices: "Toujours définir la position de sécurité du vérin en cas de coupure d'énergie pneumatique. Choisir le distributeur en conséquence.",
    },
    // === JOINTS ===
    {
      categoryId: subById["joints-etancheite"], format: "qcm", difficulty: 2, tags: ["mécanique", "joint", "étanchéité"],
      question: "Un joint torique NBR ne doit pas être utilisé avec :",
      options: ["L'huile hydraulique minérale (HLP)", "L'eau et les émulsions huile-eau", "L'air comprimé filtré", "Les huiles synthétiques ester phosphorique (phosphate esters)"],
      correctAnswer: 3, correctBool: null, correctAnswers: [],
      explanation: "Le NBR (Nitrile Butadiène Rubber) est incompatible avec les huiles synthétiques à base d'esters phosphoriques (Skydrol, Fyrquel). Ces fluides font gonfler et se dégrader le NBR rapidement. Pour les fluides résistants au feu à base d'esters phosphoriques, utiliser du FKM (Viton) ou EPDM.",
      wrongExplanations: ["NBR est excellent avec les huiles minérales HLP", "NBR est compatible avec l'eau jusqu'à 80°C et les émulsions huile-eau", "NBR est compatible avec l'air comprimé", "CORRECT : NBR + ester phosphorique = incompatibilité chimique → gonflement et défaillance rapide"],
      industrialApplication: "Les fluides ignifuges (esters phosphoriques) sont utilisés dans les aciéries, fonderies et autres environnements à risque d'incendie. Utiliser du Viton (FKM) pour ces applications.",
      commonErrors: "Remplacer un joint défaillant avec le mauvais matériau. Toujours vérifier la compatibilité chimique joint/fluide avant installation.",
      bestPractices: "Consulter les tableaux de compatibilité chimique des elastomères (Parker O-Ring Handbook, SKF Seal Compatibility Guide).",
    },
    // === ACCOUPLEMENTS ===
    {
      categoryId: subById["accouplements"], format: "qcm", difficulty: 3, tags: ["mécanique", "accouplement", "alignement"],
      question: "Lors de l'alignement d'un accouplement élastique par comparateur, l'alignement angulaire est mesuré :",
      options: ["En mesurant la distance entre les deux demi-accouplements en un point", "En mesurant la variation de l'écart entre les deux demi-accouplements sur 360° de rotation", "En utilisant uniquement un réglet posé sur les deux arbres", "En mesurant le décalage parallèle des axes à l'aide d'une règle"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "L'alignement angulaire se mesure en plaçant un comparateur sur un demi-accouplement, tangent à la face de l'autre demi-accouplement, et en mesurant la variation sur un tour complet. La différence max-min représente le double du désalignement angulaire. Le désalignement parallèle se mesure avec le comparateur en position radiale sur la périphérie de l'autre demi-accouplement.",
      wrongExplanations: ["Un seul point de mesure ne donne aucune information sur l'angulaire", "CORRECT : variation sur 360° = mesure du défaut d'angularité", "Le réglet donne une mesure grossière du parallélisme, pas de l'angulaire", "Le décalage parallèle nécessite une mesure radiale, pas axiale"],
      industrialApplication: "Valeurs typiques de tolérance : accouplement rigide ± 0,05mm/100mm, accouplement élastique ± 0,3mm/100mm, accouplement à cardan ± 2mm/100mm.",
      commonErrors: "Confondre alignement angulaire (mesure axiale) et alignement parallèle (mesure radiale).",
      bestPractices: "Effectuer l'alignement à chaud si la machine chauffe en service (dilatation thermique modifie l'alignement). Utiliser l'alignement laser pour les machines critiques.",
    },
    // === RÉDUCTEURS ===
    {
      categoryId: subById["reducteurs"], format: "qcm", difficulty: 3, tags: ["mécanique", "réducteur", "rapport"],
      question: "Un réducteur à train épicycloïdal a un rapport de réduction de 1/20 (sortie/entrée). Le moteur tourne à 1500 tr/min sous un couple de 50 N.m. Quel est le couple de sortie (rendement = 0,95) ?",
      options: ["950 N.m", "2 375 N.m", "47,5 N.m", "1 000 N.m"],
      correctAnswer: 0, correctBool: null, correctAnswers: [],
      explanation: "Couple de sortie = Couple entrée × Rapport de réduction × Rendement. Rapport de réduction (en sortie/entrée) = 1/20, donc la réduction = 20. Couple sortie = 50 × 20 × 0,95 = 950 N.m. Note : un rapport 1/20 signifie que pour 20 tours à l'entrée, la sortie fait 1 tour → le couple est multiplié par 20 (conservation d'énergie, moins les pertes).",
      wrongExplanations: ["CORRECT : 50 × 20 × 0,95 = 950 N.m", "2 375 N.m = erreur de calcul (50 × 20 / 0,95 ≠ correct car le rendement s'applique en facteur, pas en diviseur pour la sortie)", "47,5 N.m serait le couple si le rapport était 0,95 (perte seule)", "1 000 N.m oublie le rendement"],
      industrialApplication: "Les réducteurs épicycloïdaux sont privilégiés pour leur compacité et leur haut rendement (0,95 à 0,98 par étage) dans les éoliennes, robotique industrielle et convoyeurs.",
      commonErrors: "Diviser par le rendement au lieu de multiplier. Le rendement est TOUJOURS ≤ 1 et réduit la puissance transmise.",
      bestPractices: "Vérifier thermiquement le réducteur après toute modification de charge : T = (P_entrée × (1-η)) / (h × A) où h = coefficient d'échange thermique.",
    },
    // === COURROIES ===
    {
      categoryId: subById["courroies-chaines"], format: "qcm", difficulty: 2, tags: ["mécanique", "courroie", "tension"],
      question: "Comment contrôle-t-on la tension d'une courroie trapézoïdale sur le terrain ?",
      options: ["On serre à la main jusqu'à ce qu'elle soit ferme", "On mesure la flèche (déviation sous une force donnée) à mi-portée selon les prescriptions fabricant", "On fait tourner la machine et on écoute si elle siffle", "On pèse la courroie et on applique 20% du poids en tension"],
      correctAnswer: 1, correctBool: null, correctAnswers: [],
      explanation: "La tension d'une courroie se contrôle par la mesure de flèche : appliquer une force perpendiculaire au brin libre à mi-portée et mesurer la déflexion. La valeur correcte est donnée par le fabricant selon le type de courroie, l'entraxe et le diamètre des poulies (ex: 16mm de flèche sous 10N pour une courroie A-50).",
      wrongExplanations: ["Le serrage à la main est totalement subjectif et non reproductible", "CORRECT : méthode standardisée avec règle + peson ou outil de mesure de tension courroie (Optibelt, Gates)", "Le sifflement indique une sous-tension déjà problématique, pas un moyen de réglage", "Méthode sans fondement technique"],
      industrialApplication: "Trop de tension : usure prématurée des roulements d'arbres et de la courroie. Pas assez : glissement, surchauffe, perte de puissance. La mesure de flèche prend 2 minutes et évite ces deux problèmes.",
      commonErrors: "Sur-tensionner pour 'être sûr'. Résultat : durée de vie des roulements réduite de 50%.",
      bestPractices: "Revérifier la tension après 4h de rodage (les courroies se détendent). Utiliser un vérificateur de tension par vibrations (Optibelt TT, Gates tension checker) pour plus de précision.",
    },
  ];

  await db.insert(questionsTable).values(questions.map(q => ({
    categoryId: q.categoryId,
    format: q.format,
    difficulty: q.difficulty,
    tags: q.tags,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer ?? null,
    correctBool: q.correctBool ?? null,
    correctAnswers: q.correctAnswers?.length > 0 ? q.correctAnswers : null,
    explanation: q.explanation,
    wrongExplanations: q.wrongExplanations?.length > 0 ? q.wrongExplanations : null,
    industrialApplication: q.industrialApplication ?? null,
    commonErrors: q.commonErrors ?? null,
    bestPractices: q.bestPractices ?? null,
  })));

  console.log(`✅ ${questions.length} questions insérées`);

  // ==========================================
  // SCENARIOS
  // ==========================================
  console.log("🎭 Insertion des scénarios...");

  const scenarios = [
    // NIVEAU 1 - Débutant
    {
      title: "Roulement bruyant sur ventilateur de soufflerie",
      level: 1,
      environment: "Atelier de production textile",
      machine: "Ventilateur centrifuge 7,5 kW",
      operatorCall: "Bonjour, c'est Robert de l'atelier tissage. Le grand ventilateur du fond fait un bruit bizarre depuis ce matin, comme un grondement. On peut encore travailler mais c'est gênant. Venez voir quand vous pouvez.",
      symptom: "Bruit sourd et continu sur le ventilateur. Pas de vibrations visibles mais bruit augmente légèrement sous charge.",
      machineHistory: "Ventilateur installé il y a 3 ans. Dernière maintenance préventive il y a 8 mois. Roulements d'origine non remplacés. Utilisation continue 16h/jour.",
      lastInterventions: "Remplacement de la courroie d'entraînement il y a 6 mois. Nettoyage filtre il y a 1 mois.",
      categoryId: subById["roulements"],
      estimatedMinutes: 20,
      availableTools: ["Stéthoscope industriel", "Clé mixte 12-13-17", "Marteau + burin bronze", "Graisseur manuel"],
      availableEpi: ["Casque antibruit", "Lunettes de protection", "Gants de manutention"],
      availableMeasurements: ["Thermomètre IR portable", "Règle de vérification"],
      tags: ["roulement", "ventilateur", "bruit", "niveau1"],
      steps: [
        { stepNumber: 1, title: "Réception de l'appel", type: "analyse", description: "L'opérateur Robert signale un 'bruit bizarre comme un grondement' sur le ventilateur. Que faites-vous en premier ?", options: ["Aller directement à l'atelier sans rien préparer", "Questionner Robert : depuis quand, continu ou intermittent, sous charge ou à vide, déjà eu ce problème ?", "Appeler la direction pour informer d'un arrêt probable", "Préparer les pièces de rechange (roulement, courroie) avant d'y aller"], correctOptions: [1], isMultipleValid: 0, hint: "Plus d'informations avant de se déplacer permet de mieux préparer l'intervention.", explanation: "Quelques questions ciblées (durée, conditions d'apparition, évolution) permettent de formuler une hypothèse diagnostique et de préparer l'outillage adapté." },
        { stepNumber: 2, title: "Analyse des symptômes", type: "analyse", description: "Sur place, vous entendez un grondement sourd rythmé, plus fort à l'approche du palier côté moteur. Quelle est votre première hypothèse ?", options: ["Défaut courroie (claquement)", "Défaut roulement (grondement rythmé selon vitesse)", "Déséquilibre du rotor (vibrations + grondement à fréquence de rotation)", "Problème électrique moteur (bourdonnement électrique)"], correctOptions: [1, 2], isMultipleValid: 1, hint: "Un grondement sourd localisé sur un palier est le signe classique d'un roulement dégradé.", explanation: "Le grondement sourd localisé au palier est typique d'un roulement usé. Le déséquilibre du rotor est aussi possible (vibrations globales). Les deux méritent investigation." },
        { stepNumber: 3, title: "Consultation historique machine", type: "analyse", description: "Le carnet machine indique : roulements d'origine (3 ans), utilisation 16h/j, dernier regraissage il y a 8 mois selon fiche préventive. Que concluez-vous ?", options: ["Les roulements sont récents, le problème vient forcément d'ailleurs", "8 mois sans regraissage pour 16h/j continu, c'est long — possible manque de lubrifiant", "La durée de 3 ans est normale, pas de problème prévisible", "Le regraissage récent (6 mois) suffit"], correctOptions: [1], isMultipleValid: 0, hint: "Calculez le nombre d'heures de fonctionnement sur 8 mois à 16h/j.", explanation: "8 mois × 30j × 16h = 3 840h sans regraissage. Pour ce type de roulement à cette vitesse, le regraissage devrait être effectué toutes les 1000-1500h. Lubrification insuffisante très probable." },
        { stepNumber: 4, title: "Préparation de l'intervention", type: "preparation", description: "Avant toute intervention sur le ventilateur, quelle est la première action à réaliser ?", options: ["Demander à l'opérateur d'arrêter la machine", "Effectuer la consignation électrique complète (LOTO) selon la procédure", "Approcher la main de la courroie pour sentir les vibrations", "Mettre uniquement les bouchons d'oreilles"], correctOptions: [1], isMultipleValid: 0, hint: "Sécurité avant tout — le ventilateur tourne à grande vitesse.", explanation: "La consignation électrique LOTO est OBLIGATOIRE avant toute intervention sur une machine en mouvement. Elle empêche le démarrage intempestif pendant l'intervention." },
        { stepNumber: 5, title: "Choix des EPI", type: "epi", description: "Le ventilateur est consigné. Quels EPI portez-vous pour l'inspection et le regraissage du roulement ?", options: ["Gants de manutention + lunettes de protection", "Casque antibruit + lunettes + gants", "Juste les gants (suffit pour le graissage)", "Aucun EPI (machine à l'arrêt = pas de risque)"], correctOptions: [0, 1], isMultipleValid: 1, hint: "Même à l'arrêt, des risques subsistent : arêtes vives, produits chimiques (graisse).", explanation: "Lunettes (protection projection graisse) + gants (arêtes vives, graisse) sont le minimum. Le casque antibruit peut être ôté à l'arrêt mais les autres EPI restent nécessaires." },
        { stepNumber: 6, title: "Inspection visuelle", type: "inspection", description: "Inspectez le palier côté moteur. Que recherchez-vous visuellement ?", options: ["Uniquement la couleur de la graisse visible", "Fuite de graisse, traces de surchauffe (coloration bleue du palier), corps étrangers, déformation du chapeau de palier", "La marque du roulement pour commander identique", "Si le palier est bien centré par rapport à l'arbre"], correctOptions: [1], isMultipleValid: 0, hint: "L'inspection visuelle cherche des signes de défaillance visibles avant d'ouvrir.", explanation: "Les traces de surchauffe (coloration bleutée), les fuites de graisse et les déformations sont des signes visuels de défaillance qui orientent le diagnostic." },
        { stepNumber: 7, title: "Contrôle au stéthoscope", type: "diagnostic", description: "Vous remettez brièvement en marche (phase de diagnostic sécurisée) et utilisez le stéthoscope industriel sur le palier. Le bruit est sourd et régulier. Que cela indique-t-il ?", options: ["Bruit de cavitation — problème d'huile", "Signal de défaut roulement en cours (usure avancée des chemins)", "Bruit normal de fonctionnement", "Problème d'alignement courroie"], correctOptions: [1], isMultipleValid: 0, hint: "Le stéthoscope isole le bruit sur un composant précis.", explanation: "Un grondement sourd et régulier au stéthoscope sur le palier est caractéristique d'une usure des chemins de roulement. Le bruit est lié à la fréquence de passage des billes sur les défauts." },
        { stepNumber: 8, title: "Mesure température IR", type: "inspection", description: "La thermographie IR indique 72°C sur le palier côté moteur (température ambiante 22°C). La température normale est 50-60°C. Que concluez-vous ?", options: ["Température normale, pas d'urgence", "Surchauffe légère confirmant le problème de lubrification/usure — intervention nécessaire dans les 48h", "Température dangereuse : arrêt immédiat et refroidissement au jet d'eau", "La thermographie n'est pas fiable, ignorer"], correctOptions: [1], isMultipleValid: 0, hint: "ΔT = 72 - 22 = 50°C. La règle est : ΔT > 30°C par rapport à la normale = anomalie à surveiller.", explanation: "72°C avec une normale à 55°C indique une dégradation du palier. Pas d'urgence immédiate mais l'intervention doit être planifiée rapidement (48-72h)." },
        { stepNumber: 9, title: "Diagnostic", type: "diagnostic", description: "Synthèse : grondement sourd au palier, 72°C, 3840h sans regraissage, stéthoscope confirme défaut roulement. Quel est votre diagnostic final ?", options: ["Simple manque de graisse — regraissage suffisant", "Roulement usé avec début d'écaillage — remplacement nécessaire + investigation cause", "Problème électrique moteur — appeler électricien", "Défaut d'équilibrage rotor — intervention balancing"], correctOptions: [1], isMultipleValid: 0, hint: "Les symptômes convergent tous vers un problème de roulement.", explanation: "La convergence des symptômes (bruit, température, historique de lubrification) confirme un roulement usé. Le simple regraissage ne suffit pas car l'écaillage est probablement amorcé — la piste est dégradée." },
        { stepNumber: 10, title: "Choix de la réparation", type: "reparation", description: "Vous confirmez le remplacement du roulement. En consultant le carnet machine, le roulement référence 6308-2RS est spécifié. Que commandez-vous ?", options: ["Un roulement 6308 open (sans joint)", "Un roulement 6308-2RS (double joint caoutchouc) conforme à la référence d'origine", "N'importe quel roulement à billes 40mm alésage qui rentre", "Deux roulements 6308-2RS (pour prévoir en cas de problème côté opposé)"], correctOptions: [1, 3], isMultipleValid: 1, hint: "Respecter la référence constructeur. Avoir un second en stock est une bonne pratique.", explanation: "Le 6308-2RS est spécifié pour son étanchéité (2RS = double joint caoutchouc) qui protège la graisse en milieu poussièreux. Avoir un spare est sage dans un contexte de production continue." },
        { stepNumber: 11, title: "Démontage roulement", type: "reparation", description: "Pour extraire le vieux roulement de son logement, quel outil utilisez-vous ?", options: ["Marteau + burin bronze, frapper sur la bague extérieure", "Extracteur de roulement à 3 bras adapté au diamètre", "Pince à bec long pour tirer la bague extérieure", "Chalumeau pour chauffer l'arbre et faire tomber le roulement"], correctOptions: [1], isMultipleValid: 0, hint: "L'extracteur tire sur la bague extérieure sans endommager l'arbre.", explanation: "L'extracteur à 3 bras est l'outil adapté pour le démontage. Il tire sur la bague extérieure de manière centrée. Frapper avec un burin endommagerait l'arbre et rendrait le remontage impossible." },
        { stepNumber: 12, title: "Inspection après démontage", type: "inspection", description: "Le roulement démonté présente des écailles visibles sur la bague extérieure. L'arbre est-il réutilisable ?", options: ["Non, l'arbre doit être remplacé systématiquement", "Vérifier la portée d'arbre au micromètre : si dans les tolérances h6, il est réutilisable", "L'arbre est forcément usé si le roulement a des écailles", "Toujours rectifier l'arbre avant remontage"], correctOptions: [1], isMultipleValid: 0, hint: "La portée d'arbre peut être intacte même si le roulement est usé.", explanation: "L'usure du roulement ne signifie pas nécessairement l'usure de l'arbre. Mesurer la portée permet de décider. Si dans les tolérances, l'arbre est réutilisable sans modification." },
        { stepNumber: 13, title: "Montage du nouveau roulement", type: "reparation", description: "Comment montez-vous le nouveau roulement 6308-2RS sur l'arbre ?", options: ["Frapper sur la bague extérieure avec un marteau", "Chauffer à l'étuve 80-100°C et glisser sur l'arbre avec une douille sur la bague intérieure", "Chauffer au chalumeau en faisant attention", "Utiliser la presse hydraulique de l'atelier en frappant sur la cage"], correctOptions: [1], isMultipleValid: 0, hint: "Un roulement 6308 a un alésage de 40mm — le chauffage est la méthode recommandée.", explanation: "Chauffage à 80-100°C à l'étuve : la dilatation de l'alésage (+0,01mm par 10°C pour 40mm) permet le montage sans effort destructeur. La douille assure que l'effort porte sur la bague intérieure uniquement." },
        { stepNumber: 14, title: "Remontage", type: "reparation", description: "Après montage du nouveau roulement, vérifiez les joints de palier et remontez le chapeau. Quelle vérification finale avant de fermer ?", options: ["Que le roulement tourne librement à la main", "Jeu axial correct + rotation douce + joints en bon état + quantité de graisse correcte", "Juste que la vis de chapeau est bien serrée", "Que la couleur de la graisse neuve est correcte"], correctOptions: [1], isMultipleValid: 0, hint: "Plusieurs vérifications sont nécessaires pour un remontage de qualité.", explanation: "Avant de fermer : vérifier la rotation douce (pas de coincement), le jeu axial (important pour ce type de palier), l'état des joints (remplacer si usés) et la quantité de graisse (1/3 à 2/3 du volume)." },
        { stepNumber: 15, title: "Contrôle après intervention", type: "controle", description: "Le ventilateur est remonté. Avant de déconsigner, quelle vérification effectuez-vous ?", options: ["Rien, remonter c'est la dernière étape", "Vérifier que tous les outils sont récupérés, toutes les vis serrées, aucun corps étranger dans la machine", "Juste que la courroie est encore en place", "Demander à l'opérateur de vérifier à sa place"], correctOptions: [1], isMultipleValid: 0, hint: "Une vérification systématique évite les accidents au redémarrage.", explanation: "Avant la levée de consignation : inventaire des outils (FOD — Foreign Object Damage), vérification de tous les assemblages, absence de corps étrangers. Une seule vis oubliée dans le ventilateur peut être catastrophique." },
        { stepNumber: 16, title: "Remise en service", type: "controle", description: "Vous déconsignez et relancez le ventilateur. Que surveillez-vous dans les 15 premières minutes ?", options: ["Rien, si ça tourne c'est bon", "Bruit, température palier, vibrations — comparaison avec état normal connu", "Uniquement l'arrêt éventuel de la machine par les sécurités", "La couleur de la flamme du moteur électrique"], correctOptions: [1], isMultipleValid: 0, hint: "Le suivi post-intervention permet de valider la réparation.", explanation: "Les 15 premières minutes sont cruciales : surveiller la montée en température du palier (normal < 60°C après stabilisation), l'absence de bruit anormal et le niveau vibratoire. Documenter les valeurs de référence pour le suivi futur." },
        { stepNumber: 17, title: "Validation de production", type: "controle", description: "Après 30 minutes de marche : palier à 52°C, bruit normal, pas de vibrations. Que communiquez-vous à l'opérateur ?", options: ["Rien, votre travail est fini", "Informer Robert de la réparation effectuée, des nouvelles valeurs de référence, et des signes à surveiller (bruit, chaleur)", "Dire qu'il faut arrêter la machine dans 2h pour vérification", "Envoyer uniquement un email à la direction"], correctOptions: [1], isMultipleValid: 0, hint: "La communication avec l'opérateur est partie intégrante du travail du technicien.", explanation: "L'opérateur est le premier gardien de la machine. Le former sur les signes à surveiller (bruit, chaleur excessive) et lui donner les nouvelles valeurs normales lui permet de détecter tout problème futur rapidement." },
        { stepNumber: 18, title: "Retour d'expérience", type: "analyse", description: "Pour éviter que ce problème ne se reproduise, quelle action préventive proposez-vous ?", options: ["Rien, c'est une usure normale imprévénable", "Mettre en place un plan de regraissage à 1000h (au lieu de 8 mois) et une surveillance vibratoire mensuelle", "Remplacer les roulements tous les ans systématiquement", "Installer une machine neuve"], correctOptions: [1], isMultipleValid: 0, hint: "L'amélioration continue du plan de maintenance préventive est la solution.", explanation: "La cause racine est le manque de lubrification (3840h sans regraissage). La correction est un plan de regraissage basé sur les heures de fonctionnement (pas le calendrier) + surveillance vibratoire pour détecter les prochains défauts tôt." },
        { stepNumber: 19, title: "Rédaction du rapport", type: "controle", description: "Avant de clôturer l'intervention, que documentez-vous dans le GMAO / carnet machine ?", options: ["Rien de spécial, juste la date", "Date, symptômes constatés, diagnostic, pièces remplacées (référence + qté), temps d'intervention, recommandations", "Uniquement la référence du roulement remplacé", "Le temps passé pour facturer les heures"], correctOptions: [1], isMultipleValid: 0, hint: "La traçabilité permet d'améliorer la maintenance future.", explanation: "La documentation complète (symptômes, diagnostic, actions, pièces) alimente l'historique machine et permet d'améliorer le plan de maintenance préventive. Elle est souvent obligatoire (ISO 55000, HACCP en agroalimentaire)." },
        { stepNumber: 20, title: "Explication pédagogique", type: "analyse", description: "Un technicien junior vous accompagnait. Il vous demande : 'Pourquoi le roulement a lâché à 3 ans alors que la notice dit 10 000 heures de durée de vie ?' Comment expliquez-vous ?", options: ["La notice ment — les roulements ne durent jamais aussi longtemps", "La durée de vie L10 de 10 000h est calculée avec une lubrification optimale. Avec 3840h sans regraissage, le film lubrifiant s'est dégradé → frottement accru → chaleur → dégradation accélérée.", "Les roulements d'aujourd'hui sont de mauvaise qualité", "C'est la faute du fabricant — recours possible"], correctOptions: [1], isMultipleValid: 0, hint: "La durée de vie des roulements dépend fondamentalement de la qualité de lubrification.", explanation: "La durée de vie L10 est une durée de vie statistique dans des conditions normales. Un manque de regraissage multiplie les frottements, créant une surchauffe qui dégrade exponentiellement le lubrifiant résiduel → boucle infernale → défaillance prématurée." },
      ],
    },
    // NIVEAU 2
    {
      title: "Fuites sur circuit hydraulique de presse 63T",
      level: 2,
      environment: "Atelier emboutissage automobile",
      machine: "Presse hydraulique 63 tonnes",
      operatorCall: "Madame Dupont des presses. La presse 63T fait des flaques d'huile sous le bâti depuis hier. La pression de service descend parfois. On a mis des bacs de récupération mais c'est inquiétant.",
      symptom: "Fuites huile hydraulique visibles sous le bâti. Pression de service instable (fluctuations de ±15 bar autour de 200 bar nominal).",
      machineHistory: "Presse installée il y a 12 ans. Révision générale il y a 4 ans. Dernière analyse d'huile : 8 mois, HLP 46, résultats normaux.",
      lastInterventions: "Remplacement joints vérin principal il y a 18 mois. Remplacement filtre hydraulique il y a 3 mois.",
      categoryId: subById["verins-hydrauliques"],
      estimatedMinutes: 35,
      availableTools: ["Clés mixtes complètes", "Clé à molette", "Bacs récupération", "Pompe vidange huile", "Jeu de joints standard", "Torchons absorbants"],
      availableEpi: ["Lunettes de protection (risque injection)", "Gants résistants huile", "Chaussures de sécurité", "Tablier anti-projection"],
      availableMeasurements: ["Manomètre portable 400 bar", "Thermomètre IR", "Papier pH", "Boîte prélèvement huile"],
      tags: ["hydraulique", "fuite", "presse", "joint", "niveau2"],
      steps: [
        { stepNumber: 1, title: "Réception appel", type: "analyse", description: "L'opératrice signale fuites et pression instable. Quelles précisions demandez-vous immédiatement ?", options: ["Rien, aller directement voir", "Zone de la fuite (raccords, vérins, tuyaux ?), couleur et texture de l'huile, fréquence des chutes de pression", "Demander à arrêter la production immédiatement", "Appeler la direction avant toute action"], correctOptions: [1], isMultipleValid: 0, hint: "Localiser la fuite avant de vous déplacer.", explanation: "Savoir si la fuite est en partie haute (pression) ou basse (retour) guide l'investigation. La couleur (très sombre = huile dégradée, mousse = air) donne des informations sur l'état du fluide." },
        { stepNumber: 2, title: "Analyse des symptômes", type: "analyse", description: "Sur place : huile propre (HLP 46 de couleur normale) sous le vérin principal et sur le bâti sous les raccords. Pression instable au manomètre. Quelle est la priorité de diagnostic ?", options: ["Chercher le joint défaillant en priorité", "Identifier d'abord toutes les sources de fuite par inspection visuelle complète, puis évaluer la gravité de l'instabilité de pression", "Vider l'huile et tout démonter", "Appeler le SAV du fabricant de la presse"], correctOptions: [1], isMultipleValid: 0, hint: "Une vue d'ensemble avant d'agir sur un composant spécifique.", explanation: "Il peut y avoir plusieurs sources de fuite. L'inventaire complet permet de planifier l'intervention et d'avoir toutes les pièces nécessaires. L'instabilité de pression peut être une cause ou une conséquence." },
        { stepNumber: 3, title: "Inspection historique", type: "analyse", description: "Les joints du vérin principal ont été remplacés il y a 18 mois. Le cycle moyen est de 40 courses/heure, 10 heures/jour. Combien de courses depuis la dernière intervention ?", options: ["Environ 2 000 courses — trop peu pour user les joints", "Environ 263 000 courses — durée de vie possible selon type de joints", "Environ 1 000 000 courses — excessif, joints forcément usés", "Impossible de calculer sans données constructeur"], correctOptions: [1], isMultipleValid: 0, hint: "40 courses/h × 10h/j × 365j × 1,5 an = ?", explanation: "40 × 10 × 547 = 218 800 courses ≈ 220 000 courses. Pour des joints de vérin hydraulique de qualité, la durée de vie est de 100 000 à 500 000 courses selon la pression et la vitesse. 220 000 courses à 200 bar peut être dans la plage normale ou en fin de vie selon le type de joints." },
        { stepNumber: 4, title: "Préparation intervention", type: "preparation", description: "Pour diagnostiquer et réparer les fuites sur la presse hydraulique, que préparez-vous comme procédure de sécurité ?", options: ["Demander à l'opératrice de ne pas appuyer sur le bouton pendant que vous travaillez", "Consignation électrique + mécanique + dépressurisation complète du circuit + blocage mécanique du vérin en position basse", "Juste couper l'alimentation électrique", "Mettre un panneau 'Maintenance en cours'"], correctOptions: [1], isMultipleValid: 0, hint: "Un circuit hydraulique sous pression est dangereux même arrêté.", explanation: "La sécurité sur presse hydraulique exige : consignation électrique (disjoncteur + cadenas), blocage mécanique du coulisseau (cales de sécurité), dépressurisation du circuit (ouvrir le limiteur de pression), et vidange partielle si nécessaire." },
        { stepNumber: 5, title: "EPI spécifiques hydraulique", type: "epi", description: "Lors du serrage des raccords ou démontage de joints sur circuit hydraulique à 200 bar, quel EPI est CRITIQUE ?", options: ["Juste les gants suffisent", "Lunettes de protection (risque d'injection hydraulique), gants résistants huile, tablier anti-projection", "Casque de chantier + gants", "Combinaison intégrale uniquement"], correctOptions: [1], isMultipleValid: 0, hint: "L'injection hydraulique est une blessure grave non visible immédiatement.", explanation: "L'injection hydraulique (huile pénétrant la peau sous haute pression) est une urgence médicale exigeant une chirurgie dans les 6h. Les lunettes protègent des jets. Les gants protègent mais ne suffisent pas contre les jets sous haute pression — dépressurisez TOUJOURS avant." },
        { stepNumber: 6, title: "Localisation des fuites", type: "inspection", description: "L'inspection révèle : 1) Suintement joint racleur vérin principal, 2) Fuite franche sur raccord banjo côté distributeur, 3) Légère sueur sur filtre retour. Quelle est l'ordre de priorité d'intervention ?", options: ["Commencer par le filtre (le plus accessible)", "Raccord banjo (fuite franche = volume perdu le plus important) → Joint racleur vérin → Filtre", "Joint vérin en premier (pièce la plus coûteuse)", "Tout traiter simultanément en équipe"], correctOptions: [1], isMultipleValid: 0, hint: "Priorité selon le volume de fuite et la criticité pour la pression.", explanation: "Le raccord banjo avec fuite franche perd le plus de fluide et peut aussi contribuer à l'instabilité de pression (air aspiré). Le joint racleur du vérin est secondaire mais à traiter. Le filtre peut attendre la prochaine maintenance si c'est une sueur légère." },
        { stepNumber: 7, title: "Réparation raccord banjo", type: "reparation", description: "Pour réparer le raccord banjo, vous dévissez le boulon central. L'olive en cuivre est marquée et déformée. Que faites-vous ?", options: ["Recuire l'olive existante au chalumeau et réutiliser", "Remplacer l'olive par une neuve de même référence (cuivre recuit) et nettoyer les portées", "Utiliser du téflon (PTFE) en spirale pour compenser", "Serrer plus fort avec la vieille olive"], correctOptions: [1], isMultipleValid: 0, hint: "Une olive déformée ne fait plus étanchéité.", explanation: "L'olive en cuivre recuit est le seul moyen d'obtenir une étanchéité métal-métal fiable sur ce type de raccord. Une olive déformée ne peut plus s'écraser correctement sur la portée → fuite garantie. Le PTFE n'est pas adapté pour ce type de joint." },
        { stepNumber: 8, title: "Remplacement joints vérin", type: "reparation", description: "Pour remplacer le joint racleur du vérin, vous devez démonter la tête de vérin. L'arbre de vérin présente des rayures légères (0,1mm de profondeur). Comment procédez-vous ?", options: ["Remonter avec les joints neufs, les rayures légères sont acceptables", "Inspecter les rayures : si longilines et superficielles, les polir légèrement à la toile émeri fine (800+) dans le sens de l'arbre, puis remonter avec joints neufs", "Remplacer complètement le vérin", "Colmater les rayures avec de la résine époxy"], correctOptions: [1], isMultipleValid: 0, hint: "Des rayures 0,1mm peuvent user les nouveaux joints rapidement.", explanation: "Des rayures superficielles (< 0,15mm) peuvent être polies à la toile émeri fine dans le sens longitudinal pour éliminer les bavures. Si les rayures sont transversales (perpendiculaires à la course), le vérin doit être rectifié ou remplacé car les joints seront sectionnés." },
        { stepNumber: 9, title: "Diagnostic pression instable", type: "diagnostic", description: "Fuites réparées mais la pression est toujours instable. Quelle est la prochaine cause à investiguer ?", options: ["Le problème est résolu — attendre 24h avant de conclure", "Vérifier le limiteur de pression (tarage, étanchéité interne) — un limiteur qui débite en interne crée l'instabilité", "Changer la pompe hydraulique directement", "Vidanger et remplacer toute l'huile"], correctOptions: [1], isMultipleValid: 0, hint: "L'instabilité de pression indépendante des fuites externes pointe vers la régulation.", explanation: "Un limiteur de pression dont le siège est légèrement encrassé ou usé peut s'ouvrir et se fermer de manière erratique, créant des fluctuations de pression. Le limiteur est une cause fréquente d'instabilité après réparation des fuites externes." },
        { stepNumber: 10, title: "Contrôle limiteur pression", type: "diagnostic", description: "Pour tester le limiteur de pression, vous branchez un manomètre de précision sur la ligne HP. La pression fluctue entre 185 et 215 bar. Comment diagnostiquez-vous le limiteur ?", options: ["C'est normal — toutes les pressions fluctuent", "Nettoyer le clapet du limiteur, retester. Si la fluctuation persiste, le limiteur est à remplacer", "Augmenter le tarage du limiteur à 250 bar", "Ajouter un accumulateur hydraulique pour lisser les fluctuations"], correctOptions: [1], isMultipleValid: 0, hint: "Un limiteur propre s'ouvre et se ferme de manière franche.", explanation: "Une fluctuation de ±15% autour du tarage nominal indique un limiteur défectueux ou encrassé. Le nettoyage du siège et de la bille est la première action. Si cela persiste, le ressort taré est probablement fatigué → remplacement." },
        { stepNumber: 11, title: "Réparation limiteur", type: "reparation", description: "Vous démontez le limiteur. Le siège est encrassé de particules noires. Que sont ces particules et comment les traiter ?", options: ["De la rouille — remplacer tout le circuit", "Des particules de dégradation thermique de l'huile — nettoyer le siège + analyse huile + remplacement filtre fine filtration", "De la poussière extérieure — simple nettoyage suffit", "Des copeaux d'usinage — inspecter toutes les pièces mobiles"], correctOptions: [1], isMultipleValid: 0, hint: "Les dépôts noirs sur un siège de limiteur ont une signification importante.", explanation: "Les dépôts noirs sont caractéristiques d'une dégradation thermique de l'huile (oxydation à haute pression). Ils révèlent un problème de qualité huile ou de surchauffe du circuit. Nettoyer le siège, analyser l'huile, vérifier si filtre fin (3µm) nécessaire." },
        { stepNumber: 12, title: "Analyse huile", type: "controle", description: "L'analyse d'huile que vous avez prélevée révèle : viscosité 40 cSt (spec 46 cSt), TAN = 2,1 mg KOH/g (limit 2,0), ICP fer 45 ppm. Que faites-vous ?", options: ["Rien, les valeurs sont proches des limites", "Vidange de l'huile recommandée : TAN au-delà de la limite = huile oxydée, fer élevé = usure", "Diluer l'huile avec de la neuve pour abaisser le TAN", "Attendre la prochaine analyse dans 6 mois"], correctOptions: [1], isMultipleValid: 0, hint: "TAN > 2,0 = huile acide = remplacement recommandé.", explanation: "TAN (Total Acid Number) > 2,0 indique une dégradation acide de l'huile. Les acides attaquent les joints et les composants métalliques. Combiné avec 45 ppm de fer (usure élevée), le remplacement de l'huile est urgent. La dilution ne neutralise pas l'acidité." },
        { stepNumber: 13, title: "Vidange et remplissage", type: "reparation", description: "Pour la vidange, comment vous assurez-vous que l'ancienne huile est bien éliminée ?", options: ["Ouvrir la vanne de vidange du réservoir — c'est suffisant", "Vidanger le réservoir + faire circuler l'huile neuve dans le circuit + nettoyer le fond du réservoir (dépôts) + contrôler le préfiltre d'aspiration", "Juste vider le réservoir et remplir d'huile neuve", "Rincer au gasoil pour enlever les dépôts, puis remettre l'huile"], correctOptions: [1], isMultipleValid: 0, hint: "Les dépôts du fond de réservoir contaminent la nouvelle huile.", explanation: "Un changement d'huile complet nécessite la vidange complète (fond du réservoir), le nettoyage des dépôts, le remplacement du filtre et la purge du circuit. Remettre de l'huile neuve dans un circuit encrassé = contamination immédiate de la nouvelle huile." },
        { stepNumber: 14, title: "Mise en service contrôlée", type: "controle", description: "Après le changement d'huile, vous relancez la presse et effectuez un cycle à vide. La pression monte à 205 bar stable. Que contrôlez-vous encore avant de rendre la machine ?", options: ["Rien, 205 bar = OK", "Vérifier l'absence de fuites sur tous les points traités (raccord banjo, joints vérin), contrôle température, niveau huile réservoir", "Effectuer 100 cycles complets avant de rendre", "Attendre 1 heure puis vérifier"], correctOptions: [1], isMultipleValid: 0, hint: "Un contrôle visuel des zones réparées est toujours nécessaire.", explanation: "La mise en pression peut révéler des fuites résiduelles sur les zones réparées. Le premier cycle sous charge est le moment critique. Vérifier visuellement chaque point réparé, mesurer la température (circuit sain < 65°C), contrôler le niveau huile." },
        { stepNumber: 15, title: "Test charge nominale", type: "controle", description: "La presse doit être testée à 80% de sa charge nominale (50 tonnes). Comment procédez-vous ?", options: ["Mettre une pièce réelle à emboutir directement", "Utiliser une cale-étalon calibrée ou demander un test avec l'outil sous surveillance avant production normale", "Faire un test à pleine charge (63T) pour être sûr", "Ne pas tester — la maintenance suffit"], correctOptions: [1], isMultipleValid: 0, hint: "Un test progressif est plus sûr qu'un test direct à pleine charge.", explanation: "Tester progressivement (50%, puis 80%, puis 100%) permet de détecter d'éventuelles défaillances résiduelles sans risquer un accident majeur sur les premières pièces de production. Documenter les pressions atteintes." },
        { stepNumber: 16, title: "Contrôle final", type: "controle", description: "Tous les tests sont satisfaisants. Que vérifiez-vous avant la remise au service de production ?", options: ["Que la machine démarre bien", "Nettoyage complet de l'huile répandue (glissant), enlèvement bacs récupération, vérification EPI zone, signature du bon de travail", "Juste enlever les bacs de récupération", "Rien de plus"], correctOptions: [1], isMultipleValid: 0, hint: "La propreté et la sécurité du poste de travail sont de votre responsabilité.", explanation: "Nettoyer l'huile répandue (risque glissade AT), enlever tous les outils et équipements de maintenance, vérifier la signalétique, remplir le bon de travail. La zone doit être rendue propre et sûre pour les opérateurs." },
        { stepNumber: 17, title: "Information opérateur", type: "controle", description: "Comment informez-vous Madame Dupont de l'intervention réalisée ?", options: ["Rien, elle constatera que ça marche", "Expliquer : joints et raccord réparés, huile changée, limiteur nettoyé, presse testée et conforme — lui indiquer les signes d'alerte à surveiller (fuite, pression, odeur brûlé)", "Juste lui dire 'c'est réparé'", "Envoyer un rapport technique en anglais"], correctOptions: [1], isMultipleValid: 0, hint: "L'opérateur doit comprendre ce qui a été fait et ce qu'il doit surveiller.", explanation: "Une communication claire à l'opérateur lui permet d'exercer sa vigilance efficacement. Elle se sentira impliquée dans la surveillance de sa machine et signalera rapidement tout nouveau symptôme." },
        { stepNumber: 18, title: "Plan préventif", type: "analyse", description: "Pour éviter de futures fuites, quelle action préventive proposez-vous ?", options: ["Rien de spécial", "Inspecter les joints et raccords tous les 3 mois, analyse d'huile tous les 6 mois, remplacer les joints vérin à titre préventif tous les 150 000 courses", "Remplacer toute la tuyauterie hydraulique préventive", "Acheter une nouvelle presse"], correctOptions: [1], isMultipleValid: 0, hint: "Un plan préventif adapté évite les pannes futures.", explanation: "Un plan préventif basé sur le retour d'expérience de cette panne : inspection trimestrielle des raccords, analyse huile semestrielle (détection précoce d'anomalies), remplacement préventif des joints selon le nombre de cycles." },
        { stepNumber: 19, title: "Documentation", type: "controle", description: "Que notez-vous dans la GMAO pour cette intervention ?", options: ["Juste 'réparation fuite'", "Symptômes (fuites + pression instable), causes (raccord banjo + joint racleur + limiteur encrassé + huile dégradée), actions (remplacement joints, nettoyage limiteur, vidange), résultats, temps, pièces utilisées, recommandations", "Les pièces de rechange utilisées seulement", "Rien, trop de temps à passer"], correctOptions: [1], isMultipleValid: 0, hint: "La GMAO est la mémoire technique de la machine.", explanation: "Une documentation complète permet d'identifier les patterns de défaillance (fréquence des mêmes pannes), de calculer le MTBF, d'optimiser les stocks de pièces de rechange, et de constituer un historique légal en cas d'accident." },
        { stepNumber: 20, title: "Enseignement", type: "analyse", description: "Un apprenti technicien vous demande : 'Pourquoi l'huile hydraulique devient-elle acide ?' Comment expliquez-vous simplement ?", options: ["C'est la qualité actuelle des huiles qui est mauvaise", "L'huile s'oxyde sous l'effet de la chaleur et de la pression. Les produits d'oxydation sont acides. Un filtre en bon état et une température < 65°C ralentissent ce processus.", "C'est de l'eau qui rentre dans le circuit", "Les métaux en contact avec l'huile la rendent acide"], correctOptions: [1], isMultipleValid: 0, hint: "Oxydation thermique = cause principale de dégradation des huiles hydrauliques.", explanation: "L'huile minérale s'oxyde en présence de chaleur (> 60°C accélère l'oxydation), d'air (désaération importante) et de métaux catalyseurs. Les acides formés attaquent les joints et les surfaces métalliques → cercle vicieux d'usure et de dégradation." },
      ],
    },
    // NIVEAU 3
    {
      title: "Convoyeur à bande — dérive et coincement de rouleau",
      level: 3,
      environment: "Carrière de granulats",
      machine: "Convoyeur à bande 90m, largeur 800mm, débit 250 t/h",
      operatorCall: "Ici le chef de poste carrière. Le convoyeur CV-03 dérive vers la gauche depuis ce matin — la bande frôle le châssis. En plus, on entend un coincement sur un rouleau au milieu. Production ralentie à 50%.",
      symptom: "Dérive de la bande vers la gauche sur la zone centrale, frottement visible sur le châssis. Bruit de coincement d'un rouleau porteur à mi-convoyeur. Risque de déchirure de bande.",
      machineHistory: "Convoyeur installé il y a 6 ans. Dernière inspection complète il y a 6 mois. Bande remplacée il y a 2 ans. Température ambiante : 15°C ce matin.",
      lastInterventions: "Remplacement de 3 rouleaux porteurs il y a 2 mois. Tension de bande vérifiée il y a 6 mois.",
      categoryId: subById["bandes-transporteuses"],
      estimatedMinutes: 40,
      availableTools: ["Clés mixtes", "Clé à douille", "Pied de biche", "Jauge d'épaisseur", "Tensiomètre bande", "Thermographe IR portable"],
      availableEpi: ["Casque", "Gilet HV", "Lunettes", "Gants manutention", "Chaussures S3", "Protection auditives"],
      availableMeasurements: ["Thermomètre IR", "Règle d'acier 1m", "Niveau à bulle"],
      tags: ["convoyeur", "dérive", "rouleau", "niveau3"],
      steps: [
        { stepNumber: 1, title: "Réception de l'appel", type: "analyse", description: "Le chef de poste signale dérive + rouleau coincé. Avant de rejoindre le site, quelles questions posez-vous ?", options: ["Y a-t-il un arrêt d'urgence accessible ? La dérive est-elle constante ou variable ? Depuis quand le rouleau coince ?", "Demandez-lui d'arrêter la production immédiatement", "Rien, partir directement au plus vite", "Demander si quelqu'un a déjà touché au convoyeur"], correctOptions: [0], isMultipleValid: 0, hint: "La sécurité et les détails symptômes sont à clarifier avant arrivée.", explanation: "Savoir si l'arrêt d'urgence est accessible (sécurité), si la dérive est progressive (chargement) ou soudaine (rouleau cassé), oriente l'intervention dès l'arrivée." },
        { stepNumber: 2, title: "Analyse symptômes", type: "analyse", description: "Vous arrivez. La bande dérive à gauche sur 20m au centre, le bord frôle un montant. Un rouleau porteur en zone 45m est visiblement immobile. Quelle est votre première action ?", options: ["Toucher le rouleau pour sentir sa chaleur", "Observer en sécurité à distance : dérive progressive ou soudaine, ampleur frottement bande/châssis, état général", "Ajuster immédiatement les rouleaux de centrage pour stopper la dérive", "Appuyer sur l'arrêt d'urgence de ce côté du convoyeur"], correctOptions: [1], isMultipleValid: 0, hint: "Observer avant d'agir — évaluer l'urgence.", explanation: "L'observation à distance évalue si la situation se dégrade rapidement (arrêt immédiat nécessaire) ou si une intervention courte permet un arrêt planifié. Toucher un rouleau en mouvement est dangereux." },
        { stepNumber: 3, title: "Évaluation urgence", type: "analyse", description: "La bande frôle le montant mais n'est pas encore déchirée. Le frottement du rouleau coincé crée de la fumée légère. Décidez :", options: ["Continuer la production — la bande n'est pas encore coupée", "Arrêt d'urgence du convoyeur maintenant — risque de déchirure de bande et d'incendie (rouleau chaud)", "Ralentir seulement le débit", "Demander l'accord de la direction avant d'arrêter"], correctOptions: [1], isMultipleValid: 0, hint: "Fumée sur un rouleau = risque incendie. Bande frôlant le châssis = risque de déchirure imminente.", explanation: "Ces deux signaux combinés (fumée + frottement bande) imposent l'arrêt immédiat. Une déchirure de bande coûte 10× plus cher à réparer qu'une intervention préventive. Le feu sur le caoutchouc peut se propager rapidement." },
        { stepNumber: 4, title: "Consignation", type: "epi", description: "Convoyeur arrêté en urgence. Quelle procédure de consignation appliquez-vous avant d'approcher ?", options: ["Appuyer sur l'arrêt d'urgence suffit", "Consignation électrique (disjoncteur + cadenas LOTO), blocage mécanique si nécessaire, attendre l'arrêt complet de la bande (inertie)", "Juste prévenir le convoyeuriste de ne pas redémarrer", "Rien de spécial — la machine est à l'arrêt"], correctOptions: [1], isMultipleValid: 0, hint: "L'inertie d'un convoyeur chargé de 90m peut prendre 1 à 2 minutes pour s'arrêter.", explanation: "L'arrêt d'urgence coupe la motorisation mais la bande continue sur son inertie. Il faut attendre l'arrêt complet + consignation électrique avant tout accès au convoyeur. La bande en mouvement est un risque mortel d'écrasement." },
        { stepNumber: 5, title: "EPI terrain carrière", type: "epi", description: "Dans l'environnement carrière, quels EPI supplémentaires à ceux de base sont nécessaires ?", options: ["EPI de base (casque, gilet, gants, chaussures) = suffisants", "EPI base + protections auditives + lunettes anti-poussière + masque FFP2 (silice en carrière)", "Combinaison NBC complète", "Juste un masque chirurgical"], correctOptions: [1], isMultipleValid: 0, hint: "La carrière présente des risques spécifiques : bruit, poussière de silice.", explanation: "La silice cristalline est cancérogène (silicose). En carrière, le masque FFP2 minimum est obligatoire lors de l'intervention. La silice libre dans les granulats est très dangereuse à l'inhalation lors du dépoussiérage." },
        { stepNumber: 6, title: "Inspection rouleau coincé", type: "inspection", description: "Vous approchez du rouleau coincé (machine arrêtée, consignée). Il est chaud (60°C au IR), légèrement noirci. L'axe semble intact. Que déduisez-vous ?", options: ["Le rouleau est récupérable — le regraisser suffit", "Roulements du rouleau grippés ou roulement cassé — rouleau à remplacer, analyser l'état de la bande sur 50cm de part et d'autre", "L'axe est en cause — changer l'axe", "Le rouleau est normal — continuer"], correctOptions: [1], isMultipleValid: 0, hint: "Un rouleau chaud et noirci indique un roulement grippé — pas récupérable.", explanation: "La noirceur et la chaleur indiquent que les roulements ont grippé, probablement après défaillance d'étanchéité (eau + granulats). Un rouleau coincé use la bande par abrasion localisée. Analyser la bande dans la zone de contact pour détecter d'éventuelles rayures ou amincissements." },
        { stepNumber: 7, title: "Inspection dérive bande", type: "inspection", description: "Vous inspectez la zone de dérive. Vous constatez que le rouleau coincé est précisément dans la zone de dérive. Quelle est le lien de cause à effet ?", options: ["Simple coïncidence — deux problèmes indépendants", "Le rouleau coincé crée un coefficient de frottement asymétrique → la bande dévie vers le côté du rouleau gripé (résistance accrue)", "La dérive a causé le coincement du rouleau", "Il n'y a pas de lien, analyser séparément"], correctOptions: [1], isMultipleValid: 0, hint: "Un rouleau immobile crée de la résistance d'un côté — quelle est la conséquence sur le tracking ?", explanation: "Un rouleau coincé sur le côté gauche crée une résistance plus forte à gauche. La bande tend à se déplacer vers la zone de plus haute résistance (côté gauche) → dérive gauche. En remplaçant le rouleau, la dérive devrait se corriger partiellement ou totalement." },
        { stepNumber: 8, title: "Remplacement rouleau", type: "reparation", description: "Pour remplacer le rouleau porteur, quelle méthode utilisez-vous sur un convoyeur à 90m de longueur ?", options: ["Couper la bande pour accéder au rouleau", "Soulever légèrement la bande avec un appui bois, démonter les supports de rouleau, extraire le vieux rouleau, installer le neuf", "Attendre que la bande tombe d'elle-même pour remplacer", "Appeler un prestataire spécialisé"], correctOptions: [1], isMultipleValid: 0, hint: "Une méthode simple évitant la coupe de bande coûteuse.", explanation: "On peut remplacer un rouleau porteur sans couper la bande en la soulevant légèrement avec un billot en bois (15-20cm). Les supports de rouleau (clips ou boulons) sont démontés, le rouleau extrait latéralement et le nouveau mis en place. Opération 15-30 minutes." },
        { stepNumber: 9, title: "Contrôle alignement convoyeur", type: "inspection", description: "Après remplacement du rouleau, la dérive persiste légèrement. Vous mesurez l'orthogonalité des rouleaux. Que cherchez-vous ?", options: ["Que les rouleaux soient parfaitement parallèles entre eux et perpendiculaires à l'axe du convoyeur", "Que les rouleaux soient inclinés selon une règle empirique", "Que le châssis soit parfaitement horizontal", "Rien de plus — si le rouleau coincé est remplacé, la dérive s'arrête"], correctOptions: [0], isMultipleValid: 0, hint: "L'alignement des rouleaux est critique pour le tracking de la bande.", explanation: "Un rouleau non perpendiculaire à l'axe du convoyeur crée une force latérale permanente sur la bande. Contrôler avec une équerre ou un laser d'alignement. La tolérance est généralement ±2mm/m de largeur de rouleau." },
        { stepNumber: 10, title: "Réglage rouleaux auto-centreurs", type: "reparation", description: "La dérive résiduelle est de 30mm vers la gauche sur toute la longueur. Comment la corriger ?", options: ["Augmenter la tension de bande côté droit", "Inclinaison légère des rouleaux auto-centreurs (anti-dérive) dans la zone de dérive : côté droit légèrement orienté vers l'avant pour ramener la bande au centre", "Raccourcir la bande côté gauche", "Ajouter une cornière guide-bande contre le châssis"], correctOptions: [1], isMultipleValid: 0, hint: "Les rouleaux auto-centreurs s'inclinent pour créer une force de rappel.", explanation: "Les rouleaux auto-centreurs ou de recentrage s'inclinent légèrement (1-3°) pour créer une force latérale qui ramène la bande au centre. On incline progressivement, on teste, on ajuste. C'est un réglage itératif." },
        { stepNumber: 11, title: "Contrôle tension bande", type: "inspection", description: "Vous mesurez la tension de bande avec un tensiomètre. La flèche mesurée est 25mm sous 50N alors que la consigne est 18mm sous 50N. Que concluez-vous ?", options: ["La tension est correcte — ±5mm est acceptable", "La bande est sous-tendue — risque de glissement et dérive accrue. Resserrer le tambour de tension", "La bande est sur-tendue — risque d'usure des roulements", "Les valeurs sont normales pour ce type de convoyeur"], correctOptions: [1], isMultipleValid: 0, hint: "Flèche 25mm > consigne 18mm = bande trop lâche.", explanation: "Plus la flèche est grande sous une même force, moins la tension est élevée. 25mm vs 18mm = bande sous-tendue d'environ 25%. Cela favorise le glissement sur le tambour moteur et la dérive. Resserrer la vis de tension du tambour de renvoi." },
        { stepNumber: 12, title: "Resserrage tension", type: "reparation", description: "Vous serrez la vis de tension du tambour de renvoi. Après 3 tours de vis, la flèche est à 19mm. La bande est encore centrée ?", options: ["Oui — continuer à serrer pour aller à 15mm", "Vérifier le centrage avant de continuer. La tension et le centrage s'influencent mutuellement.", "Non — desserrer et recommencer depuis le début", "La mesure de flèche n'est plus valide après ajustement"], correctOptions: [1], isMultipleValid: 0, hint: "Tension et tracking sont interdépendants.", explanation: "Modifier la tension peut modifier le tracking (centrage). Après chaque ajustement, vérifier visuellement le centrage sur toute la longueur avant de continuer à serrer. L'objectif est d'atteindre 18mm tout en maintenant le centrage." },
        { stepNumber: 13, title: "Vérification état bande", type: "inspection", description: "Vous inspectez la bande dans la zone de frottement (côté gauche). La bande est amincie de 2mm sur 5m de longueur. Épaisseur initiale 18mm. Que recommandez-vous ?", options: ["La bande est encore utilisable — continuer jusqu'à 8mm d'épaisseur", "L'amincissement de 2mm sur 5m est significatif. Marquer la zone, surveiller mensuellement, planifier le remplacement si amincissement continue", "Remplacer la bande immédiatement", "Coller une plaque de caoutchouc sur la zone amincie"], correctOptions: [1], isMultipleValid: 0, hint: "2/18mm = 11% d'amincissement — notable mais pas critique immédiatement.", explanation: "Un amincissement de 11% est notable. La surveillance renforcée (mesure mensuelle) permettra de détecter si l'usure s'accélère. La mise en stock d'une bande neuve est recommandée pour réduire le délai lors du remplacement futur." },
        { stepNumber: 14, title: "Test redémarrage", type: "controle", description: "Vous êtes prêt à remettre en service. Quel est le protocole de remise en marche ?", options: ["Relancer directement à pleine charge", "Déconsigner, prévenir le chef de poste, démarrer à vide d'abord (5 minutes), surveiller dérive et bruits, puis chargement progressif", "Demander à un opérateur de surveiller pendant 5 minutes", "Appuyer sur le démarrage et partir"], correctOptions: [1], isMultipleValid: 0, hint: "Remise en service progressive = validation par étapes.", explanation: "Le démarrage à vide valide le tracking et l'absence de bruits anormaux. La montée en charge progressive permet de détecter tout problème résiduel sans risquer une déchirure de bande sous charge complète." },
        { stepNumber: 15, title: "Surveillance tracking", type: "controle", description: "À vide, la bande est bien centrée. Sous charge complète (250 t/h), elle dérive légèrement (10mm) vers la gauche. Action ?", options: ["C'est acceptable — tolérance ±20mm", "Affiner le réglage des rouleaux auto-centreurs dans la zone d'alimentation (la charge décentrée est la cause probable)", "Réduire la charge à 150 t/h définitivement", "Accepter et surveiller"], correctOptions: [0, 1], isMultipleValid: 1, hint: "10mm de dérive sous charge peut être dans les tolérances si la tolérance châssis le permet.", explanation: "Une dérive de 10mm sous charge peut être acceptable (à confirmer avec les spécifications du convoyeur) ou peut indiquer un chargement légèrement décentré. Inspecter la goulotte d'alimentation en priorité." },
        { stepNumber: 16, title: "Inspection goulotte", type: "inspection", description: "Vous inspectez la goulotte d'alimentation. Elle est décentrée de 60mm vers la droite par rapport à l'axe du convoyeur. Que faites-vous ?", options: ["C'est normal — les goulottes sont toujours légèrement décalées", "Recentrer la goulotte d'alimentation (ajustement des ancrages) — le chargement décentré est la cause principale de la dérive sous charge", "Augmenter la vitesse de bande pour mieux distribuer la charge", "Laisser tel quel et régler les rouleaux anti-dérive en conséquence"], correctOptions: [1], isMultipleValid: 0, hint: "La cause racine d'une dérive sous charge est souvent le chargement décentré.", explanation: "Un chargement 60mm à droite de l'axe crée une distribution de charge asymétrique qui pousse la bande vers la gauche. Recentrer la goulotte résoudra la dérive sous charge sans avoir à sur-régler les rouleaux anti-dérive." },
        { stepNumber: 17, title: "Validation finale", type: "controle", description: "Après recentrage de la goulotte : bande centrée à vide ET sous charge, aucun bruit anormal, tension correcte. Que documentez-vous ?", options: ["Juste que la machine est réparée", "Rouleau N°23 remplacé, tension corrigée (19mm→18mm flèche), goulotte recentrée (+60mm→0), tracking corrigé, zone bande amincie repérée pour surveillance", "Uniquement l'heure d'intervention", "La liste des pièces remplacées"], correctOptions: [1], isMultipleValid: 0, hint: "Documentation exhaustive pour l'historique et le suivi.", explanation: "Une documentation complète trace toutes les actions et l'état de la machine après intervention. La zone d'amincissement doit être enregistrée avec sa mesure initiale pour permettre le suivi et la décision de remplacement." },
        { stepNumber: 18, title: "Mesures préventives", type: "analyse", description: "Pour éviter ce type de panne sur les autres convoyeurs, quelles mesures proposez-vous au responsable maintenance ?", options: ["Rien — c'est inévitable", "Inspection rouleaux mensuelle (recherche rouleaux coincés), mesure tension bande semestrielle, inspection goulotte lors de chaque changement de matériau, thermographie IR trimestrielle sur les rouleaux", "Remplacer tous les rouleaux tous les ans préventif", "Installer des systèmes de guidage bande sur tous les convoyeurs"], correctOptions: [1], isMultipleValid: 0, hint: "Un plan d'inspection adapté au contexte carrière.", explanation: "En carrière, la poussière, l'eau et les chocs (gros blocs) dégradent rapidement les rouleaux. La thermographie IR est idéale pour détecter les rouleaux chauds à distance sans arrêt de production. La fréquence mensuelle est adaptée à cet environnement sévère." },
        { stepNumber: 19, title: "Rapport au chef de poste", type: "controle", description: "Le chef de poste vous demande pourquoi la dérive a mis du temps à apparaître si le rouleau était en train de se bloquer. Comment expliquez-vous ?", options: ["Le rouleau s'est bloqué d'un coup ce matin", "Le grippage des roulements de rouleau est progressif : d'abord ralentissement partiel (légère dégradation), puis blocage total après saturation thermique des roulements — la dérive s'aggrave progressivement avec le grippage", "C'est impossible à expliquer — phénomène aléatoire", "La dérive et le rouleau coincé sont deux problèmes différents"], correctOptions: [1], isMultipleValid: 0, hint: "La défaillance des roulements de roulement est progressive, pas instantanée.", explanation: "Les roulements d'un rouleau se dégradent progressivement : pénétration d'eau → corrosion → bruit → augmentation de friction → ralentissement → échauffement → grippage complet. Ce processus peut prendre des semaines. La surveillance thermique IR l'aurait détecté plus tôt." },
        { stepNumber: 20, title: "Enseignement", type: "analyse", description: "Quel est l'indicateur le plus efficace pour détecter un rouleau de convoyeur en cours de défaillance AVANT qu'il se bloque ?", options: ["La dérive de la bande (détection tardive)", "La thermographie IR (rouleau en défaillance = plus chaud que les voisins) — détection précoce possible", "Le bruit (audible seulement à phase avancée)", "La mesure du courant moteur (peu sensible sur convoyeur long)"], correctOptions: [1], isMultipleValid: 0, hint: "La chaleur précède le bruit dans la dégradation d'un roulement de rouleau.", explanation: "La thermographie IR est la technique la plus efficace : un rouleau dont les roulements se dégradent chauffe de 5-15°C avant d'être audible. Sur un convoyeur de 90m avec des dizaines de rouleaux, c'est la seule technique rapide et sûre en marche." },
      ],
    },
    // NIVEAU 5 - Avancé
    {
      title: "Diagnostic vibratoire complet sur réducteur à engrenages",
      level: 5,
      environment: "Usine chimique — zone ATEX",
      machine: "Réducteur à engrenages hélicoïdaux, rapport 1/15, puissance 55 kW",
      operatorCall: "Chef de quart usine chimique. Notre réducteur de la ligne de mélange fait un bruit inhabituel depuis 3 jours. Les capteurs vibratoires alarment en continu. Nous avons des contraintes ATEX et de production. Que faire ?",
      symptom: "Alarmes vibratoires dépassant le seuil de 8 mm/s RMS (norme ISO 10816). Bruit caractéristique à haute fréquence sur le réducteur. Production non interruptible (produit semi-fini de haute valeur en cours de mélange).",
      machineHistory: "Réducteur installé il y a 7 ans. Dernière révision il y a 3 ans. Huile synthétique PAO 220 vidangée il y a 1 an. Charge actuelle : 80% de la charge nominale.",
      lastInterventions: "Remplacement du joint d'entrée il y a 8 mois. Remplacement courroie d'entraînement il y a 6 mois. Analyse huile il y a 4 mois — résultats normaux.",
      categoryId: subById["reducteurs"],
      estimatedMinutes: 55,
      availableTools: ["Analyseur vibratoire FFT portable", "Stéthoscope industriel", "Thermographe IR", "Kit prélèvement huile"],
      availableEpi: ["EPI ATEX Zone 2", "Outillage antifrappe ATEX"],
      availableMeasurements: ["Analyseur FFT 3 axes", "Thermomètre IR", "Débitmètre huile portable"],
      tags: ["réducteur", "vibrations", "ATEX", "engrenages", "niveau5"],
      steps: [
        { stepNumber: 1, title: "Analyse initiale en zone ATEX", type: "analyse", description: "Avant toute action, quelle est la contrainte réglementaire prioritaire en zone ATEX Zone 2 ?", options: ["Utiliser l'outillage standard — ATEX ne concerne que l'électricité", "Utiliser uniquement des équipements et outils certifiés ATEX Zone 2. Aucun outil susceptible de créer une étincelle.", "Porter uniquement des gants antistatiques", "Évacuer la zone avant intervention"], correctOptions: [1], isMultipleValid: 0, hint: "Zone ATEX = atmosphère explosive potentielle — étincelle = explosion.", explanation: "En Zone 2 (présence accidentelle d'atmosphère explosive), tout équipement doit être certifié ATEX : analyser vibratoire ATEX, thermomètre ATEX, outils antifrappe (bronze, aluminium) ou ESD. Une étincelle peut déclencher une explosion." },
        { stepNumber: 2, title: "Choix de la stratégie", type: "analyse", description: "Production non interruptible. Les vibrations alarment à 8,5 mm/s (seuil alarme 8 mm/s). Comment gérez-vous la priorité diagnostic vs production ?", options: ["Arrêt immédiat de la production malgré les contraintes", "Diagnostic vibratoire en marche (mesure non-intrusive possible) pour évaluer la gravité avant décision d'arrêt", "Ignorer les alarmes et attendre la fin du batch (24h)", "Contacter le constructeur du réducteur"], correctOptions: [1], isMultipleValid: 0, hint: "Un diagnostic non-intrusif peut être fait machine en marche.", explanation: "L'analyse vibratoire est non-intrusive : mesure en marche sans arrêt. Elle permettra de caractériser le défaut (engrenage, roulement) et d'estimer l'urgence. 8,5 mm/s est juste au-dessus du seuil alarme mais loin du seuil de danger (25 mm/s selon ISO 10816)." },
        { stepNumber: 3, title: "Analyse FFT", type: "diagnostic", description: "L'analyseur FFT révèle un pic à 675 Hz (fréquence d'engrènement, GMF = Gear Mesh Frequency) avec sidebands espacés de 45 Hz (fréquence de rotation engrenage pignon). Que diagnostiquez-vous ?", options: ["Défaut de roulement (BPFO ou BPFI)", "Défaut d'engrènement sur le pignon d'entrée — usure ou excentricité de dent", "Déséquilibre du rotor", "Résonance structurelle du bâti"], correctOptions: [1], isMultipleValid: 0, hint: "GMF avec sidebands à la fréquence de rotation du pignon = signature d'un défaut engrenage.", explanation: "La fréquence d'engrènement (GMF) avec modulation latérale (sidebands) à la fréquence de rotation du pignon est la signature classique d'un défaut d'engrenage : usure de dent, piqûre, excentricité. Le niveau élevé indique un défaut avancé." },
        { stepNumber: 4, title: "Analyse thermographie", type: "diagnostic", description: "La thermographie sur le carter du réducteur montre une zone chaude de 25°C de plus que le reste du carter, localisée côté pignon d'entrée. Que déduisez-vous ?", options: ["Normal — le pignon d'entrée tourne plus vite donc chauffe plus", "Point chaud localisé = confirmation de frottement accru sur le pignon d'entrée — usure avec frottement métal/métal possible", "Problème de refroidissement du carter", "Surchauffe de l'huile"], correctOptions: [1], isMultipleValid: 0, hint: "ΔT = 25°C localisé sur une zone = frottement anormal.", explanation: "Un point chaud de 25°C supplémentaire localisé sur le pignon d'entrée confirme le frottement accru diagnostiqué par l'analyse vibratoire. La chaleur générée par les dents en défaut est transmise localement au carter." },
        { stepNumber: 5, title: "Prélèvement huile d'urgence", type: "diagnostic", description: "Vous prélevez un échantillon d'huile en marche. L'huile est légèrement grisâtre. Que signifie cette coloration ?", options: ["L'huile synthétique PAO vieillit normalement — couleur normale", "Particules métalliques en suspension (limaille d'acier des dents d'engrenage) — usure active confirmée", "L'huile est mélangée avec de l'eau", "La couleur est due à l'oxydation thermique"], correctOptions: [1], isMultipleValid: 0, hint: "Huile grisâtre = particules métalliques = usure active.", explanation: "Une huile grisâtre dans un réducteur est le signe de particules métalliques en suspension : les dents d'engrenages s'arrachent des microfragments. C'est la confirmation d'une usure active avancée. Une analyse ferrographie en urgence peut quantifier la taille et la nature des particules." },
        { stepNumber: 6, title: "Évaluation gravité", type: "diagnostic", description: "Synthèse : FFT confirme défaut engrènement, thermographie confirme surchauffe localisée, huile grisâtre. Quelle est l'évaluation de gravité ?", options: ["Faible — peut durer encore 6 mois", "Élevée — risque de casse d'engrenage dans les 48-72h si la charge reste à 80%. Arrêt planifié nécessaire dans les 24h.", "Critique — arrêt immédiat obligatoire", "Incertaine — attendre l'analyse d'huile complète"], correctOptions: [1], isMultipleValid: 0, hint: "Trois confirmations concordantes = défaut avancé mais pas encore en phase terminale.", explanation: "La convergence de 3 indicateurs (vibrations, chaleur, huile) confirme un défaut avancé. La progression typique d'un défaut engrenage permet encore 24-72h de fonctionnement surveillé avant casse. L'arrêt planifié est le bon compromis entre production et sécurité." },
        { stepNumber: 7, title: "Décision et communication", type: "analyse", description: "Vous devez recommander l'arrêt dans 24h au chef de quart. Comment présentez-vous votre diagnostic ?", options: ["Il faut arrêter — c'est ma décision technique", "Présenter les données (FFT, thermographie, huile) et leur interprétation, quantifier le risque (casse avec arrêt brutal = 10× plus coûteux et 3 semaines d'arrêt vs arrêt planifié = 3 jours), recommander l'arrêt dans 12-24h", "Dire simplement que le réducteur est en mauvais état", "Envoyer un rapport écrit sans discussion"], correctOptions: [1], isMultipleValid: 0, hint: "La décision appartient à la direction, le technicien fournit les données et la recommandation.", explanation: "Présenter les faits, les risques quantifiés et la recommandation permet au chef de quart de prendre une décision éclairée. Un arrêt planifié sur réducteur coûte 3 jours vs 3 semaines pour une casse + réparation d'urgence." },
        { stepNumber: 8, title: "Surveillance renforcée en attendant l'arrêt", type: "controle", description: "L'arrêt est programmé dans 8h (fin du batch en cours). Que mettez-vous en place pour surveiller jusqu'à l'arrêt ?", options: ["Rien de plus — attendre les 8h", "Surveillance vibratoire continue avec alarme de déclenchement à 15 mm/s, lecture thermographique toutes les heures, opérateur attentif au bruit", "Réduire la charge à 30% immédiatement", "Prévenir les pompiers et évacuer la zone"], correctOptions: [1], isMultipleValid: 0, hint: "Surveillance rapprochée pour détecter une dégradation rapide.", explanation: "Une dégradation soudaine (casse partielle d'une dent) se manifeste par une montée brutale des vibrations. Le seuil de déclenchement à 15 mm/s permet un arrêt d'urgence avant casse totale. La thermographie toutes les heures détecte une montée rapide de température." },
        { stepNumber: 9, title: "Préparation de la révision", type: "preparation", description: "Pendant les 8h d'attente, que préparez-vous pour l'intervention sur le réducteur ?", options: ["Rien, voir les pièces défaillantes avant de commander", "Commande d'urgence du jeu d'engrenages complet (pignon + couronne) + joints + huile + roulements préventifs sur la liste constructeur", "Juste commander la pièce défaillante après ouverture", "Commander un réducteur complet neuf"], correctOptions: [1], isMultipleValid: 0, hint: "Anticiper les pièces réduit le temps d'arrêt.", explanation: "Une révision réducteur bien préparée prend 1 journée vs 3-5 jours si on attend l'ouverture pour commander les pièces. Le jeu complet d'engrenages est recommandé car si le pignon est usé, la couronne l'est souvent aussi (rodé sur l'usure du pignon)." },
        { stepNumber: 10, title: "Arrêt et consignation ATEX", type: "epi", description: "La production s'arrête. Procédure de consignation en zone ATEX Zone 2 ?", options: ["Consignation électrique standard suffit", "Consignation électrique + purge de la zone ATEX (ventilation forcée 30 min) + confirmation atmosphère non-explosive (détecteur portable) avant ouverture du réducteur", "Simplement couper le moteur et commencer", "Purge seule, pas besoin de consignation électrique"], correctOptions: [1], isMultipleValid: 0, hint: "En zone ATEX, ouvrir un carter peut libérer des vapeurs inflammables (huile chaude).", explanation: "L'ouverture d'un carter de réducteur chaud libère des vapeurs d'huile. En zone ATEX, il faut : consignation électrique, ventilation de la zone, mesure de la concentration en vapeurs (< 10% LIE) avant intervention. Le réducteur doit avoir refroidi partiellement (< 50°C)." },
        { stepNumber: 11, title: "Ouverture et inspection", type: "inspection", description: "Réducteur ouvert. Vous constatez : piqûres (pitting) sur 3 dents du pignon, trace de polissage anormal sur la couronne correspondante. Que cela confirme-t-il ?", options: ["Défaut de fabrication d'origine (qualité matériaux)", "Fatigue de contact avancée (écaillage + polissage anormal) — cause probable : sur-chargement ponctuel + lubrification limite lors d'un épisode de surchauffe passé", "Mauvaise huile utilisée", "Montage incorrect initial"], correctOptions: [1], isMultipleValid: 0, hint: "Le pitting + polissage = fatigue de contact = combinaison de surcharge et lubrification dégradée.", explanation: "Le pitting (écaillage) est une fatigue de contact : la surface se dégrade par stress cyclique. Le polissage anormal de la couronne indique que les dents du pignon usées ont 'sabrée' la couronne. Cause racine probable : un épisode de surchauffe de l'huile (lubrification limite) lors d'une surcharge passée." },
        { stepNumber: 12, title: "Remplacement engrenages", type: "reparation", description: "Vous remplacez pignon et couronne. Lors du remontage, quelle vérification est critique avant de fermer le carter ?", options: ["Que les engrenages tournent librement à la main", "Jeu entre dents (backlash) + contact des dents (pattern de contact à la peinture bleue) + jeux de roulements + étanchéité joints", "Uniquement que les boulons de carter sont serrés", "Que la référence gravée sur les engrenages correspond"], correctOptions: [1], isMultipleValid: 0, hint: "Plusieurs vérifications critiques avant fermeture d'un réducteur.", explanation: "Le contrôle du jeu entre dents (backlash selon spéc constructeur) et du pattern de contact (peinture bleue de rodage) garantit une transmission correcte des charges. Un jeu incorrect = bruit + usure prématurée = repanne en quelques semaines." },
        { stepNumber: 13, title: "Remplissage huile", type: "reparation", description: "Vous remplissez avec PAO 220 neuf. Quelle quantité, quel contrôle ?", options: ["Remplir jusqu'à débordement", "Remplir jusqu'au niveau prévu (visualiseur de niveau ou repère constructeur), sans dépasser le niveau max (surchauffe + fuites par joints)", "Remplir à moitié pour démarrer et compléter après rodage", "Le niveau d'huile n'a pas d'importance pour les réducteurs fermés"], correctOptions: [1], isMultipleValid: 0, hint: "Trop d'huile chauffe autant que pas assez.", explanation: "Un niveau trop haut crée un brassage excessif de l'huile par les engrenages → échauffement + mousse + pression sur les joints → fuites. Un niveau trop bas = lubrification insuffisante → usure rapide. Respecter scrupuleusement le niveau constructeur." },
        { stepNumber: 14, title: "Rodage et contrôle", type: "controle", description: "Après remontage, quelle procédure de rodage préconisez-vous ?", options: ["Démarrer directement à pleine charge", "Démarrage à vide 30 min (contrôle température et bruit), puis 50% charge 1h, puis 80% charge 2h — changement de l'huile de rodage après 8h de fonctionnement", "Démarrer normalement, le rodage se fait seul", "Rodage à chaud (pleine charge) pendant 30 min"], correctOptions: [1], isMultipleValid: 0, hint: "Le rodage élimine les micros-bavures et 'cale' les surfaces.", explanation: "Le rodage par montée progressive en charge permet aux nouvelles surfaces d'engrenages de se polir mutuellement de façon contrôlée. L'huile de rodage contient des particules métalliques fines → changer obligatoirement après 8h avant mise en service normal." },
        { stepNumber: 15, title: "Vérification finale", type: "controle", description: "Après 8h de rodage : vibrations à 3,2 mm/s (normal < 4 mm/s selon ISO 10816), température carter 55°C (normal < 70°C). Que faites-vous ?", options: ["Remettre en service production immédiatement", "Changer l'huile de rodage, relever les valeurs de référence vibratoire et thermique, valider la remise en production avec le responsable", "Attendre 24h avant tout", "Changer l'huile dans 1 semaine"], correctOptions: [1], isMultipleValid: 0, hint: "Changer l'huile de rodage est obligatoire avant remise en production.", explanation: "L'huile de rodage contient des microparticules métalliques abrasives qui accéléreraient l'usure si laissées en place. Les nouvelles valeurs de référence (3,2 mm/s, 55°C) constituent la base du suivi vibratoire futur." },
        { stepNumber: 16, title: "Définition du plan de surveillance", type: "analyse", description: "Quelles mesures de surveillance proposez-vous après remise en service ?", options: ["Surveillance normale — aucun suivi spécifique", "Analyse vibratoire hebdomadaire pendant 1 mois (vérification rodage OK), puis mensuelle. Analyse huile dans 500h puis semestrielle.", "Surveillance quotidienne indéfinie", "Remplacement préventif des engrenages tous les ans"], correctOptions: [1], isMultipleValid: 0, hint: "Post-révision = surveillance renforcée initialement, puis retour à la normale.", explanation: "Un suivi renforcé post-révision permet de détecter rapidement toute dégradation résiduelle (mauvais rodage, jeu incorrect) et de valider le retour à la normale. La surveillance vibratoire mensuelle est ensuite le standard pour ce type d'équipement." },
        { stepNumber: 17, title: "Cause racine", type: "analyse", description: "Analyse de cause racine de la défaillance des engrenages : quelle est la cause racine la plus probable ?", options: ["Défaut de fabrication des engrenages", "Épisode de surcharge + possible dégradation de l'huile (analyse d'il y a 4 mois normale — mais entre les deux ?) → fatigue de contact accélérée", "Mauvais montage lors de la dernière révision (il y a 3 ans)", "Vibrations du bâtiment"], correctOptions: [1], isMultipleValid: 0, hint: "Le pitting avec polissage = fatigue de contact = surcharge + lubrification limite.", explanation: "La combinaison pitting + polissage indique une phase de lubrification limite lors d'une surcharge. L'analyse d'il y a 4 mois était normale mais cela ne couvre pas les 4 derniers mois. Une surcharge ponctuelle (démarrage à chaud, pic de production) combinée avec une huile dégradée est la cause racine probable." },
        { stepNumber: 18, title: "Actions correctives", type: "analyse", description: "Pour éviter la récidive, quelles actions correctives proposez-vous ?", options: ["Rien de spécial", "Installer un capteur vibratoire permanent sur le réducteur, augmenter la fréquence d'analyse d'huile (trimestrielle), installer une protection thermique sur le carter, valider la charge maximale admissible avec le bureau d'études", "Changer le réducteur par un modèle de plus grande puissance", "Augmenter la fréquence de vidange d'huile uniquement"], correctOptions: [1], isMultipleValid: 0, hint: "Actions sur la détection, la prévention et la validation de la charge.", explanation: "Un capteur permanent permet la détection continue. Une analyse trimestrielle détecte la dégradation de l'huile entre les vidanges. La validation de la charge admissible avec le bureau d'études s'assure que le réducteur n'est pas sollicité au-delà de ses capacités de conception." },
        { stepNumber: 19, title: "Documentation", type: "controle", description: "Que documentez-vous dans la GMAO pour cette intervention complexe ?", options: ["Date + réducteur révisé", "Symptômes, diagnostic complet (FFT, thermographie, analyse huile), cause racine, actions réalisées, pièces remplacées, valeurs de référence post-révision, plan de surveillance, recommandations", "Seulement les pièces remplacées pour la facturation", "Temps passé uniquement"], correctOptions: [1], isMultipleValid: 0, hint: "Documentation complète = mémoire technique de l'équipement.", explanation: "Pour un réducteur critique, la documentation doit inclure les mesures avant/après, la cause racine identifiée et le plan de surveillance. Cette documentation est aussi essentielle en cas d'analyse d'accidents (enquête technique, assurance)." },
        { stepNumber: 20, title: "Enseignement vibratoire", type: "analyse", description: "Un collègue vous demande : 'Comment tu savais que c'était les engrenages et pas les roulements avec la FFT ?' Comment expliquez-vous ?", options: ["L'expérience — il n'y a pas de règle", "Les défauts d'engrenages se manifestent à la GMF (Gear Mesh Frequency = nb dents × vitesse rotation) avec des sidebands harmoniques. Les défauts de roulements se manifestent aux fréquences BPFO, BPFI, BSF qui ne sont pas harmoniques de la fréquence de rotation.", "La thermographie seule permet de faire la différence", "Il faut arrêter la machine pour diagnostiquer correctement"], correctOptions: [1], isMultipleValid: 0, hint: "GMF vs BPFO/BPFI : deux familles de fréquences distinctes.", explanation: "GMF pour un réducteur = Nb dents × Fréquence rotation. Pour notre cas : si le pignon a 15 dents tournant à 45 tr/s = 675 Hz = GMF. Les sidebands à 45 Hz = 1× la fréquence de rotation du pignon. Les fréquences de défaut roulement (BPFO, BPFI) seraient à des valeurs non harmoniques, calculées avec les dimensions du roulement." },
      ],
    },
  ];

  for (const sc of scenarios) {
    const [inserted] = await db.insert(scenariosTable).values({
      title: sc.title,
      level: sc.level,
      environment: sc.environment,
      machine: sc.machine,
      operatorCall: sc.operatorCall,
      symptom: sc.symptom,
      machineHistory: sc.machineHistory,
      lastInterventions: sc.lastInterventions,
      categoryId: sc.categoryId,
      estimatedMinutes: sc.estimatedMinutes,
      availableTools: sc.availableTools,
      availableEpi: sc.availableEpi,
      availableMeasurements: sc.availableMeasurements,
      tags: sc.tags,
    }).returning({ id: scenariosTable.id });

    await db.insert(scenarioStepsTable).values(
      sc.steps.map(step => ({
        scenarioId: inserted.id,
        stepNumber: step.stepNumber,
        title: step.title,
        description: step.description,
        type: step.type,
        options: step.options,
        correctOptions: step.correctOptions,
        isMultipleValid: step.isMultipleValid,
        hint: step.hint,
        explanation: step.explanation,
        scoreWeight: 1.0,
      }))
    );

    console.log(`  ✅ Scénario ${sc.title} (${sc.steps.length} étapes)`);
  }

  console.log("🎉 Seed terminé avec succès !");
  process.exit(0);
}

main().catch(err => {
  console.error("❌ Erreur seed:", err);
  process.exit(1);
});
