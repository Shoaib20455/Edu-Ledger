import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-50 to-gray-100 dark:bg-gradient-to-r dark:from-gray-900 dark:to-gray-800 p-6 flex items-center justify-center">
      <div className="max-w-4xl w-full bg-white dark:bg-gray-800 shadow-xl rounded-lg p-8 md:p-12">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-6">
          Terms and Conditions
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg">
          By accessing and using this portal, you agree to the following terms and conditions.
        </p>
        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-4">
          <li className="text-lg">Users must provide accurate and complete information.</li>
          <li className="text-lg">Unauthorized access is strictly prohibited.</li>
          <li className="text-lg">The portal reserves the right to modify these terms at any time.</li>
          <li className="text-lg">Users are responsible for maintaining the confidentiality of their credentials.</li>
          <li className="text-lg">Any misuse of the portal will result in immediate termination of access.</li>
        </ul>
      </div>
    </div>
  );
};

export { TermsAndConditions };
