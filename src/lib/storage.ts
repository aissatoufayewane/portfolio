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

// Supprime un fichier du bucket « medias » à partir de son adresse publique (sans bloquer en cas d'échec)
export async function deleteMediaByUrl(supabase: SupabaseClient, url: string | null | undefined) {
  if (!url) return;
  const marker = "/storage/v1/object/public/medias/";
  const index = url.indexOf(marker);
  if (index === -1) return;
  const path = decodeURIComponent(url.slice(index + marker.length));
  const { error } = await supabase.storage.from("medias").remove([path]);
  if (error) console.error("[Storage] Suppression de l'ancien fichier impossible", error);
}
