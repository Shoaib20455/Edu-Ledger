import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers"; // Import ethers for MetaMask connection
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminLogin() {
  const [account, setAccount] = useState(null); // State to store connected wallet address
  const navigate = useNavigate();

  // Function to connect MetaMask wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Reset the provider to force MetaMask pop-up
        await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });

        // Request account access
        await window.ethereum.request({ method: "eth_requestAccounts" });

        // Initialize ethers provider
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();

        setAccount(address); // Set the connected wallet address
        toast.success(`Connected: ${address.slice(0, 6)}...${address.slice(-4)}`);

        // Redirect to Admin Dashboard after successful connection
        navigate("/admin-dashboard", { state: { account: address } }); // Pass the wallet address
      } catch (error) {
        console.error("Wallet connection failed:", error);
        toast.error("Failed to connect wallet. Please try again.");
      }
    } else {
      toast.error("Please install MetaMask.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-lg p-8 w-96">
        <h2 className="text-3xl font-semibold text-center mb-6">Admin Login</h2>

        {/* Connect Wallet Button */}
        <button
          onClick={connectWallet}
          className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition"
        >
          {account ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
        </button>
      </div>

      {/* Toast Notifications */}
      <ToastContainer />
    </div>
  );
}

export default AdminLogin;