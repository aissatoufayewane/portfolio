"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, LoaderCircle, Save } from "lucide-react";
import { FormStatus, TextField } from "@/components/admin/forms/fields";
import { Button } from "@/components/ui/button";
import { updateCoordonnees } from "@/lib/actions/admin/contact";
import { coordonneesSchema, normalizePhone, type CoordonneesInput } from "@/lib/validations/admin-contact";

// E-mail et numéro WhatsApp affichés dans la section Contact
export function CoordonneesForm({ initial }: { initial: CoordonneesInput }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CoordonneesInput>({ resolver: zodResolver(coordonneesSchema), defaultValues: initial });

  // Aperçu en direct du lien WhatsApp : permet de vérifier le numéro avant d'enregistrer
  const whatsapp = useWatch({ control, name: "whatsapp" });
  const digits = normalizePhone(whatsapp ?? "").replace("+", "");
  const previewValid = /^[0-9]{8,15}$/.test(digits);

  async function onSubmit(values: CoordonneesInput) {
    setStatus(null);
    const result = await updateCoordonnees(values);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) router.refresh();
    else if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) setError(field as keyof CoordonneesInput, { message: messages[0] });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id="contact-email"
          label="E-mail"
          type="email"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
          required
        />
        <div>
          <TextField
            id="contact-whatsapp"
            label="Numéro WhatsApp"
            type="tel"
            autoComplete="tel"
            placeholder="+221 77 277 50 76"
            hint="Format international, avec l'indicatif du pays (+221 pour le Sénégal)."
            registration={register("whatsapp")}
            error={errors.whatsapp?.message}
            required
          />
          {previewValid && (
            <a
              href={`https://wa.me/${digits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm font-medium hover:underline"
            >
              Tester le lien : wa.me/{digits}
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
          Enregistrer
        </Button>
        <div className="flex-1">
          <FormStatus status={status} />
        </div>
      </div>
    </form>
  );
}
