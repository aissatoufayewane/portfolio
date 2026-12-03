// Notification par e-mail d'un nouveau message du formulaire de contact (service Resend).
// Ce fichier n'est utilisé que par la Server Action du formulaire : il ne s'exécute que sur le serveur.
// La clé RESEND_API_KEY n'a PAS le préfixe NEXT_PUBLIC_ : elle n'est jamais envoyée au navigateur.

type ContactNotification = {
  name: string;
  email: string;
  message: string;
};

// Remplace les caractères spéciaux du HTML : le texte du visiteur s'affiche tel quel,
// sans pouvoir glisser du code (lien piégé, image, mise en forme) dans l'e-mail.
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// L'objet de l'e-mail tient sur une seule ligne : on retire retours à la ligne et caractères invisibles.
function oneLine(text: string): string {
  return text.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 80);
}

export async function notifyNewContactMessage({ name, email, message }: ContactNotification): Promise<void> {
  // .trim() : retire un espace ou un retour à la ligne collé par erreur avec la valeur
  // (une clé « abîmée » fait échouer l'appel avant même son envoi)
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_NOTIFY_EMAIL?.trim();

  // Sans réglage, pas d'e-mail : le message reste visible dans l'Admin.
  if (!apiKey || !to) {
    console.warn("[Contact] Notification e-mail désactivée (RESEND_API_KEY ou CONTACT_NOTIFY_EMAIL manquant)");
    return;
  }

  const receivedAt = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  }).format(new Date());

  const html = `
    <div style="font-family: Arial, sans-serif; color: #2e1f23; line-height: 1.6; max-width: 600px;">
      <h2 style="color: #7a2e3e; margin: 0 0 16px;">Nouveau message depuis ton portfolio</h2>
      <p style="margin: 0 0 4px;"><strong>Nom :</strong> ${escapeHtml(name)}</p>
      <p style="margin: 0 0 4px;"><strong>E-mail :</strong> ${escapeHtml(email)}</p>
      <p style="margin: 0 0 16px; color: #6e5a60;">Reçu le ${escapeHtml(receivedAt)}</p>
      <div style="background: #f8f1f2; border-left: 4px solid #a8475c; padding: 16px; white-space: pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin: 16px 0 0; color: #6e5a60; font-size: 14px;">
        Clique sur « Répondre » pour écrire directement à ${escapeHtml(name)}.
        Le message est aussi enregistré dans l'Admin, rubrique Messages.
      </p>
    </div>`;

  const text = `Nouveau message depuis ton portfolio

Nom : ${name}
E-mail : ${email}
Reçu le ${receivedAt}

${message}

Clique sur « Répondre » pour écrire directement à cette personne.
Le message est aussi enregistré dans l'Admin, rubrique Messages.`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Adresse d'envoi fournie par Resend tant qu'il n'y a pas de nom de domaine personnel
        from: "Portfolio <onboarding@resend.dev>",
        to: [to],
        // « Répondre » dans Gmail écrit directement au visiteur
        reply_to: email,
        subject: `Nouveau message de ${oneLine(name)} — portfolio`,
        html,
        text,
      }),
      // On n'attend jamais plus de 10 secondes le service d'envoi
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      // On note seulement le code d'erreur : jamais la clé ni le contenu du message
      console.error(`[Contact] Envoi de la notification e-mail refusé par Resend (code ${response.status})`);
    }
  } catch (error) {
    // Diagnostic SANS secret : la clé est masquée dans les messages, et on ne décrit que sa FORME
    // (longueur, préfixe « re_ », caractères autorisés dans un en-tête HTTP).
    const mask = (text: unknown) => String(text ?? "").split(apiKey).join("***").slice(0, 200);
    const err = error as { name?: string; message?: string; cause?: { name?: string; code?: string; message?: string } };
    const keyShape = `clé : ${apiKey.length} caractères, commence par re_ : ${apiKey.startsWith("re_")}, caractères valides : ${/^[\x21-\x7e]+$/.test(apiKey)}`;
    console.error(
      `[Contact] Service d'envoi d'e-mails injoignable (${err?.name ?? "inconnue"} : ${mask(err?.message)}` +
        `${err?.cause ? ` | cause : ${err.cause.name ?? ""} ${err.cause.code ?? ""} ${mask(err.cause.message)}` : ""}) — ${keyShape}`,
    );
  }
}
