import React, { useState } from "react";
import { ethers } from "ethers";
import EduLedgerdashboard from "./Edu-admindashboard"; // Importing the Dashboard page

function EduledgerAdminLogin() {
  const [account, setAccount] = useState(null);

  // Function to connect MetaMask
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Request account access if needed
        await window.ethereum.request({ method: "eth_requestAccounts" });

        // Initialize ethers provider
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();

        setAccount(address);
      } catch (error) {
        console.error("Wallet connection failed:", error);
        alert("Failed to connect wallet. Please try again.");
      }
    } else {
      alert("Please install MetaMask.");
    }
  };

  // If connected, show the dashboard
  if (account) {
    return <EduLedgerdashboard />;
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 dark:bg-gray-900 p-6">
      {/* Login Card */}
      <div className="w-full max-w-4xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-300 dark:border-gray-700">
        {/* Left Side: Image Section */}
        <div className="w-full md:w-1/2 flex justify-center items-center p-6 bg-gradient-to-r from-blue-500 to-purple-500 dark:from-purple-700 dark:to-indigo-800">
          <img
            src="https://cdn.pixabay.com/photo/2018/11/13/21/43/avatar-3814049_640.png"
            alt="Profile"
            className="w-56 h-56 md:w-72 md:h-72 rounded-full border-4 border-white dark:border-gray-300 shadow-lg"
          />
        </div>

        {/* Right Side: MetaMask Login */}
        <div className="w-full md:w-1/2 flex justify-center items-center p-8">
          <div className="w-full max-w-md">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">
              Admin Login
            </h2>

            {/* MetaMask Connect Button */}
            <button
              onClick={connectWallet}
              className="w-full bg-blue-500 dark:bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-blue-600 dark:hover:bg-purple-700 transition duration-300"
            >
              {account ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}` : "Connect with MetaMask"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EduledgerAdminLogin;