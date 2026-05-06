import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Protéger /admin pour ADMIN et LIBRARIAN
    if (path.startsWith("/admin")) {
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
        // /books nécessite une connexion
        if (path.startsWith("/books")) return !!token;
        // /admin nécessite une connexion (le rôle est vérifié dans middleware())
        if (path.startsWith("/admin")) return !!token;
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/books/:path*"],
};
