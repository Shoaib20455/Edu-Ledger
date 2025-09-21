// components/Layout.jsx
import React from "react";
import Navbar from "./Shared/Navigation";

export default function Layout({ children }) {
  return (
    <div className="bg-gray-50">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}