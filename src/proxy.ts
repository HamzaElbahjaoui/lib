import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Protéger /admin (ADMIN seulement)
    if (path.startsWith("/admin")) {
      if (token?.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/login?error=access_denied", req.url));
      }
    }

    // Protéger /bibliothecaire (ADMIN ou LIBRARIAN)
    if (path.startsWith("/bibliothecaire")) {
      if (token?.role !== "ADMIN" && token?.role !== "LIBRARIAN") {
        return NextResponse.redirect(new URL("/login?error=access_denied", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        // /books est désormais public pour le parcours
        // /admin nécessite une connexion (le rôle est vérifié dans middleware())
        if (path.startsWith("/admin")) return !!token;
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/bibliothecaire/:path*"],
};
