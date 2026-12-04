import {
  AtSign,
  Award,
  Library,
  BriefcaseBusiness,
  Construction,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  NotebookPen,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  /** Chemin DANS l'Admin (« » = tableau de bord, « /messages »…) : l'adresse complète est ajoutée par useAdminHref() */
  path: string;
  label: string;
  icon: LucideIcon;
  /** Courte description du module */
  description: string;
};

export type AdminNavGroup = { label?: string; items: AdminNavItem[] };

// Menu de l'Admin, groupé par thème
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    items: [{ path: "", label: "Tableau de bord", icon: LayoutDashboard, description: "Vue d'ensemble du portfolio." }],
  },
  {
    label: "Contenu",
    items: [
      { path: "/profil", label: "Profil et Hero", icon: UserRound, description: "Nom, titre, accroche et photo." },
      { path: "/a-propos", label: "À propos", icon: NotebookPen, description: "Présentation, centres d'intérêt et langues." },
      { path: "/competences", label: "Compétences", icon: Sparkles, description: "Catégories et compétences, dans l'ordre de votre choix." },
      { path: "/projets", label: "Projets", icon: FolderKanban, description: "Projets, études de cas, images, publication." },
      { path: "/experiences", label: "Expériences et formations", icon: BriefcaseBusiness, description: "Votre parcours professionnel et vos diplômes." },
      { path: "/contact", label: "Contact et réseaux", icon: AtSign, description: "E-mail, WhatsApp et liens vers vos réseaux." },
      { path: "/cv", label: "CV", icon: FileText, description: "Le fichier PDF ouvert par le bouton « Voir mon CV »." },
      { path: "/certifications", label: "Certifications", icon: Award, description: "Certifications, attestations et liens de vérification." },
    ],
  },
  {
    label: "Espace personnel",
    items: [{ path: "/ressources", label: "Mes ressources", icon: Library, description: "Supports de cours, documents et liens (privé)." }],
  },
  {
    label: "Site",
    items: [
      { path: "/apparence", label: "Apparence", icon: Palette, description: "Couleur principale, polices et thème par défaut." },
      { path: "/seo", label: "SEO", icon: Search, description: "Titre, description et image de partage." },
      { path: "/maintenance", label: "Maintenance", icon: Construction, description: "Page affichée aux visiteurs pendant les travaux." },
    ],
  },
  {
    label: "Boîte de réception",
    items: [{ path: "/messages", label: "Messages", icon: Inbox, description: "Messages reçus par le formulaire de contact." }],
  },
  {
    label: "Compte",
    items: [{ path: "/securite", label: "Sécurité", icon: ShieldCheck, description: "Changer votre mot de passe." }],
  },
];
