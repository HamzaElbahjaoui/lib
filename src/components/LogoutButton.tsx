"use client";
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button 
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-white bg-red-600/80 hover:bg-red-600 focus:ring-4 focus:outline-none focus:ring-red-800 font-medium rounded-full text-sm px-6 py-2.5 text-center transition-all"
    >
      Déconnexion
    </button>
  );
}
