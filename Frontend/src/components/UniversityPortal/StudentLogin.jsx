import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { ToastContainer, toast } from "react-toastify"; // Import Toastify
import { ethers } from "ethers"; // Import ethers for MetaMask connection
import "react-toastify/dist/ReactToastify.css"; // Import Toastify styles

function StudentLogin() {
  const [account, setAccount] = useState(null); // State to store connected wallet address
  const navigate = useNavigate(); // Initialize useNavigate

  // Function to connect MetaMask wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Force MetaMask to ask for connection approval every time
        await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
  
        // Request account access
        await window.ethereum.request({ method: "eth_requestAccounts" });
  
        // Initialize ethers provider
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
  
        setAccount(address); // Set the connected wallet address
        toast.success(`Connected: ${address.slice(0, 6)}...${address.slice(-4)}`, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
  
        // Redirect to student dashboard after successful connection
        setTimeout(() => navigate("/student-dashboard", { state: { walletAddress: address } }), 3100);
      } catch (error) {
        console.error("Wallet connection failed:", error);
        toast.error("Failed to connect wallet. Please try again.", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      }
    } else {
      toast.error("Please install MetaMask.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    }
  };
  

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-50 to-green-100 flex justify-center items-center">
      {/* Toast Container */}
      <ToastContainer />

      {/* Card Container */}
      <div className="bg-white shadow-md rounded-lg p-8 w-96">
        <h1 className="text-2xl font-bold text-center text-gray-700 mb-6">
          Student Login
        </h1>

        {/* Connect Wallet Button */}
        <button
          onClick={connectWallet}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-600 transition"
        >
          {account ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
        </button>
      </div>
    </div>
  );
}

export default StudentLogin;