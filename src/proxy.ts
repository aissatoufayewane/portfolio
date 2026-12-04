import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ADMIN_INTERNAL_BASE, getAdminBase, joinAdminPath } from "@/lib/admin-path";
import { hasAdminRole } from "@/lib/auth/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";

// Adresse qui n'existe pas : y renvoyer une requête affiche la page 404 du site (code 404)
const NOT_FOUND_PATH = "/_page-introuvable";

// VERROU N°1 de l'Admin (Next.js 16 : « proxy » remplace l'ancien « middleware »).
// 1. L'Admin est servi UNIQUEMENT à l'adresse personnalisée (variable ADMIN_PATH, voir lib/admin-path.ts) :
//    une visite directe de /admin répond « page introuvable », comme si l'Admin n'existait pas.
// 2. Pour l'adresse de l'Admin :
//    - la session Supabase est rafraîchie (cookies) ;
//    - sans session admin valide → page de connexion ;
//    - une administratrice déjà connectée qui ouvre la connexion → tableau de bord ;
//    - la requête est ensuite « traduite » vers les pages internes (dossier app/admin), sans changer l'adresse affichée.
export async function proxy(request: NextRequest) {
  const base = getAdminBase();
  const { pathname, search } = request.nextUrl;
  const isInternalPath = pathname === ADMIN_INTERNAL_BASE || pathname.startsWith(`${ADMIN_INTERNAL_BASE}/`);
  const isAdminPath = pathname === base || pathname.startsWith(`${base}/`);

  // Site public : le proxy ne fait rien (aucun appel à Supabase)
  if (!isAdminPath && !isInternalPath) return NextResponse.next();

  // /admin alors qu'une adresse personnalisée est définie : page introuvable
  if (isInternalPath && base !== ADMIN_INTERNAL_BASE) {
    return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
  }

  // Chemin interne correspondant : « /espace-xyz/messages » → « /admin/messages »
  const internalPath = `${ADMIN_INTERNAL_BASE}${pathname.slice(base.length)}`;
  const target = new URL(`${internalPath}${search}`, request.url);
  const makeResponse = () =>
    base === ADMIN_INTERNAL_BASE ? NextResponse.next({ request }) : NextResponse.rewrite(target, { request });

  const { url, key } = getSupabaseEnv();
  let response = makeResponse();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = makeResponse();
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([header, value]) => response.headers.set(header, value));
      },
    },
  });

  // getClaims() vérifie la signature du jeton de session (on ne fait pas confiance au cookie tel quel)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const isAdmin = hasAdminRole(claims);
  const isLoginPage = internalPath === `${ADMIN_INTERNAL_BASE}/login`;

  // Redirection (vers l'adresse personnalisée) qui conserve les cookies de session éventuellement mis à jour
  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(joinAdminPath(base, path), request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!isLoginPage && !isAdmin) {
    // Connectée mais sans le rôle admin : on ferme la session
    if (claims) await supabase.auth.signOut();
    return redirectTo("/login");
  }

  if (isLoginPage && isAdmin) {
    return redirectTo("");
  }

  return response;
}

// Le proxy examine toutes les adresses (l'adresse de l'Admin n'est connue qu'au démarrage du serveur),
// sauf les fichiers techniques. Pour le site public, il s'arrête aussitôt (voir le début de la fonction).
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|webp|svg|ico|css|js|woff2?)$).*)"],
};
