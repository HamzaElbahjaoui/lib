import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import crypto from "crypto";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { sendEmail } from "@/lib/sendEmail";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { nom, email, password } = await req.json();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "Un compte avec cet email existe déjà" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      nom,
      email,
      password: hashedPassword,
      verificationToken,
    });

    const verificationLink = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/verify?token=${verificationToken}&email=${email}`;
    
    await sendEmail(
      email,
      "Vérification de votre compte - Bibliothèque Numérique",
      `<div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Bienvenue ${nom} !</h2>
        <p>Merci de vous être inscrit sur notre Bibliothèque Numérique.</p>
        <p>Veuillez cliquer sur le bouton ci-dessous pour vérifier votre compte :</p>
        <a href="${verificationLink}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 10px;">Vérifier mon compte</a>
       </div>`
    );

    return NextResponse.json({ message: "Utilisateur créé avec succès. Veuillez vérifier votre email." }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de l'inscription", error: error.message }, { status: 500 });
  }
}
