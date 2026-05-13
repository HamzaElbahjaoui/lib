import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import HomepageCarousel from "@/models/HomepageCarousel";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

// GET : Récupérer les livres du carrousel homepage (admin)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    await dbConnect();

    const items = await HomepageCarousel.find({})
      .populate("addedBy", "nom email")
      .sort({ sectionId: 1, order: 1, addedAt: -1 });

    return NextResponse.json({ success: true, items });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// POST : Ajouter un livre au carrousel homepage
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const body = await req.json();
    const { bookId, openLibraryKey, titre, auteur, couverture, categorie, sectionId } = body;
    if (!bookId || !titre || !auteur || !sectionId) {
      return NextResponse.json({ message: "Données insuffisantes." }, { status: 400 });
    }

    await dbConnect();

    // Calculer le prochain ordre (par section)
    const lastItem = await HomepageCarousel.findOne({ sectionId }).sort({ order: -1 });
    const nextOrder = (lastItem?.order || 0) + 1;

    const item = await HomepageCarousel.create({
      bookId,
      openLibraryKey,
      titre,
      auteur,
      couverture,
      categorie,
      sectionId,
      order: nextOrder,
      addedBy: (session.user as any).id,
    });

    return NextResponse.json({ success: true, message: "Livre ajouté au carrousel.", item }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// PATCH : Mettre à jour l'ordre ou l'état d'un élément
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || (role !== "ADMIN" && role !== "LIBRARIAN")) {
      return NextResponse.json({ message: "Accès refusé" }, { status: 403 });
    }

    const { itemId, order, isActive } = await req.json();
    if (!itemId) {
      return NextResponse.json({ message: "itemId requis." }, { status: 400 });
    }

    await dbConnect();

    const update: any = {};
    if (order !== undefined) update.order = order;
    if (isActive !== undefined) update.isActive = isActive;

    await HomepageCarousel.findByIdAndUpdate(itemId, update);

    return NextResponse.json({ success: true, message: "Élément mis à jour." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}

// DELETE : Retirer un livre du carrousel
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
    await HomepageCarousel.findByIdAndDelete(itemId);

    return NextResponse.json({ success: true, message: "Livre retiré du carrousel." });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}
