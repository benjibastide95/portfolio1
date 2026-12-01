// ═══════════════════════════════════════════════════════════════════════════
// Mini-parcours « mode aventure » de la page d'accueil.
//
// Mon parcours est présenté comme une carte de jeu : chaque étape est un
// « niveau ». On avance avec les boutons, en cliquant sur un niveau, ou avec
// les flèches gauche / droite du clavier. Une fusée se déplace sur la carte
// et une barre de progression compte les niveaux déjà explorés.
//
// Principe :
//   1. les étapes sont rangées dans le tableau LEVELS (un objet par niveau) ;
//   2. « currentLevel » retient la position du niveau affiché ;
//   3. showLevel() met l'écran à jour à chaque changement de niveau.
//
// Pour ajouter une étape : ajouter un objet dans LEVELS, rien d'autre.
// Le HTML correspondant est dans index.html (section id="quest"),
// le style dans style.css (bloc « MINI-PARCOURS »).
// ═══════════════════════════════════════════════════════════════════════════

// Les niveaux, du plus ancien au plus récent.
const LEVELS = [
    {
        period: "2018 – 2022",
        title: "Collège Sainte-Thérèse",
        place: "Écouen",
        points: [
            "Diplôme National du Brevet (DNB)"
        ]
    },
    {
        period: "2022 – 2023",
        title: "Premier stage en cabinet comptable",
        place: "Axe Expertise Associés, Domont",
        points: [
            "Découverte des fonctions administratives et comptables",
            "Tri et numérisation de dossiers pour archivage",
            "Idées d'amélioration du scan grâce à l'IA (Pennylane)"
        ]
    },
    {
        period: "Stage de 6 mois",
        title: "Stage à l'étranger",
        place: "Getafe CF, Espagne",
        points: [
            "Immersion professionnelle dans un environnement international",
            "Renforcement de mon niveau en espagnol"
        ]
    },
    {
        period: "2024 – 2025",
        title: "Baccalauréat STMG",
        place: "Spécialité Mercatique",
        points: [
            "Baccalauréat obtenu en juin 2025",
            "Travaux de groupe : répartition des tâches et coordination",
            "Présentations orales devant la classe"
        ]
    },
    {
        period: "Formation en ligne",
        title: "IA & automatisation",
        place: "Autodidacte — mission au restaurant Il Maestro, Écouen",
        points: [
            "Outils d'automatisation et de traitement de données",
            "Automatisation du traitement des mails et des factures",
            "Gestion de la communication du restaurant"
        ]
    },
    {
        period: "2025 – aujourd'hui",
        title: "BTS SIO SLAM en alternance",
        place: "Axe Expertise Associés, Domont",
        points: [
            "Développement web : HTML, CSS, JavaScript, PHP et MySQL",
            "Projets réalisés : Fair'repair, gestion d'un zoo, ce portfolio",
            "Niveau en cours…"
        ]
    }
];

// Éléments de la page utilisés par le jeu.
const questMap = document.getElementById("quest-map");
const questPanel = document.getElementById("quest-panel");
const questCount = document.getElementById("quest-count");
const questBar = document.getElementById("quest-bar");
const questPrev = document.getElementById("quest-prev");
const questNext = document.getElementById("quest-next");

// Position du niveau affiché dans LEVELS (0 = premier niveau).
let currentLevel = 0;

// Niveaux déjà explorés. Un Set est une liste sans doublon : revenir sur un
// niveau déjà vu ne le compte pas deux fois.
const visitedLevels = new Set();

// Boutons ronds de la carte (créés plus bas) et fusée.
const levelButtons = [];
let ship = null;

// Position horizontale d'un niveau sur la carte, en pourcentage :
// le premier est à 0 %, le dernier à 100 %.
function levelPosition(index) {
    return (index / (LEVELS.length - 1)) * 100;
}

// Affiche le niveau demandé et met toute la carte à jour.
function showLevel(index) {
    // On reste entre le premier et le dernier niveau.
    currentLevel = Math.max(0, Math.min(index, LEVELS.length - 1));
    visitedLevels.add(currentLevel);

    const level = LEVELS[currentLevel];

    // 1. Le panneau de texte. On crée les éléments un par un avec
    //    textContent : le texte est affiché tel quel, jamais lu comme du HTML.
    questPanel.textContent = "";
    addText(questPanel, "span", "quest-level", "NIVEAU " + (currentLevel + 1));
    addText(questPanel, "span", "quest-period", level.period);
    addText(questPanel, "h3", "", level.title);
    addText(questPanel, "p", "quest-place", level.place);

    const list = document.createElement("ul");
    level.points.forEach((point) => addText(list, "li", "", point));
    questPanel.appendChild(list);

    // 2. La carte : niveau courant et niveaux déjà explorés.
    levelButtons.forEach((button, i) => {
        button.classList.toggle("current", i === currentLevel);
        button.classList.toggle("visited", visitedLevels.has(i));
    });

    // 3. La fusée et la ligne lumineuse avancent jusqu'au niveau courant.
    //    Le CSS anime le déplacement (transition sur « left » et « width »).
    ship.style.left = levelPosition(currentLevel) + "%";
    questMap.style.setProperty("--progress", levelPosition(currentLevel) + "%");

    // 4. La barre de progression : niveaux explorés / nombre total.
    const explored = visitedLevels.size;
    questBar.style.width = (explored / LEVELS.length) * 100 + "%";
    questCount.textContent = explored === LEVELS.length
        ? "PARCOURS COMPLÉTÉ ★"
        : explored + " / " + LEVELS.length + " NIVEAUX EXPLORÉS";

    // 5. Les boutons sont désactivés aux deux extrémités.
    questPrev.disabled = currentLevel === 0;
    questNext.disabled = currentLevel === LEVELS.length - 1;
}

// Petit outil : crée une balise, lui met une classe et un texte, puis l'ajoute.
function addText(parent, tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
}

// Le jeu ne démarre que si la section existe (page d'accueil uniquement).
if (questMap && questPanel) {
    // Un bouton rond par niveau, placé sur la ligne de la carte.
    LEVELS.forEach((level, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quest-node";
        button.textContent = index + 1;
        button.style.left = levelPosition(index) + "%";
        button.setAttribute("aria-label", "Niveau " + (index + 1) + " : " + level.title);
        button.addEventListener("click", () => showLevel(index));
        questMap.appendChild(button);
        levelButtons.push(button);
    });

    // La fusée qui se déplace d'un niveau à l'autre.
    ship = document.createElement("span");
    ship.className = "quest-ship";
    ship.textContent = "🚀";
    ship.setAttribute("aria-hidden", "true"); // décorative : ignorée des lecteurs d'écran
    questMap.appendChild(ship);

    questPrev.addEventListener("click", () => showLevel(currentLevel - 1));
    questNext.addEventListener("click", () => showLevel(currentLevel + 1));

    // Clavier : flèche droite = niveau suivant, flèche gauche = précédent.
    document.addEventListener("keydown", (event) => {
        // On ne gêne pas la saisie dans un champ de formulaire.
        if (event.target.matches("input, textarea")) return;

        if (event.key === "ArrowRight") {
            showLevel(currentLevel + 1);
        } else if (event.key === "ArrowLeft") {
            showLevel(currentLevel - 1);
        }
    });

    // On commence au premier niveau.
    showLevel(0);
}
