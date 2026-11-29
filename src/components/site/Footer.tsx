import Link from "next/link";
import { Container } from "@/components/site/Section";
import { getNavLinks } from "@/components/site/nav-links";
import { getSiteIdentity, getSocialLinks } from "@/lib/data/site";
import { getDictionary, type Locale } from "@/lib/i18n";

// L'année est calculée au moment de la construction du site (mise en cache),
// elle se met à jour automatiquement à chaque nouveau déploiement.
async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

// Pied de page (REGLES_DESIGN.md, section 5) : fond couleur secondaire,
// navigation, réseaux sociaux, copyright.
// Nom et titre : table « profil » ; réseaux : table « liens_sociaux ».
export async function Footer({ locale }: { locale: Locale }) {
  const [identity, socials] = await Promise.all([getSiteIdentity(locale), getSocialLinks()]);
  const dict = getDictionary(locale);

  return (
    <footer className="mt-auto bg-secondary text-secondary-foreground">
      <Container className="grid gap-10 py-12 lg:grid-cols-3 lg:py-16">
        <div>
          <p className="font-heading text-2xl">{identity.name}</p>
          <p className="mt-2 text-sm text-muted-foreground">{identity.title}</p>
        </div>

        <nav aria-label={dict.nav.footer}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {getNavLinks(locale, dict).map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-secondary-foreground no-underline hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {socials.length > 0 && (
          <ul className="flex flex-wrap gap-3 text-sm lg:justify-end" aria-label={dict.nav.socials}>
            {socials.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center rounded-full border border-secondary-foreground/30 px-4 text-secondary-foreground no-underline transition-colors duration-200 hover:bg-background"
                >
                  {social.label}
                  <span className="sr-only"> {dict.common.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Container>

      <div className="border-t border-secondary-foreground/15">
        <Container className="py-6 text-sm text-muted-foreground">
          © <CurrentYear /> {identity.name}. {dict.common.rightsReserved}
        </Container>
      </div>
    </footer>
  );
}
