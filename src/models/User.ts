import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUser extends Document {
  nom: string;
  email: string;
  password?: string;
  role: "ADMIN" | "LIBRARIAN" | "USER";
  isVerified: boolean;
  verificationToken?: string;
  // Nouveaux champs profil
  photo?: string;
  adresse?: string;
  pays?: string;
  ville?: string;
  dateNaissance?: Date;
  bio?: string;
  interets?: string[];
  profession?: string;
  niveauAcademique?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema<IUser> = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Veuillez fournir un nom"],
    },
    email: {
      type: String,
      required: [true, "Veuillez fournir un email"],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Veuillez fournir un email valide",
      ],
    },
    password: {
      type: String,
      select: false, // Ne pas retourner le mot de passe par défaut
    },
    role: {
      type: String,
      enum: ["ADMIN", "LIBRARIAN", "USER"],
      default: "USER",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      type: String,
    },
    // Nouveaux champs profil
    photo: {
      type: String,
      default: null,
    },
    adresse: {
      type: String,
      default: null,
    },
    pays: {
      type: String,
      default: null,
    },
    ville: {
      type: String,
      default: null,
    },
    dateNaissance: {
      type: Date,
      default: null,
    },
    bio: {
      type: String,
      maxlength: [500, "La bio ne peut pas dépasser 500 caractères"],
      default: null,
    },
    interets: {
      type: [String],
      default: [],
    },
    profession: {
      type: String,
      default: null,
    },
    niveauAcademique: {
      type: String,
      enum: ["Primaire", "Secondaire", "Licence", "Master", "Doctorat", "Autre"],
      default: null,
    },
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
