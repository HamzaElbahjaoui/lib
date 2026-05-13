import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { sendEmail } from "@/lib/sendEmail";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Mot de passe", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Veuillez fournir un email et un mot de passe.");
        }
        await dbConnect();
        const user = await User.findOne({ email: credentials.email }).select("+password +role");
        if (!user) throw new Error("Aucun utilisateur trouvé.");
        if (!user.password) throw new Error("Veuillez vous connecter avec Google.");

        const isMatch = await bcrypt.compare(credentials.password, user.password);
        if (!isMatch) throw new Error("Mot de passe incorrect.");

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.nom,
          role: user.role,
        };
      }
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          await dbConnect();
          const existingUser = await User.findOne({ email: user.email });
          
          if (!existingUser) {
            // Premier login Google -> Création et Email de bienvenue
            const newUser = await User.create({
              nom: user.name || "Utilisateur Google",
              email: user.email || "",
              role: "USER",
              isVerified: true,
            });

            try {
              await sendEmail(
                user.email || "",
                "Bienvenue sur BiblioIA ! 📚",
                `
                <div style="font-family: sans-serif; padding: 20px; color: #333;">
                  <h1 style="color: #4f46e5;">Bienvenue ${user.name || "Ami(e)"} !</h1>
                  <p>Nous sommes ravis de vous compter parmi nos lecteurs.</p>
                  <p>Votre compte a été créé avec succès via Google.</p>
                  <br />
                  <a href="${process.env.NEXTAUTH_URL}" style="background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Accéder à la bibliothèque</a>
                </div>
                `
              );
            } catch (emailError) {
              console.error("Erreur lors de l'envoi de l'email de bienvenue:", emailError);
            }

            (user as any).role = newUser.role;
            (user as any).id = newUser._id.toString();
          } else {
            (user as any).role = existingUser.role;
            (user as any).id = existingUser._id.toString();
          }
        } catch (error) {
          console.error("SignIn Callback Error:", error);
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = (user as any).role || "USER";
        token.id = (user as any).id || user.id;
        // Do not store DB photo (can be large/base64) in the JWT cookie.
        // Keep only provider image if any.
        token.picture = (user as any).image || (token as any).picture || null;
      }

      if (trigger === "update") {
        const s = session as any;
        if (s?.name !== undefined) token.name = s.name;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = (token as any).role;
        (session.user as any).id = (token as any).id;
        // Keep provider image only in the session.
        if ((token as any).picture) (session.user as any).image = (token as any).picture;
        if ((token as any).name) (session.user as any).name = (token as any).name;
        if ((token as any).email) (session.user as any).email = (token as any).email;
      }
      return session;
    }
  },
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
  debug: false,
};
