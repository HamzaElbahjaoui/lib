import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUserLibrary extends Document {
  userId: string;
  bookId?: string;
  openLibraryKey?: string;
  titre: string;
  auteur: string;
  couverture?: string;
  format?: "PHYSICAL" | "DIGITAL";
  source: "PLATFORM" | "EXTERNAL";
  readUrl?: string;
  addedAt: Date;
}

const UserLibrarySchema: Schema<IUserLibrary> = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    bookId: { type: String, index: true },
    openLibraryKey: { type: String, index: true },
    titre: { type: String, required: true },
    auteur: { type: String, required: true },
    couverture: { type: String },
    format: { type: String, enum: ["PHYSICAL", "DIGITAL"] },
    source: { type: String, enum: ["PLATFORM", "EXTERNAL"], default: "EXTERNAL" },
    readUrl: { type: String },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

UserLibrarySchema.index({ userId: 1, bookId: 1 }, { unique: true, sparse: true });
UserLibrarySchema.index({ userId: 1, openLibraryKey: 1 }, { unique: true, sparse: true });

const UserLibrary: Model<IUserLibrary> =
  mongoose.models.UserLibrary || mongoose.model<IUserLibrary>("UserLibrary", UserLibrarySchema);

export default UserLibrary;
