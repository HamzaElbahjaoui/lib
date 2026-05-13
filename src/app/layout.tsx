import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Chatbot from "@/components/Chatbot";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import AuthProvider from "@/components/AuthProvider";
import { LanguageProvider } from "@/context/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VisitorTracker from "@/components/VisitorTracker";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bibliothèque Numérique | بيت الحكمة",
  description: "Gérez, empruntez et lisez vos livres préférés avec l'aide de notre IA.",
  icons: {
    icon: "/quill-icon.svg", 
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="fr">
      <body className={inter.className}>
        <LanguageProvider>
          <AuthProvider>
            <LanguageSelector>
              <Navbar />
              <VisitorTracker />
              <main className="pt-20 min-h-screen relative z-10">
                {children}
              </main>
              <Footer />
              <Chatbot />
            </LanguageSelector>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
