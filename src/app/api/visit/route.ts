import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Visitor from "@/models/Visitor";

function getVidFromCookieHeader(cookieHeader: string | null) {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";").map((p) => p.trim());
  for (const part of parts) {
    if (part.startsWith("vid=")) return decodeURIComponent(part.slice(4));
  }
  return null;
}

export async function POST(req: Request) {
  try {
    await dbConnect();

    const cookieHeader = req.headers.get("cookie");
    let vid = getVidFromCookieHeader(cookieHeader);

    const now = new Date();

    if (!vid) {
      vid = crypto.randomUUID();
      await Visitor.create({ vid, firstSeenAt: now, lastSeenAt: now, visits: 1 });
    } else {
      await Visitor.findOneAndUpdate(
        { vid },
        { $set: { lastSeenAt: now }, $inc: { visits: 1 } },
        { upsert: true }
      );
    }

    const res = NextResponse.json({ success: true });

    if (!cookieHeader || !cookieHeader.includes(`vid=${encodeURIComponent(vid)}`)) {
      res.cookies.set({
        name: "vid",
        value: vid,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return res;
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur", error: error.message }, { status: 500 });
  }
}
