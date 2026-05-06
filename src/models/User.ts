import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUser extends Document {
  nom: string;
  email: string;
  password?: string;
  role: "ADMIN" | "LIBRARIAN" | "USER";
  isVerified: boolean;
  verificationToken?: string;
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
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
