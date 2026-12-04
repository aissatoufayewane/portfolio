import { NextResponse } from "next/server";
import { adminHref } from "@/lib/admin-path";
import { AdminAccessError, requireAdmin } from "@/lib/auth/require-admin";

// Ouvre une ressource privée : vérifie la session admin, puis redirige vers
// - l'adresse du lien externe ;
// - ou un lien temporaire (5 minutes) vers le fichier du bucket privé « ressources ».
export async function GET(request: Request, { params }: RouteContext<"/admin/ressources/[id]/ouvrir">) {
  const { id } = await params;
  if (!/^\d{1,18}$/.test(id)) return new NextResponse("Ressource introuvable.", { status: 404 });

  try {
    const supabase = await requireAdmin();
    const { data } = await supabase.from("ressources").select("type, url, fichier_chemin").eq("id", Number(id)).maybeSingle();
    if (!data) return new NextResponse("Ressource introuvable.", { status: 404 });

    if (data.type === "lien" && data.url) return NextResponse.redirect(data.url as string, 302);

    const { data: signed, error } = await supabase.storage.from("ressources").createSignedUrl(data.fichier_chemin as string, 300);
    if (error || !signed) return new NextResponse("Fichier momentanément indisponible.", { status: 502 });
    return NextResponse.redirect(signed.signedUrl, 302);
  } catch (error) {
    if (error instanceof AdminAccessError) return NextResponse.redirect(new URL(adminHref("/login"), request.url), 302);
    console.error("[Admin] Ouverture de ressource", error);
    return new NextResponse("Ressource momentanément indisponible.", { status: 500 });
  }
}
