import mongoose, { Document, Model, Schema } from "mongoose";

export interface IReservation extends Document {
  userId: string;
  userEmail: string;
  userNom: string;
  openLibraryKey: string;
  titre: string;
  auteur: string;
  couverture?: string;
  status: "pending" | "approved" | "rejected" | "returned";
  categorie?: string;
  prix: number;
  isPaid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema: Schema<IReservation> = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    userNom: { type: String, required: true },
    openLibraryKey: { type: String, required: true },
    titre: { type: String, required: true },
    auteur: { type: String, required: true },
    couverture: { type: String },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "returned"],
      default: "pending",
    },
    categorie: { type: String, default: "Général" },
    prix: { type: Number, default: 0 },
    isPaid: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Reservation: Model<IReservation> =
  mongoose.models.Reservation || mongoose.model<IReservation>("Reservation", ReservationSchema);

export default Reservation;
