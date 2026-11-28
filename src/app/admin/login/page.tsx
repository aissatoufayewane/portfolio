import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { ThemeToggle } from "@/components/site/ThemeToggle";

export const metadata: Metadata = {
  title: "Connexion",
};

// Page de connexion de l'administratrice : carte centrée, au design du site
export default function LoginPage() {
  return (
    <main id="contenu" className="flex flex-1 flex-col">
      <div className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground no-underline hover:text-highlight">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour au site
        </Link>
        <ThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md rounded-xl border bg-card p-6 text-card-foreground sm:p-8">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-secondary text-highlight">
              <LockKeyhole className="size-6" aria-hidden="true" />
            </span>
            <h1 className="mb-2 text-[1.75rem] lg:text-[2rem]">
              Espace <em className="text-highlight">admin</em>
            </h1>
            <p className="text-sm text-muted-foreground">Connectez-vous pour gérer le contenu du portfolio.</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
