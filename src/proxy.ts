import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { hasAdminRole } from "@/lib/auth/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";

// VERROU N°1 de l'Admin (Next.js 16 : « proxy » remplace l'ancien « middleware »).
// Ce code s'exécute AVANT chaque page /admin :
//   - il rafraîchit la session Supabase (cookies) ;
//   - sans session admin valide → redirection vers /admin/login ;
//   - une administratrice déjà connectée qui ouvre /admin/login → envoyée vers /admin.
export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([header, value]) => response.headers.set(header, value));
      },
    },
  });

  // getClaims() vérifie la signature du jeton de session (on ne fait pas confiance au cookie tel quel)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const isAdmin = hasAdminRole(claims);
  const isLoginPage = request.nextUrl.pathname === "/admin/login";

  // Redirection qui conserve les cookies de session éventuellement mis à jour
  const redirectTo = (pathname: string) => {
    const redirect = NextResponse.redirect(new URL(pathname, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!isLoginPage && !isAdmin) {
    // Connectée mais sans le rôle admin : on ferme la session
    if (claims) await supabase.auth.signOut();
    return redirectTo("/admin/login");
  }

  if (isLoginPage && isAdmin) {
    return redirectTo("/admin");
  }

  return response;
}

// Le proxy ne s'exécute QUE pour l'espace Admin : le site public n'est pas ralenti
export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
