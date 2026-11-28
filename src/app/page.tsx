import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/site/ThemeToggle";

// ÉCRAN DE TEST PROVISOIRE (étape 4) : vérifie que couleurs, polices et mode sombre sont bien branchés.
// Il sera remplacé par les vraies sections à l'étape 6.
export default function TestPage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mb-12 flex items-center justify-between">
        <span className="font-heading text-xl">Aissatou FAYE</span>
        <ThemeToggle />
      </div>

      <p className="mb-4 text-[0.8125rem] font-medium tracking-[0.12em] text-highlight uppercase">
        Référente digitale
      </p>
      <h1 className="mb-6 max-w-[20ch]">
        Je structure vos projets <em className="text-highlight">digitaux</em>
      </h1>
      <p className="mb-8 max-w-prose text-muted-foreground">
        Écran de test : titre en Playfair Display, texte en Poppins, couleurs issues de
        REGLES_DESIGN.md. Utilise le bouton en haut à droite pour passer en mode sombre.
      </p>

      <div className="mb-16 flex flex-wrap gap-4">
        <Button>
          Bouton principal <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
        <Button variant="outline">Bouton secondaire</Button>
        <Button variant="link">Bouton texte</Button>
        <Button disabled>Désactivé</Button>
      </div>

      <h2 className="mb-6">Titre de niveau 2</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {["Carte A", "Carte B", "Carte C"].map((label) => (
          <article
            key={label}
            className="overflow-hidden rounded-xl border bg-card text-card-foreground transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="aspect-[4/3] bg-secondary" />
            <div className="p-6">
              <span className="mb-3 inline-block rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                Badge
              </span>
              <h3 className="mb-2">{label}</h3>
              <p className="text-sm text-muted-foreground">Texte secondaire d&apos;une carte.</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-6 text-sm">
        <span className="text-success">Succès</span>
        <span className="text-destructive">Erreur</span>
        <span className="text-warning">Avertissement</span>
      </div>
    </main>
  );
}
