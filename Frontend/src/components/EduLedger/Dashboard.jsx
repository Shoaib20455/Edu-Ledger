import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { ethers } from "ethers";
import "react-toastify/dist/ReactToastify.css";

function Dashboard() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [isApprovedEmployer, setIsApprovedEmployer] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false); // Loading state for wallet connection

  // Hardcoded ministry address
  const MINISTRY_ADDRESS = "0x5c345fB086845fa5081A2f7F25eB3A8E94803c1e";

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        setIsConnecting(true); // Start loading
        await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
        await window.ethereum.request({ method: "eth_requestAccounts" });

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

        return address; // Return the connected address
      } catch (error) {
        console.error("Wallet connection failed:", error);
        let errorMessage = "Failed to connect wallet. Please try again.";
        if (error.code === 4001) {
          errorMessage = "Connection request rejected. Please approve the connection to proceed.";
        }
        toast.error(errorMessage, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        return null;
      } finally {
        setIsConnecting(false); // Stop loading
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
      return null;
    }
  };

  const checkIfEmployerIsApproved = async (address) => {
    try {
      const response = await fetch(`http://localhost:3000/ministry/is-employer-approved?address=${address}`);
      if (!response.ok) {
        throw new Error("Failed to check employer approval status");
      }
      const data = await response.json();
      return data.isApproved;
    } catch (error) {
      console.error("Error checking employer approval status:", error);
      toast.error("Failed to check employer approval status. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return false;
    }
  };

  const handleEmployerLogin = async () => {
    if (!account) {
      const address = await connectWallet();
      if (address) {
        const isApproved = await checkIfEmployerIsApproved(address);
        if (isApproved) {
          toast.success("Employer approved. Redirecting to dashboard...", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          setTimeout(() => navigate("/EduLedger/Employer_Dashboard"), 3100);
        } else {
          toast.info("Employer not approved. Please request access.", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          setTimeout(() => navigate("/empRequestaccessform"), 3100);
        }
      }
    } else {
      const isApproved = await checkIfEmployerIsApproved(account);
      if (isApproved) {
        toast.success("Employer approved. Redirecting to dashboard...", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setTimeout(() => navigate("/EduLedger/Employer_Dashboard"), 3100);
      } else {
        toast.info("Employer not approved. Please request access.", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setTimeout(() => navigate("/empRequestaccessform"), 3100);
      }
    }
  };

  const handleMinistryLogin = async () => {
    if (!account) {
      const address = await connectWallet();
      if (address) {
        // Check if the connected wallet is the ministry address
        if (address.toLowerCase() === MINISTRY_ADDRESS.toLowerCase()) {
          toast.success("Ministry access granted. Redirecting to dashboard...", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          setTimeout(() => navigate("/EduLedger/Edu-admindashboard", { state: { ministryAddress: address } }), 3100);
        } else {
          toast.error("You are not authorized to access the ministry dashboard.", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
        }
      }
    } else {
      // Check if the connected wallet is the ministry address
      if (account.toLowerCase() === MINISTRY_ADDRESS.toLowerCase()) {
        toast.success("Ministry access granted. Redirecting to dashboard...", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setTimeout(() => navigate("/EduLedger/Edu-admindashboard", { state: { ministryAddress: account } }), 3100);
      } else {
        toast.error("You are not authorized to access the ministry dashboard.", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      }
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Toast Container */}
      <ToastContainer />

      

      <section className="pt-12 mx-auto max-w-screen-xl pb-6 px-4 items-center lg:flex md:px-8">
        <div className="space-y-4 flex-1 sm:text-center lg:text-left">
          <h1 className="text-gray-900 font-bold text-4xl xl:text-5xl">
            Welcome to the{" "}
            <span className="text-indigo-600">Education Ministry Portal</span>
          </h1>
          <p className="text-gray-500 max-w-xl leading-relaxed sm:mx-auto lg:ml-0">
          This portal is designed for the Education Ministry and Employers. The Ministry will validate university and employer requests, while Employers will verify student's academic records securely and efficiently.
          </p>
        </div>
        <div className="flex-1 text-center mt-7 lg:mt-0 lg:ml-3">
          <img
            src="https://i.postimg.cc/HxHyt53c/undraw-heatmap-uyye.png"
            className="w-full mx-auto sm:w-10/12 lg:w-full transform hover:scale-105 transition-transform duration-300 cursor-pointer"
            alt="Education Ministry Illustration"
          />
        </div>
      </section>

      {/* Role-Based Cards */}
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 mt-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:gap-12">
          {/* Ministry Staff Card */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex flex-col justify-between">
            <div>
              <div className="flex justify-center">
                <img
                  src="https://img.icons8.com/color/96/000000/administrator-male.png"
                  alt="Ministry Staff Icon"
                  className="w-24 h-24 mb-6 transform hover:scale-110 transition-transform duration-300 cursor-pointer"
                />
              </div>
              <h2 className="text-2xl text-center font-bold text-gray-900 mb-4">
                For Ministry Staff
              </h2>
              <p className="text-gray-500 text-center mb-6">
                Manage academic records, verify degrees, and oversee university operations.
              </p>
            </div>
            <button
              onClick={handleMinistryLogin}
              disabled={isConnecting}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              {isConnecting
                ? "Connecting..."
                : account
                ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}`
                : "Ministry Login"}
            </button>
            <p className="text-gray-500 text-center text-sm mt-2">
              Click the button above to connect your MetaMask wallet.
            </p>
          </div>

          {/* Employer Card */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex flex-col justify-between">
            <div>
              <div className="flex justify-center">
                <img
                  src="https://img.icons8.com/color/96/000000/businessman.png"
                  alt="Employer Icon"
                  className="w-24 h-24 mb-6 transform hover:scale-110 transition-transform duration-300 cursor-pointer"
                />
              </div>
              <h2 className="text-2xl text-center font-bold text-gray-900 mb-4">
                For Employers
              </h2>
              <p className="text-gray-500 text-center mb-6">
                Verify academic credentials and request access to student records.
              </p>
            </div>
            <button
              onClick={handleEmployerLogin}
              disabled={isConnecting}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              {isConnecting
                ? "Connecting..."
                : account
                ? "Employer Dashboard"
                : "Employer Login"}
            </button>
            <p className="text-gray-500 text-center text-sm mt-2">
              {account
                ? "Click the button above to access the employer dashboard."
                : "Click the button above to connect your wallet and login."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;