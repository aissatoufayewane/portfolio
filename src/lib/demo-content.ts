// ⚠️ CONTENU PROVISOIRE ⚠️
// Ce fichier regroupe tout le contenu fictif du site public, pour visualiser le rendu (étape 6).
// À l'étape 9, ces données seront lues dans Supabase et ce fichier sera supprimé.

import type { AboutProps } from "@/components/site/sections/About";
import type { ContactProps } from "@/components/site/sections/Contact";
import type { ExperienceProps } from "@/components/site/sections/Experience";
import type { HeroProps } from "@/components/site/sections/Hero";
import type { ProjectsProps } from "@/components/site/sections/Projects";
import type { SkillsProps } from "@/components/site/sections/Skills";

// → table « profil »
export const HERO_CONTENT: HeroProps = {
  name: "Aissatou FAYE",
  title: "Référente digitale",
  tagline: "Je transforme les besoins des entreprises en expériences digitales claires et engageantes.",
  highlight: "digitales",
  intro:
    "Je m'appelle Aissatou FAYE. J'allie gestion de projet, design UI/UX et création audiovisuelle pour accompagner les entreprises dans leurs projets digitaux.",
  photoAlt: "Portrait d'Aissatou FAYE",
};

// → table « profil » (présentation, centres d'intérêt, langues)
export const ABOUT_CONTENT: AboutProps = {
  title: "À propos de moi",
  highlight: "moi",
  presentation:
    "Référente digitale en formation à Orange Digital Center, je fais le lien entre les besoins des entreprises et les solutions numériques. Mon atout : une double culture, technique grâce à ma formation en réseaux et télécommunications, et humaine grâce à plusieurs années de relation client. Je structure les projets, je conçois des interfaces et je crée des contenus audiovisuels, toujours à l'écoute des utilisateurs.",
  interests: [
    { label: "Inclusion numérique", icon: "globe" },
    { label: "Mentorat et formation continue", icon: "graduation-cap" },
    { label: "Leadership collaboratif", icon: "users" },
    { label: "Lecture", icon: "book-open" },
    { label: "Sports collectifs", icon: "volleyball" },
  ],
  languages: [
    { label: "Français", level: "Courant" },
    { label: "Anglais", level: "Intermédiaire" },
  ],
};

// Transforme une liste de noms en compétences ordonnées
const toSkills = (names: string[]) => names.map((name, index) => ({ name, order: index + 1 }));

// → table « competences »
export const SKILLS_CONTENT: SkillsProps = {
  title: "Mes compétences",
  highlight: "compétences",
  intro: "Une palette de compétences complémentaires pour mener un projet digital de bout en bout.",
  categories: [
    {
      name: "Gestion de projet",
      icon: "target",
      order: 1,
      skills: toSkills([
        "Cadrage et cahier des charges",
        "Planification et suivi",
        "Méthode Scrum",
        "Recettage",
        "Veille et benchmark",
      ]),
    },
    {
      name: "Création web",
      icon: "code",
      order: 2,
      skills: toSkills(["Sites vitrines", "Sites e-commerce", "WordPress", "Lovable", "Claude (IA)", "Vibe coding"]),
    },
    {
      name: "Design UI/UX",
      icon: "layout-dashboard",
      order: 3,
      skills: toSkills([
        "Recherche utilisateur et personas",
        "Parcours utilisateur",
        "Wireframes et prototypes",
        "Figma (Auto Layout, composants)",
        "Balsamiq",
      ]),
    },
    {
      name: "Design graphique",
      icon: "palette",
      order: 4,
      skills: toSkills(["Logos et chartes graphiques", "Illustrator", "Photoshop", "Moodboards (Milanote)"]),
    },
    {
      name: "Création audiovisuelle",
      icon: "video",
      order: 5,
      skills: toSkills(["Scénario et storyboard", "Tournage", "Montage (Premiere Pro, DaVinci Resolve, Filmora)"]),
    },
    {
      name: "Outils collaboratifs",
      icon: "users",
      order: 6,
      skills: toSkills(["Trello", "Notion", "Slack", "Google Workspace"]),
    },
  ],
};

// → table « experiences »
export const EXPERIENCE_CONTENT: ExperienceProps = {
  title: "Mon parcours",
  highlight: "parcours",
  items: [
    {
      title: "Création de sites web (freelance)",
      organization: "Indépendante",
      startDate: "2026-10", // date provisoire, à corriger dans l'Admin
      description:
        "Conception de sites vitrines et e-commerce pour de petites entreprises, avec WordPress, Lovable et l'IA (Claude).",
      type: "experience",
      order: 1,
    },
    {
      title: "Conseillère support client",
      organization: "Wave Digital Finance, Dakar",
      startDate: "2022-09",
      endDate: "2026-01",
      description:
        "Gestion d'un volume important d'appels, traitement des réclamations jusqu'à leur résolution, communication adaptée aux procédures.",
      type: "experience",
      order: 2,
    },
    {
      title: "Conseillère commerciale et gestionnaire back-office",
      organization: "Sonatel, Dakar",
      startDate: "2018-05",
      endDate: "2020-05",
      description: "Relation commerciale et gestion back-office des services Selfcare et Eshop.",
      type: "experience",
      order: 3,
    },
    {
      title: "Stages en environnement technique",
      organization: "SOTRACOM, MHA, DSI de La Poste, ministère de l'Environnement",
      startDate: "2014-08",
      endDate: "2017-02",
      description: "Quatre stages en réseaux et télécommunications.",
      type: "experience",
      order: 4,
    },
    {
      title: "Formation Référent digital",
      organization: "Orange Digital Center, Dakar",
      startDate: "2026-02",
      description: "Fin prévue en décembre 2026.",
      type: "formation",
      order: 1,
    },
    {
      title: "Master Réseaux et Télécommunications",
      organization: "Institut Supérieur d'Informatique (ISI), Dakar",
      startDate: "2015-10",
      endDate: "2017-07",
      type: "formation",
      order: 2,
    },
    {
      title: "Licence Réseaux et Télécommunications",
      organization: "Institut Supérieur d'Informatique (ISI), Dakar",
      startDate: "2012-10",
      endDate: "2015-07",
      type: "formation",
      order: 3,
    },
  ],
};

// → table « projets »
export const PROJECTS_CONTENT: ProjectsProps = {
  title: "Mes projets",
  highlight: "projets",
  intro: "Une sélection de projets menés en formation et en accompagnement, de la stratégie à la réalisation.",
  projects: [
    {
      slug: "clip-birima",
      title: "Clip Birima",
      domain: "Audiovisuel",
      shortDescription: "Scénario, storyboard, coordination du tournage et postproduction d'un clip musical.",
      tools: ["Premiere Pro", "DaVinci Resolve"],
      coverAlt: "Image du projet Clip Birima",
      videoUrl: "https://www.youtube.com/",
      published: true,
      featured: true,
      order: 1,
      caseStudy: {
        context:
          "Projet Clip Factory d'Orange Digital Center : réaliser en une semaine, en équipe, le clip musical du titre « Birima », de l'idée jusqu'à la diffusion.",
        role: "Coordination de production : répartition des rôles, suivi du planning de tournage et du montage, contrôle de la cohérence entre le scénario et les images.",
        steps: [
          {
            title: "Écriture et storyboard",
            description: "Scénario, découpage plan par plan et storyboard pour fixer les intentions avant le tournage.",
          },
          {
            title: "Préparation du tournage",
            description: "Plan de tournage, répartition des rôles dans l'équipe, repérages et liste du matériel.",
          },
          {
            title: "Tournage",
            description: "Coordination sur le plateau pour respecter le plan de tournage et les délais.",
          },
          {
            title: "Postproduction",
            description: "Suivi du montage, du son et de la colorimétrie sous Premiere Pro et DaVinci Resolve.",
          },
        ],
        results:
          "Un clip finalisé et un making-of, livrés dans les délais du brief, ainsi qu'une méthode de production réutilisable pour de futurs projets vidéo.",
        gallery: [
          { alt: "Extrait du storyboard du clip Birima" },
          { alt: "Photo du tournage du clip Birima" },
          { alt: "Capture du montage du clip Birima" },
        ],
      },
    },
    {
      slug: "joj-dakar-2026",
      title: "JOJ Dakar 2026",
      domain: "Identité visuelle",
      shortDescription: "Logo, mascotte, charte graphique et déclinaisons print et digitales.",
      tools: ["Illustrator", "Photoshop", "Milanote"],
      coverAlt: "Image du projet JOJ Dakar 2026",
      published: true,
      featured: true,
      order: 2,
      caseStudy: {
        context:
          "Projet Design Junior : créer en dix jours une identité visuelle complète pour les Jeux Olympiques de la Jeunesse Dakar 2026, déclinable sur tous les supports.",
        role: "Conception graphique et organisation des étapes, du benchmark jusqu'aux mockups, avec la justification de chaque choix.",
        steps: [
          {
            title: "Benchmark et moodboard",
            description: "Analyse des identités olympiques existantes et moodboard sur Milanote pour définir l'univers visuel.",
          },
          {
            title: "Logo et mascotte",
            description: "Recherche de pistes, sélection du concept et conception du logo et de la mascotte.",
          },
          {
            title: "Charte graphique",
            description: "Couleurs, typographies et règles d'usage pour garantir la cohérence de tous les supports.",
          },
          {
            title: "Déclinaisons print et digitales",
            description: "Affiche, brochure, kakémonos, visuels pour les réseaux sociaux et mockups d'objets (gourdes).",
          },
        ],
        results:
          "Une identité cohérente et déclinable : logo, mascotte, charte graphique, affiche, brochure, kakémonos, visuels sociaux et mockups produits.",
        gallery: [
          { alt: "Logo des JOJ Dakar 2026" },
          { alt: "Planche de la charte graphique des JOJ Dakar 2026" },
          { alt: "Mockups de gourdes aux couleurs des JOJ Dakar 2026" },
        ],
      },
    },
    {
      slug: "dakarloisirs",
      title: "DakarLoisirs",
      domain: "UX/UI mobile",
      shortDescription: "Recherche utilisateur, parcours et refonte d'une application de loisirs à Dakar.",
      tools: ["Figma", "Balsamiq"],
      coverAlt: "Image du projet DakarLoisirs",
      published: true,
      featured: true,
      order: 3,
      caseStudy: {
        context:
          "Refonte d'une application mobile qui aide les habitants de Dakar à trouver des activités de loisirs : danse, sport, cuisine, musique, photo…",
        role: "Recherche utilisateur et design UX/UI : analyse des irritants, priorisation des améliorations et conception des écrans dans Figma.",
        steps: [
          {
            title: "Recherche utilisateur",
            description: "Personas, parcours utilisateur et repérage des irritants de l'application existante.",
          },
          {
            title: "Wireframes",
            description: "Premières structures d'écrans sur Balsamiq pour tester l'organisation des contenus.",
          },
          {
            title: "Maquettes haute fidélité",
            description:
              "Cinq écrans repensés dans Figma : accueil personnalisé, recherche et filtres, détail d'une activité, profil de l'organisateur et favoris.",
          },
          {
            title: "Tests et ajustements",
            description: "Tests auprès d'utilisateurs et priorisation des améliorations à apporter.",
          },
        ],
        results:
          "Un parcours plus clair et plus rassurant : suggestions personnalisées, filtres complets (prix, lieu, jour), informations clés et contact WhatsApp visibles, organisateurs vérifiés.",
        gallery: [
          { alt: "Écran d'accueil de l'application DakarLoisirs" },
          { alt: "Écran de recherche et filtres de DakarLoisirs" },
          { alt: "Écran de détail d'une activité sur DakarLoisirs" },
        ],
      },
    },
    {
      slug: "calendrier-editorial",
      title: "Calendrier éditorial",
      domain: "Gestion de projet",
      shortDescription: "Planification des publications d'une agence digitale : cibles, formats, objectifs.",
      tools: ["Notion"],
      coverAlt: "Image du projet Calendrier éditorial",
      published: true,
      featured: false,
      order: 4,
    },
    {
      slug: "outils-collaboratifs",
      title: "Projet outils collaboratifs",
      domain: "Gestion de projet",
      shortDescription: "Organisation d'un projet d'équipe : formulaires, présentation, agenda partagé.",
      tools: ["Trello", "Google Workspace"],
      coverAlt: "Image du projet outils collaboratifs",
      published: true,
      featured: false,
      order: 5,
    },
    {
      slug: "brochure-farmer-market",
      title: "Brochure Farmer Market",
      domain: "Design graphique",
      shortDescription: "Conception d'une brochure pour un marché de producteurs locaux à Dakar.",
      tools: ["Illustrator", "Photoshop"],
      coverAlt: "Image du projet Brochure Farmer Market",
      published: true,
      featured: false,
      order: 6,
    },
    {
      slug: "site-vitrine",
      title: "Site vitrine",
      domain: "Création web",
      shortDescription: "Création d'un site vitrine pour une petite entreprise (à remplacer par un vrai projet).",
      tools: ["WordPress"],
      coverAlt: "Image du projet Site vitrine",
      demoUrl: "https://example.com/",
      published: true,
      featured: false,
      order: 7,
    },
    {
      // Projet MASQUÉ volontairement : sert à vérifier qu'il n'apparaît jamais sur le site
      slug: "projet-masque-test",
      title: "PROJET MASQUÉ (test)",
      domain: "Test",
      shortDescription: "Ce projet ne doit jamais apparaître sur le site public.",
      tools: ["Test"],
      coverAlt: "Projet de test masqué",
      published: false,
      featured: true,
      order: 0,
    },
  ],
};

// → tables « profil » (e-mail, WhatsApp, URL du CV) et « liens_sociaux »
export const CONTACT_CONTENT: ContactProps = {
  title: "Un projet digital en tête ? Parlons-en.",
  highlight: "Parlons-en.",
  intro: "Écrivez-moi via le formulaire ou contactez-moi directement, je vous réponds rapidement.",
  email: "aissatoufayewane@gmail.com",
  whatsapp: "+221772775076",
  socials: [], // à compléter depuis l'Admin (LinkedIn, Instagram, Behance…)
  cvUrl: "#contact", // PROVISOIRE : le vrai CV (version web, sans références) sera déposé depuis l'Admin
};
