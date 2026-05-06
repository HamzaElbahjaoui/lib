import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email, password } = await req.json();

    const user = await User.findOne({ email }).select("+password");
    
    if (!user || !user.password) {
      return NextResponse.json({ message: "Email ou mot de passe incorrect" }, { status: 401 });
    }

    if (!user.isVerified) {
      return NextResponse.json({ message: "Veuillez vérifier votre email avant de vous connecter" }, { status: 403 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ message: "Email ou mot de passe incorrect" }, { status: 401 });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secret_key_fallback",
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({
      message: "Connexion réussie",
      user: { id: user._id, nom: user.nom, email: user.email, role: user.role }
    }, { status: 200 });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de la connexion", error: error.message }, { status: 500 });
  }
}
