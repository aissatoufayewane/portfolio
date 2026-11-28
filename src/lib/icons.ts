import {
  Accessibility,
  BookOpen,
  Briefcase,
  Camera,
  Code,
  Globe,
  GraduationCap,
  Handshake,
  Languages,
  LayoutDashboard,
  Lightbulb,
  Link as LinkIcon,
  Megaphone,
  MessageCircle,
  Palette,
  PenTool,
  Sparkles,
  Target,
  Users,
  Video,
  Volleyball,
  type LucideIcon,
} from "lucide-react";

// Liste fermée des icônes autorisées (REGLES_DESIGN.md, section 6 : bibliothèque unique Lucide).
// La base de données stockera seulement la clé (ex. : "globe"), et l'Admin proposera cette liste.
export const ICONS = {
  accessibility: Accessibility,
  "book-open": BookOpen,
  briefcase: Briefcase,
  camera: Camera,
  code: Code,
  globe: Globe,
  "graduation-cap": GraduationCap,
  handshake: Handshake,
  languages: Languages,
  "layout-dashboard": LayoutDashboard,
  lightbulb: Lightbulb,
  link: LinkIcon,
  megaphone: Megaphone,
  "message-circle": MessageCircle,
  palette: Palette,
  "pen-tool": PenTool,
  sparkles: Sparkles,
  target: Target,
  users: Users,
  video: Video,
  volleyball: Volleyball,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

// Nom lisible de chaque icône (lu par les lecteurs d'écran dans le sélecteur de l'Admin)
export const ICON_LABELS: Record<IconName, string> = {
  accessibility: "Accessibilité",
  "book-open": "Livre",
  briefcase: "Mallette",
  camera: "Appareil photo",
  code: "Code",
  globe: "Globe",
  "graduation-cap": "Diplôme",
  handshake: "Poignée de main",
  languages: "Langues",
  "layout-dashboard": "Interface",
  lightbulb: "Ampoule",
  link: "Lien",
  megaphone: "Mégaphone",
  "message-circle": "Bulle de discussion",
  palette: "Palette",
  "pen-tool": "Plume",
  sparkles: "Étincelles",
  target: "Cible",
  users: "Groupe",
  video: "Caméra",
  volleyball: "Ballon",
};

// Renvoie l'icône demandée, ou une icône neutre si la clé est inconnue
export function getIcon(name: string): LucideIcon {
  return ICONS[name as IconName] ?? Sparkles;
}
