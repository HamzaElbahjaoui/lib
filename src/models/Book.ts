import mongoose, { Document, Model, Schema } from "mongoose";

export interface IBook extends Document {
  titre: string;
  auteur: string;
  couverture?: string;
  openLibraryKey: string;
  categorie?: string;
  disponible: boolean;
  stock: number;
  prix?: number;
  createdAt: Date;
  updatedAt: Date;
}

const BookSchema: Schema<IBook> = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
    },
    auteur: {
      type: String,
      required: true,
    },
    couverture: {
      type: String,
    },
    openLibraryKey: {
      type: String,
      required: true,
      unique: true,
    },
    categorie: {
      type: String,
      default: "Général",
    },
    disponible: {
      type: Boolean,
      default: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 1,
    },
    prix: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Book: Model<IBook> = mongoose.models.Book || mongoose.model<IBook>("Book", BookSchema);

export default Book;
