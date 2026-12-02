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
  href: string;
  label: string;
  icon: LucideIcon;
  /** Courte description, affichée sur la page « en construction » */
  description: string;
};

export type AdminNavGroup = { label?: string; items: AdminNavItem[] };

// Menu de l'Admin : les 12 entrées prévues par le brief (section 4.2), groupées par thème
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    items: [
      { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, description: "Vue d'ensemble du portfolio." },
    ],
  },
  {
    label: "Contenu",
    items: [
      { href: "/admin/profil", label: "Profil et Hero", icon: UserRound, description: "Nom, titre, accroche et photo." },
      { href: "/admin/a-propos", label: "À propos", icon: NotebookPen, description: "Présentation, centres d'intérêt et langues." },
      { href: "/admin/competences", label: "Compétences", icon: Sparkles, description: "Catégories et compétences, dans l'ordre de votre choix." },
      { href: "/admin/projets", label: "Projets", icon: FolderKanban, description: "Projets, études de cas, images, publication." },
      { href: "/admin/experiences", label: "Expériences et formations", icon: BriefcaseBusiness, description: "Votre parcours professionnel et vos diplômes." },
      { href: "/admin/contact", label: "Contact et réseaux", icon: AtSign, description: "E-mail, WhatsApp et liens vers vos réseaux." },
      { href: "/admin/cv", label: "CV", icon: FileText, description: "Le fichier PDF ouvert par le bouton « Voir mon CV »." },
      { href: "/admin/certifications", label: "Certifications", icon: Award, description: "Certifications, attestations et liens de vérification." },
    ],
  },
  {
    label: "Espace personnel",
    items: [
      { href: "/admin/ressources", label: "Mes ressources", icon: Library, description: "Supports de cours, documents et liens (privé)." },
    ],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/apparence", label: "Apparence", icon: Palette, description: "Couleur principale, polices et thème par défaut." },
      { href: "/admin/seo", label: "SEO", icon: Search, description: "Titre, description et image de partage." },
      { href: "/admin/maintenance", label: "Maintenance", icon: Construction, description: "Page affichée aux visiteurs pendant les travaux." },
    ],
  },
  {
    label: "Boîte de réception",
    items: [{ href: "/admin/messages", label: "Messages", icon: Inbox, description: "Messages reçus par le formulaire de contact." }],
  },
  {
    label: "Compte",
    items: [{ href: "/admin/securite", label: "Sécurité", icon: ShieldCheck, description: "Changer votre mot de passe." }],
  },
];
