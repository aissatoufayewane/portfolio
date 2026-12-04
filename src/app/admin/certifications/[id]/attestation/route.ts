import { NextResponse } from "next/server";
import { adminHref } from "@/lib/admin-path";
import { AdminAccessError, requireAdmin } from "@/lib/auth/require-admin";

// Ouvre l'attestation d'une certification depuis l'Admin (session admin vérifiée, lien temporaire de 5 minutes)
export async function GET(request: Request, { params }: RouteContext<"/admin/certifications/[id]/attestation">) {
  const { id } = await params;
  if (!/^\d{1,18}$/.test(id)) return new NextResponse("Attestation introuvable.", { status: 404 });

  try {
    const supabase = await requireAdmin();
    const { data } = await supabase.from("certifications").select("attestation_chemin").eq("id", Number(id)).maybeSingle();
    if (!data?.attestation_chemin) return new NextResponse("Attestation introuvable.", { status: 404 });
    const { data: signed, error } = await supabase.storage.from("attestations").createSignedUrl(data.attestation_chemin as string, 300);
    if (error || !signed) return new NextResponse("Attestation momentanément indisponible.", { status: 502 });
    return NextResponse.redirect(signed.signedUrl, 302);
  } catch (error) {
    if (error instanceof AdminAccessError) return NextResponse.redirect(new URL(adminHref("/login"), request.url), 302);
    console.error("[Admin] Ouverture d'attestation", error);
    return new NextResponse("Attestation momentanément indisponible.", { status: 500 });
  }
}
