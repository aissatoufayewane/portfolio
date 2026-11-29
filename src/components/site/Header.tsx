import Link from "next/link";
import { Container } from "@/components/site/Section";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { MobileMenu } from "@/components/site/MobileMenu";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { getNavLinks } from "@/components/site/nav-links";
import { getSiteIdentity } from "@/lib/data/site";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

// En-tête fixe : seul endroit du site où l'effet « verre » (translucide + flou) est autorisé.
// Le nom affiché vient de la table « profil ».
export async function Header({ locale }: { locale: Locale }) {
  const { name: siteName } = await getSiteIdentity(locale);
  const dict = getDictionary(locale);
  const links = getNavLinks(locale, dict);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href={`${localePath(locale, "/")}#accueil`} className="font-heading text-xl text-foreground no-underline lg:text-2xl">
          {siteName}
        </Link>

        <nav aria-label={dict.nav.main} className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground no-underline transition-colors duration-200 hover:text-highlight"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher locale={locale} labels={dict.language} />
          <ThemeToggle labels={dict.theme} />
        </div>

        <MobileMenu
          siteName={siteName}
          locale={locale}
          links={links}
          labels={{ ...dict.menu, nav: dict.nav.main }}
          languageLabels={dict.language}
          themeLabels={dict.theme}
        />
      </Container>
    </header>
  );
}
