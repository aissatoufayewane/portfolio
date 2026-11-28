import Link from "next/link";
import { Container } from "@/components/site/Section";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { MobileMenu } from "@/components/site/MobileMenu";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { NAV_LINKS, SITE_NAME } from "@/components/site/nav-links";

// En-tête fixe : seul endroit du site où l'effet « verre » (translucide + flou) est autorisé.
export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link href="/#accueil" className="font-heading text-xl text-foreground no-underline lg:text-2xl">
          {SITE_NAME}
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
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
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        <MobileMenu />
      </Container>
    </header>
  );
}
