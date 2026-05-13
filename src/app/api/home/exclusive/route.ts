import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import HomepageExclusive from "@/models/HomepageExclusive";

export async function GET() {
  try {
    await dbConnect();

    const items = await HomepageExclusive.find({ isActive: true })
      .sort({ order: 1, addedAt: -1 })
      .lean();

    const books = items.map((item: any) => ({
      id: item.openLibraryKey || item.bookId,
      title: item.titre,
      author: item.auteur,
      cover: item.couverture || null,
      category: item.categoryLabel,
      rating: item.rating,
    }));

    return NextResponse.json({ success: true, books });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}
