import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import HomepageExclusive from "@/models/HomepageExclusive";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

// GET : Récupérer les livres de la collection exclusive
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    await dbConnect();

    const existingCount = await HomepageExclusive.countDocuments({});
    if (existingCount === 0) {
      const defaults = [
        {
          bookId: "OL3593177W",
          openLibraryKey: "OL3593177W",
          titre: "Pride and Prejudice",
          auteur: "Jane Austen",
          couverture: "https://covers.openlibrary.org/b/id/8225623-M.jpg",
          categoryLabel: "Classiques",
          rating: 4.8,
          order: 1,
          addedBy: (session.user as any).id,
        },
        {
          bookId: "OL27423W",
          openLibraryKey: "OL27423W",
          titre: "The Republic",
          auteur: "Plato",
          couverture: "https://covers.openlibrary.org/b/id/7338636-M.jpg",
          categoryLabel: "Philosophie",
          rating: 4.7,
          order: 2,
          addedBy: (session.user as any).id,
        },
        {
          bookId: "OL1792866W",
          openLibraryKey: "OL1792866W",
          titre: "A Brief History of Time",
          auteur: "Stephen Hawking",
          couverture: "https://covers.openlibrary.org/b/id/5798765-M.jpg",
          categoryLabel: "Science",
          rating: 4.9,
          order: 3,
          addedBy: (session.user as any).id,
        },
        {
          bookId: "OL1727082W",
          openLibraryKey: "OL1727082W",
          titre: "Harry Potter and the Philosopher's Stone",
          auteur: "J.K. Rowling",
          couverture: "https://covers.openlibrary.org/b/id/8225611-M.jpg",
          categoryLabel: "Fantasy",
          rating: 4.8,
          order: 4,
          addedBy: (session.user as any).id,
        },
      ];

      await HomepageExclusive.insertMany(defaults);
    }

    const items = await HomepageExclusive.find({})
      .populate("addedBy", "nom email")
      .sort({ order: 1, addedAt: -1 });

    return NextResponse.json({ success: true, items });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// POST : Ajouter un livre à la collection exclusive
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const body = await req.json();
    const { bookId, openLibraryKey, titre, auteur, couverture, categoryLabel, rating } = body;
    if (!bookId || !titre || !auteur || !categoryLabel) {
      return NextResponse.json({ message: "Données insuffisantes." }, { status: 400 });
    }

    await dbConnect();

    const lastItem = await HomepageExclusive.findOne({}).sort({ order: -1 });
    const nextOrder = (lastItem?.order || 0) + 1;

    const item = await HomepageExclusive.create({
      bookId,
      openLibraryKey,
      titre,
      auteur,
      couverture,
      categoryLabel,
      rating: rating || 4.8,
      order: nextOrder,
      addedBy: (session.user as any).id,
    });

    return NextResponse.json({ success: true, message: "Livre ajouté à la collection exclusive.", item }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// PATCH : Mettre à jour un élément
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const { itemId, order, isActive, categoryLabel, rating } = await req.json();
    if (!itemId) {
      return NextResponse.json({ message: "itemId requis." }, { status: 400 });
    }

    await dbConnect();

    const update: any = {};
    if (order !== undefined) update.order = order;
    if (isActive !== undefined) update.isActive = isActive;
    if (categoryLabel !== undefined) update.categoryLabel = categoryLabel;
    if (rating !== undefined) update.rating = rating;

    await HomepageExclusive.findByIdAndUpdate(itemId, update);

    return NextResponse.json({ success: true, message: "Élément mis à jour." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// DELETE : Retirer un livre de la collection exclusive
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const { itemId } = await req.json();
    if (!itemId) {
      return NextResponse.json({ message: "itemId requis." }, { status: 400 });
    }

    await dbConnect();
    await HomepageExclusive.findByIdAndDelete(itemId);

    return NextResponse.json({ success: true, message: "Livre retiré de la collection exclusive." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}
