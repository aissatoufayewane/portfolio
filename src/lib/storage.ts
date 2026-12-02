import type { SupabaseClient } from "@supabase/supabase-js";
import { IMAGE_MAX_BYTES } from "@/lib/validations/profil";

// ---------------------------------------------------------------------------
// Envoi de fichiers vers Supabase Storage (côté serveur uniquement).
// ---------------------------------------------------------------------------

type ImageKind = { mime: "image/jpeg" | "image/png" | "image/webp"; extension: "jpg" | "png" | "webp" };

// Reconnaît le VRAI type d'un fichier grâce à ses premiers octets (« signature » ou « nombre magique »).
// Un fichier « virus.exe » renommé « photo.jpg » n'a pas la signature d'un JPG : il est refusé.
export function detectImageType(bytes: Uint8Array): ImageKind | null {
  const starts = (...signature: number[]) => signature.every((byte, i) => bytes[i] === byte);
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", extension: "jpg" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { mime: "image/png", extension: "png" };
  // WebP : « RIFF » …… « WEBP »
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return { mime: "image/webp", extension: "webp" };
  }
  return null;
}

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

// Vérifie puis envoie une image dans le bucket « medias », et renvoie son adresse publique
export async function uploadImage(supabase: SupabaseClient, file: File, folder: string): Promise<UploadResult> {
  if (file.size === 0) return { ok: false, message: "Le fichier est vide." };
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, message: "L'image dépasse 2 Mo. Choisissez une image plus légère." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImageType(bytes);
  if (!kind) return { ok: false, message: "Format refusé : seules les images JPG, PNG ou WebP sont acceptées." };

  // Nom unique : évite qu'un ancien fichier reste affiché à cause du cache du navigateur
  const path = `${folder}/${crypto.randomUUID()}.${kind.extension}`;
  const { error } = await supabase.storage.from("medias").upload(path, bytes, {
    contentType: kind.mime,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("[Storage] Envoi impossible", error);
    return { ok: false, message: "L'envoi de l'image a échoué. Réessayez." };
  }

  const { data } = supabase.storage.from("medias").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}

// Chemin d'un fichier dans un bucket, à partir de son adresse publique (sans le paramètre ?download=…)
export function storagePathFromUrl(url: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
}

// Supprime un fichier d'un bucket à partir de son adresse publique (sans bloquer en cas d'échec)
async function deleteByUrl(supabase: SupabaseClient, bucket: string, url: string | null | undefined) {
  if (!url) return;
  const path = storagePathFromUrl(url, bucket);
  if (!path) return;
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) console.error("[Storage] Suppression de l'ancien fichier impossible", error);
}

export const deleteMediaByUrl = (supabase: SupabaseClient, url: string | null | undefined) =>
  deleteByUrl(supabase, "medias", url);

export const deleteDocumentByUrl = (supabase: SupabaseClient, url: string | null | undefined) =>
  deleteByUrl(supabase, "documents", url);

// --- Attestations de certification (bucket PRIVÉ « attestations ») ---------

export type AttestationUpload = { ok: true; path: string; mime: string } | { ok: false; message: string };

// Vérifie le contenu réel (PDF ou image JPG / PNG / WebP), puis envoie le fichier dans le bucket privé
export async function uploadAttestation(supabase: SupabaseClient, file: File, maxBytes: number): Promise<AttestationUpload> {
  if (file.size === 0) return { ok: false, message: "Le fichier est vide." };
  if (file.size > maxBytes) return { ok: false, message: "Le fichier dépasse 4 Mo. Choisissez un fichier plus léger." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = isPdf(bytes) ? { mime: "application/pdf", extension: "pdf" } : detectImageType(bytes);
  if (!kind) return { ok: false, message: "Format refusé : l'attestation doit être un vrai PDF ou une image (JPG, PNG, WebP)." };

  const path = `${crypto.randomUUID()}.${kind.extension}`;
  const { error } = await supabase.storage.from("attestations").upload(path, bytes, { contentType: kind.mime, upsert: false });
  if (error) {
    console.error("[Storage] Envoi de l'attestation impossible", error);
    return { ok: false, message: "L'envoi de l'attestation a échoué. Réessayez." };
  }
  return { ok: true, path, mime: kind.mime };
}

export async function deleteAttestation(supabase: SupabaseClient, path: string | null | undefined) {
  if (!path) return;
  const { error } = await supabase.storage.from("attestations").remove([path]);
  if (error) console.error("[Storage] Suppression de l'attestation impossible", error);
}

// --- CV (PDF) ---------------------------------------------------------------

export const PDF_MAX_BYTES = 4 * 1024 * 1024; // 4 Mo (limite d'envoi de Vercel : 4,5 Mo)

// Un vrai PDF commence toujours par « %PDF- »
export function isPdf(bytes: Uint8Array): boolean {
  return [0x25, 0x50, 0x44, 0x46, 0x2d].every((byte, i) => bytes[i] === byte);
}

// Vérifie puis envoie un CV dans le bucket « documents », et renvoie son adresse publique.
// Rangé dans un dossier au nom unique (cv/<identifiant>/CV-Prenom-NOM.pdf) : le fichier garde un nom lisible
// quand le visiteur le télécharge depuis son lecteur PDF, et un nouvel envoi n'écrase jamais l'ancien.
export async function uploadPdf(supabase: SupabaseClient, file: File, fileName: string): Promise<UploadResult> {
  if (file.size === 0) return { ok: false, message: "Le fichier est vide." };
  if (file.size > PDF_MAX_BYTES) return { ok: false, message: "Le fichier dépasse 4 Mo. Choisissez un PDF plus léger." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(bytes)) return { ok: false, message: "Format refusé : le fichier n'est pas un vrai PDF." };

  const path = `cv/${crypto.randomUUID()}/${fileName}`;
  const { error } = await supabase.storage.from("documents").upload(path, bytes, {
    contentType: "application/pdf",
    cacheControl: "3600",
    upsert: false,
  });
  if (error) {
    console.error("[Storage] Envoi du CV impossible", error);
    return { ok: false, message: "L'envoi du CV a échoué. Réessayez." };
  }
  const { data } = supabase.storage.from("documents").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
