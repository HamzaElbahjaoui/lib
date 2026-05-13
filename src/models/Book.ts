import mongoose, { Document, Model, Schema } from "mongoose";

export interface IBook extends Document {
  titre: string;
  auteur: string;
  isbn?: string;
  description?: string;
  couverture?: string;
  openLibraryKey?: string;
  apiId?: string;
  categorie?: string;
  classification?: string;
  type?: string;
  isExternal?: boolean;
  isPlatform?: boolean;
  format?: "PHYSICAL" | "DIGITAL";
  disponible: boolean;
  stock: number;
  prix?: number;
  contenu?: string;
  fichierNumerique?: string;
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
    isbn: {
      type: String,
    },
    description: {
      type: String,
    },
    couverture: {
      type: String,
    },
    openLibraryKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    apiId: {
      type: String,
      unique: true,
      sparse: true,
    },
    categorie: {
      type: String,
      default: "Général",
    },
    classification: {
      type: String,
    },
    type: {
      type: String,
      default: "Livre",
    },
    isExternal: {
      type: Boolean,
      default: false,
    },
    isPlatform: {
      type: Boolean,
      default: false,
      index: true,
    },
    format: {
      type: String,
      enum: ["PHYSICAL", "DIGITAL"],
      default: "DIGITAL",
      index: true,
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
    contenu: {
      type: String,
    },
    fichierNumerique: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const Book: Model<IBook> = mongoose.models.Book || mongoose.model<IBook>("Book", BookSchema);

export default Book;
