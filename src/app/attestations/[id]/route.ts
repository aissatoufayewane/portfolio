import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

// Ouvre une attestation depuis le portfolio public (bouton « Voir l'attestation »).
// Avec la clé publique, la base ne laisse passer que les attestations de certifications AFFICHÉES
// et rendues CONSULTABLES par l'administratrice (règles RLS de la table et du stockage).
// Le visiteur reçoit un lien temporaire de 2 minutes ; sinon : page introuvable.
export async function GET(_request: Request, { params }: RouteContext<"/attestations/[id]">) {
  const { id } = await params;
  const notFound = () => new NextResponse("Attestation introuvable.", { status: 404 });
  if (!/^\d{1,18}$/.test(id)) return notFound();

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("certifications")
    .select("attestation_chemin, attestation_publique")
    .eq("id", Number(id))
    .maybeSingle();
  if (!data?.attestation_chemin || !data.attestation_publique) return notFound();

  const { data: signed, error } = await supabase.storage.from("attestations").createSignedUrl(data.attestation_chemin as string, 120);
  if (error || !signed) return notFound();
  return NextResponse.redirect(signed.signedUrl, 302);
}
