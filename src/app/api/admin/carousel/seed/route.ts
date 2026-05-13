import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import HomepageCarousel from "@/models/HomepageCarousel";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

const initialBooks: Record<string, any[]> = {
  classic_literature: [
    { bookId: "OL3593177W", openLibraryKey: "OL3593177W", titre: "Pride and Prejudice", auteur: "Jane Austen", couverture: "https://covers.openlibrary.org/b/id/8225623-M.jpg" },
    { bookId: "OL243639W", openLibraryKey: "OL243639W", titre: "Nineteen Eighty-Four", auteur: "George Orwell", couverture: "https://covers.openlibrary.org/b/id/7222264-M.jpg" },
    { bookId: "OL33885W", openLibraryKey: "OL33885W", titre: "The Great Gatsby", auteur: "F. Scott Fitzgerald", couverture: "https://covers.openlibrary.org/b/id/8227083-M.jpg" },
    { bookId: "OL27278W", openLibraryKey: "OL27278W", titre: "To Kill a Mockingbird", auteur: "Harper Lee", couverture: "https://covers.openlibrary.org/b/id/8441631-M.jpg" }
  ],
  philosophy: [
    { bookId: "OL27423W", openLibraryKey: "OL27423W", titre: "The Republic", auteur: "Plato", couverture: "https://covers.openlibrary.org/b/id/7338636-M.jpg" },
    { bookId: "OL131366W", openLibraryKey: "OL131366W", titre: "Meditations", auteur: "Marcus Aurelius", couverture: "https://covers.openlibrary.org/b/id/4088317-M.jpg" }
  ],
  history: [
    { bookId: "OL71944W", openLibraryKey: "OL71944W", titre: "The History of the Peloponnesian War", auteur: "Thucydides", couverture: "https://covers.openlibrary.org/b/id/6939871-M.jpg" }
  ],
  science: [
    { bookId: "OL1792866W", openLibraryKey: "OL1792866W", titre: "A Brief History of Time", auteur: "Stephen Hawking", couverture: "https://covers.openlibrary.org/b/id/5798765-M.jpg" }
  ],
  poetry: [
    { bookId: "OL152091W", openLibraryKey: "OL152091W", titre: "Leaves of Grass", auteur: "Walt Whitman", couverture: "https://covers.openlibrary.org/b/id/8231999-M.jpg" }
  ],
  manga: [
    { bookId: "OL1727082W", openLibraryKey: "OL1727082W", titre: "Harry Potter and the Philosopher's Stone", auteur: "J.K. Rowling", couverture: "https://covers.openlibrary.org/b/id/8225611-M.jpg" }
  ],
  comics: [
    { bookId: "OL82563W", openLibraryKey: "OL82563W", titre: "The Adventures of Tintin", auteur: "Hergé", couverture: "https://covers.openlibrary.org/b/id/8231402-M.jpg" }
  ]
};

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    await dbConnect();

    // Seed section by section to be more flexible
    const itemsToCreate = [];
    for (const [sectionId, books] of Object.entries(initialBooks)) {
      // Check if this section already has items
      const existingCount = await HomepageCarousel.countDocuments({ sectionId });
      if (existingCount > 0) continue; // Skip already populated sections

      let order = 1;
      for (const b of books) {
        itemsToCreate.push({
          ...b,
          sectionId,
          order: order++,
          addedBy: (session.user as any).id,
          isActive: true
        });
      }
    }

    if (itemsToCreate.length > 0) {
      await HomepageCarousel.insertMany(itemsToCreate);
    }

    return NextResponse.json({ 
      success: true, 
      message: itemsToCreate.length > 0 ? "Carrousel initialisé avec les livres par défaut." : "Toutes les sections sont déjà peuplées." 
    });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}
