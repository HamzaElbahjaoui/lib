import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import ViewLog from "@/models/ViewLog";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { bookId, openLibraryKey, titre, auteur, couverture } = body;

    if (!bookId || !titre || !auteur) {
      return NextResponse.json({ message: "Données insuffisantes pour logger la vue." }, { status: 400 });
    }

    await dbConnect();

    // Récupérer l'IP et User-Agent (optionnel, pour analytics)
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0] : req.headers.get("x-real-ip") || "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";

    const logEntry = {
      bookId,
      openLibraryKey,
      titre,
      auteur,
      couverture,
      userId: (session?.user as any)?.id || undefined,
      userEmail: session?.user?.email || undefined,
      userNom: session?.user?.name || undefined,
      ip,
      userAgent,
    };

    await ViewLog.create(logEntry);

    return NextResponse.json({ success: true, message: "Vue enregistrée." }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de l'enregistrement de la vue", error: error.message }, { status: 500 });
  }
}
