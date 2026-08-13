"use client";

import { useAuth } from "../app/AuthContext";
import Sidebar from "./Sidebar";

export default function Shell({ children }) {
  const { user } = useAuth();

  return (
    <>
      <Sidebar />
      <main className={`min-h-screen bg-paper bg-grid ${user ? "lg:pl-60" : ""}`}>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">{children}</div>
      </main>
    </>
  );
}
