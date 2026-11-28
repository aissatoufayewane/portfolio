import Link from "next/link";
import { Container } from "@/components/site/Section";
import { NAV_LINKS, SITE_NAME } from "@/components/site/nav-links";

// PROVISOIRE : les réseaux viendront de la table « liens_sociaux » (module Contact et réseaux de l'Admin)
const SOCIAL_LINKS = [
  { href: "#", label: "LinkedIn" },
  { href: "#", label: "Instagram" },
  { href: "#", label: "Behance" },
];

// L'année est calculée au moment de la construction du site (mise en cache),
// elle se met à jour automatiquement à chaque nouveau déploiement.
async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

// Pied de page (REGLES_DESIGN.md, section 5) : fond couleur secondaire,
// navigation, réseaux sociaux, copyright.
export function Footer() {
  return (
    <footer className="mt-auto bg-secondary text-secondary-foreground">
      <Container className="grid gap-10 py-12 lg:grid-cols-3 lg:py-16">
        <div>
          <p className="font-heading text-2xl">{SITE_NAME}</p>
          {/* PROVISOIRE : viendra du titre professionnel saisi dans l'Admin */}
          <p className="mt-2 text-sm text-muted-foreground">Référente digitale</p>
        </div>

        <nav aria-label="Navigation du pied de page">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-secondary-foreground no-underline hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="flex flex-wrap gap-3 text-sm lg:justify-end" aria-label="Réseaux sociaux">
          {SOCIAL_LINKS.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                className="inline-flex h-11 items-center rounded-full border border-secondary-foreground/30 px-4 text-secondary-foreground no-underline transition-colors duration-200 hover:bg-background"
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </Container>

      <div className="border-t border-secondary-foreground/15">
        <Container className="py-6 text-sm text-muted-foreground">
          © <CurrentYear /> {SITE_NAME}. Tous droits réservés.
        </Container>
      </div>
    </footer>
  );
}
