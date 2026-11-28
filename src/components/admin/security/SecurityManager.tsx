"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle, Eye, EyeOff, KeyRound, LoaderCircle, LogOut, ShieldCheck } from "lucide-react";
import { FIELD_CLASS, FieldError, FormStatus } from "@/components/admin/forms/fields";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { changePassword, signOutEverywhere } from "@/lib/actions/admin/security";
import { PASSWORD_RULES, passwordChangeSchema, type PasswordChangeInput } from "@/lib/validations/password";
import { cn } from "@/lib/utils";

const EMPTY: PasswordChangeInput = { actuel: "", nouveau: "", confirmation: "", deconnecterAutres: true };

function Block({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border bg-card p-5 text-card-foreground sm:p-6">
      <h2 id={id} className="mb-1 text-[1.25rem] lg:text-[1.375rem]">
        {title}
      </h2>
      {description && <p className="mb-5 text-sm text-muted-foreground">{description}</p>}
      {children}
    </section>
  );
}

// Champ mot de passe avec bouton « œil » pour afficher / masquer la saisie
function PasswordField({
  id,
  label,
  registration,
  error,
  autoComplete,
  describedBy,
}: {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  autoComplete: "current-password" | "new-password";
  describedBy?: string;
}) {
  const [visible, setVisible] = useState(false);
  const ids = [describedBy, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
        <span className="text-highlight" aria-hidden="true">
          {" "}
          *
        </span>
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          spellCheck={false}
          aria-required
          aria-invalid={error ? true : undefined}
          aria-describedby={ids}
          className={cn(FIELD_CLASS, "pr-12")}
          {...registration}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? `Masquer : ${label}` : `Afficher : ${label}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
        </button>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function PasswordForm() {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordChangeInput>({ resolver: zodResolver(passwordChangeSchema), defaultValues: EMPTY });
  const [actuel, nouveau, confirmation] = useWatch({ control, name: ["actuel", "nouveau", "confirmation"] });

  const rules = [
    ...PASSWORD_RULES.map((rule) => ({ id: rule.id, label: rule.label, ok: rule.test(nouveau ?? "") })),
    { id: "different", label: "Différent du mot de passe actuel", ok: Boolean(nouveau) && nouveau !== actuel },
    { id: "identique", label: "Identique à la confirmation", ok: Boolean(nouveau) && nouveau === confirmation },
  ];

  async function onSubmit(values: PasswordChangeInput) {
    setStatus(null);
    const result = await changePassword(values);
    setStatus({ ok: result.ok, message: result.message });
    // Les champs sont toujours vidés après l'envoi (aucun mot de passe ne reste à l'écran)
    reset({ ...EMPTY, deconnecterAutres: values.deconnecterAutres });
    if (!result.ok && result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0] && field in EMPTY) setError(field as keyof PasswordChangeInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <PasswordField id="mdp-actuel" label="Mot de passe actuel" autoComplete="current-password" registration={register("actuel")} error={errors.actuel?.message} />
      <div className="grid gap-5 md:grid-cols-2">
        <PasswordField
          id="mdp-nouveau"
          label="Nouveau mot de passe"
          autoComplete="new-password"
          registration={register("nouveau")}
          error={errors.nouveau?.message}
          describedBy="mdp-regles"
        />
        <PasswordField
          id="mdp-confirmation"
          label="Confirmer le nouveau mot de passe"
          autoComplete="new-password"
          registration={register("confirmation")}
          error={errors.confirmation?.message}
        />
      </div>

      <ul id="mdp-regles" aria-label="Règles du nouveau mot de passe" className="grid gap-1.5 text-sm sm:grid-cols-2">
        {rules.map((rule) => (
          <li key={rule.id} className={cn("flex items-center gap-2", rule.ok ? "text-success" : "text-muted-foreground")}>
            {rule.ok ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <Circle className="size-4 shrink-0" aria-hidden="true" />}
            {rule.label}
            <span className="sr-only">{rule.ok ? "(respectée)" : "(pas encore respectée)"}</span>
          </li>
        ))}
      </ul>

      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" {...register("deconnecterAutres")} />
        <span>
          Déconnecter aussi mes autres appareils
          <span className="block text-xs text-muted-foreground">Recommandé : si quelqu&apos;un d&apos;autre était connecté, il sera déconnecté.</span>
        </span>
      </label>

      <FormStatus status={status} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <KeyRound data-icon="inline-start" aria-hidden="true" />}
        {isSubmitting ? "Changement en cours…" : "Changer le mot de passe"}
      </Button>
    </form>
  );
}

function SignOutEverywhere() {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <div className="space-y-3">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" disabled={pending} />}>
          {pending ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <LogOut data-icon="inline-start" aria-hidden="true" />}
          Déconnecter tous les appareils
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Déconnecter tous les appareils ?</AlertDialogTitle>
            <AlertDialogDescription>
              Toutes les sessions seront fermées, y compris celle-ci : vous devrez vous reconnecter avec votre mot de passe.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                startTransition(async () => {
                  const result = await signOutEverywhere();
                  if (result && !result.ok) setStatus(result);
                })
              }
            >
              <LogOut data-icon="inline-start" aria-hidden="true" />
              Tout déconnecter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <FormStatus status={status} />
    </div>
  );
}

// Module Sécurité
export function SecurityManager({ email, lastSignIn }: { email: string; lastSignIn: string | null }) {
  return (
    <div className="space-y-6">
      <Block id="titre-compte" title="Mon compte">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-sm text-muted-foreground">E-mail de connexion</dt>
            <dd className="truncate font-medium">{email}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Dernière connexion</dt>
            <dd className="font-medium">{lastSignIn ?? "Inconnue"}</dd>
          </div>
        </dl>
      </Block>

      <Block
        id="titre-mdp"
        title="Changer le mot de passe"
        description="Votre mot de passe actuel est demandé : sans lui, personne ne peut le changer, même avec votre session ouverte."
      >
        <PasswordForm />
      </Block>

      <Block
        id="titre-appareils"
        title="Appareils connectés"
        description="Vous avez oublié de vous déconnecter sur un ordinateur partagé ? Fermez toutes les sessions d'un coup."
      >
        <SignOutEverywhere />
      </Block>

      <section aria-labelledby="titre-pratiques" className="rounded-xl border bg-secondary/50 p-5 sm:p-6">
        <h2 id="titre-pratiques" className="mb-3 flex items-center gap-2 text-[1.125rem]">
          <ShieldCheck className="size-5 text-highlight" aria-hidden="true" />
          Bonnes pratiques
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Utilisez un gestionnaire de mots de passe : il crée et retient des mots de passe longs pour vous.</li>
          <li>N&apos;utilisez ce mot de passe nulle part ailleurs.</li>
          <li>Activez la double authentification sur votre boîte e-mail : c&apos;est elle qui permet de réinitialiser vos comptes.</li>
          <li>Déconnectez-vous après chaque utilisation sur un ordinateur qui n&apos;est pas le vôtre.</li>
        </ul>
      </section>
    </div>
  );
}
