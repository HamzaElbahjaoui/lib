import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import Book from "@/models/Book";
import dbConnect from "@/lib/dbConnect";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session?.user || !(session?.user as any)?.id) {
      return NextResponse.json({ message: "Non autorisé" }, { status: 401 });
    }

    await dbConnect();
    const book = await Book.findById(id);
    if (!book) {
      return NextResponse.json({ message: "Livre introuvable" }, { status: 404 });
    }

    const file = book.fichierNumerique;
    if (!file || typeof file !== "string" || !file.startsWith("data:application/pdf;base64,")) {
      return NextResponse.json({ message: "Fichier PDF indisponible" }, { status: 404 });
    }

    // Strip data URL prefix and decode base64
    const base64Data = file.split("base64,")[1];
    const buffer = Buffer.from(base64Data, "base64");

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Cache-Control": "public, max-age=3600",
        "Content-Disposition": `inline; filename="${book.titre.replace(/[^a-zA-Z0-9]/g, "_")}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("[GET /api/pdf/[id]] error:", error);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}
