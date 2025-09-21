// src/components/Footer.js
import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-800 dark:bg-gray-900 rounded-lg shadow-sm m-4">
      <div className="w-full mx-auto max-w-screen-xl p-4 md:flex md:items-center md:justify-between">
        <span className="text-sm text-gray-400 dark:text-gray-300 sm:text-center">
          &copy; 2025{" "}
          <a href="#" className="hover:underline text-gray-300 dark:text-gray-100">
            EduLedger
          </a>
          . All Rights Reserved.
        </span>
        <ul className="flex flex-wrap items-center mt-3 text-sm font-medium text-gray-400 dark:text-gray-300 sm:mt-0">
          <li>
            <a
              href="/EduLedger/about"
              className="hover:underline text-gray-400 dark:text-gray-300 me-4 md:me-6"
            >
              About
            </a>
          </li>
          <li>
            <a
              href="#"
              className="hover:underline text-gray-400 dark:text-gray-300 me-4 md:me-6"
            >
              Privacy Policy
            </a>
          </li>
          <li>
            <a
              href="/EduLedger/terms&cond"
              className="hover:underline text-gray-400 dark:text-gray-300 me-4 md:me-6"
            >
              Terms And Conditions
            </a>
          </li>
          <li>
            <a
              href="/EduLedger/contactus"
              className="hover:underline text-gray-400 dark:text-gray-300"
            >
              Contact
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
