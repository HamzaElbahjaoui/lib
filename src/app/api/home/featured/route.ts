import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import HomepageCarousel from "@/models/HomepageCarousel";

export async function GET() {
  try {
    await dbConnect();

    const items = await HomepageCarousel.find({ isActive: true })
      .sort({ sectionId: 1, order: 1, addedAt: -1 })
      .lean();

    const featured: Record<string, any[]> = {};

    for (const item of items) {
      const sectionId = (item as any).sectionId;
      if (!sectionId) continue;
      if (!featured[sectionId]) featured[sectionId] = [];

      featured[sectionId].push({
        id: (item as any).openLibraryKey || (item as any).bookId,
        title: (item as any).titre,
        author: (item as any).auteur,
        cover: (item as any).couverture || null,
        popularity: 999999,
      });
    }

    return NextResponse.json({ success: true, featured });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}
