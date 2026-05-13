import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import UserLibrary from "@/models/UserLibrary";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const userId = (session.user as any)?.id;
    await dbConnect();
    const items = await UserLibrary.find({ userId }).sort({ addedAt: -1 });
    return NextResponse.json({ items }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const body = await req.json();
    const { bookId, openLibraryKey, titre, auteur, couverture, format, source, readUrl } = body;

    if ((!bookId && !openLibraryKey) || !titre) {
      return NextResponse.json({ message: "Données insuffisantes." }, { status: 400 });
    }

    const userId = (session.user as any)?.id;
    await dbConnect();

    const filter: any = { userId };
    if (bookId) filter.bookId = bookId;
    else filter.openLibraryKey = openLibraryKey;

    const existing = await UserLibrary.findOne(filter);
    if (existing) {
      return NextResponse.json({ message: "Ce livre est déjà dans votre bibliothèque." }, { status: 400 });
    }

    const item = await UserLibrary.create({
      userId,
      bookId,
      openLibraryKey,
      titre,
      auteur,
      couverture,
      format,
      source,
      readUrl,
    });

    return NextResponse.json({ message: "Ajouté à votre bibliothèque.", item }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Non authentifié" }, { status: 401 });

    const { libraryId } = await req.json();
    if (!libraryId) return NextResponse.json({ message: "ID requis." }, { status: 400 });

    const userId = (session.user as any)?.id;
    await dbConnect();

    const item = await UserLibrary.findOne({ _id: libraryId, userId });
    if (!item) return NextResponse.json({ message: "Introuvable." }, { status: 404 });

    await UserLibrary.findByIdAndDelete(libraryId);
    return NextResponse.json({ message: "Retiré de votre bibliothèque." }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur serveur", error: error.message }, { status: 500 });
  }
}
