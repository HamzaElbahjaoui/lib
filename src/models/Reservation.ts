import mongoose, { Document, Model, Schema } from "mongoose";

export interface IReservation extends Document {
  userId: string;
  userEmail: string;
  userNom: string;
  openLibraryKey?: string;
  bookId?: string;
  source: "EXTERNAL" | "PLATFORM";
  titre: string;
  auteur: string;
  couverture?: string;
  status: "pending" | "pending_pickup" | "approved" | "loaned" | "rejected" | "returned";
  categorie?: string;
  format?: "PHYSICAL" | "DIGITAL";
  prix: number;
  isPaid: boolean;
  paymentMethod?: "CASH" | "CARD";
  pickupDeadlineAt?: Date;
  loanedAt?: Date;
  dueDateAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema: Schema<IReservation> = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    userNom: { type: String, required: true },
    openLibraryKey: { type: String, required: false, index: true },
    bookId: { type: String, required: false, index: true },
    source: { type: String, enum: ["EXTERNAL", "PLATFORM"], default: "EXTERNAL", index: true },
    titre: { type: String, required: true },
    auteur: { type: String, required: true },
    couverture: { type: String },
    status: {
      type: String,
      enum: ["pending", "pending_pickup", "approved", "loaned", "rejected", "returned"],
      default: "pending",
    },
    categorie: { type: String, default: "Général" },
    format: { type: String, enum: ["PHYSICAL", "DIGITAL"], required: false, index: true },
    prix: { type: Number, default: 0 },
    isPaid: { type: Boolean, default: false },
    paymentMethod: { type: String, enum: ["CASH", "CARD"], required: false },
    pickupDeadlineAt: { type: Date, required: false, index: true },
    loanedAt: { type: Date, required: false, index: true },
    dueDateAt: { type: Date, required: false, index: true },
  },
  { timestamps: true }
);

const Reservation: Model<IReservation> =
  mongoose.models.Reservation || mongoose.model<IReservation>("Reservation", ReservationSchema);

export default Reservation;
