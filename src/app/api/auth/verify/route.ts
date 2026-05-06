import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    if (!token || !email) {
      return NextResponse.json({ message: "Token ou email manquant" }, { status: 400 });
    }

    const user = await User.findOne({ email, verificationToken: token });

    if (!user) {
      return NextResponse.json({ message: "Lien de vérification invalide ou expiré" }, { status: 400 });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    // Rediriger vers la page de login après succès (à créer dans la phase UI)
    return NextResponse.redirect(new URL("/login?verified=true", req.url));
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la vérification", error: error.message }, { status: 500 });
  }
}
