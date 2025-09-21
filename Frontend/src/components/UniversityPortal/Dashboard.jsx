import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { ethers } from "ethers";
import "react-toastify/dist/ReactToastify.css";

function Dashboard() {
  const navigate = useNavigate();
  const [adminAccount, setAdminAccount] = useState(null); // State to store connected admin wallet address
  const [studentAccount, setStudentAccount] = useState(null); // State to store connected student wallet address
  const [isConnectingAdmin, setIsConnectingAdmin] = useState(false); // Loading state for admin wallet connection
  const [isConnectingStudent, setIsConnectingStudent] = useState(false); // Loading state for student wallet connection

  // Function to connect MetaMask wallet for admin
const connectAdminWallet = async () => {
  if (window.ethereum) {
    try {
      setIsConnectingAdmin(true); // Start loading
      await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setAdminAccount(address); // Set the connected wallet address
      toast.success(`Connected: ${address.slice(0, 6)}...${address.slice(-4)}`, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });

      // Redirect to admin dashboard after successful connection
      setTimeout(() => navigate("/admin-dashboard", { state: { account: address } }), 3100);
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
    } finally {
      setIsConnectingAdmin(false); // Stop loading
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

  // Function to connect MetaMask wallet for student
  const connectStudentWallet = async () => {
    if (window.ethereum) {
      try {
        setIsConnectingStudent(true); // Start loading
        await window.ethereum.request({ method: "wallet_requestPermissions", params: [{ eth_accounts: {} }] });
        await window.ethereum.request({ method: "eth_requestAccounts" });

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();

        setStudentAccount(address); // Set the connected wallet address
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
      } finally {
        setIsConnectingStudent(false); // Stop loading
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

  // Function to disconnect wallet
  const disconnectWallet = (role) => {
    if (role === "admin") {
      setAdminAccount(null);
    } else if (role === "student") {
      setStudentAccount(null);
    }
    toast.info("Wallet disconnected.", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  // MetaMask installation prompt
  if (!window.ethereum) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            MetaMask is Required
          </h1>
          <p className="text-gray-500 mb-6">
            Please install MetaMask to use this application.
          </p>
          <a
            href="https://metamask.io/download.html"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 cursor-pointer"
          >
            Install MetaMask
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Toast Container */}
      <ToastContainer />

      <section className="pt-12 mx-auto max-w-screen-xl pb-6 px-4 items-center lg:flex md:px-8">
        <div className="space-y-4 flex-1 sm:text-center lg:text-left">
          <h1 className="text-gray-900 font-bold text-4xl xl:text-5xl">
            Welcome to the{" "}
            <span className="text-indigo-600">University Portal</span>
          </h1>
          <p className="text-gray-500 max-w-xl leading-relaxed sm:mx-auto lg:ml-0">
          This portal will be used by universities and students. Students can request degree verification, track their verification status, and retrieve their verified academic documents from IPFS. Universities will review student requests, validate records with the Education Ministry, and issue secure academic documents upon successful validation.
          </p>
        </div>
        <div className="flex-1 text-center mt-7 lg:mt-0 lg:ml-3">
          <img
            src="https://i.postimg.cc/HxHyt53c/undraw-heatmap-uyye.png"
            className="w-full mx-auto sm:w-10/12 lg:w-full transform hover:scale-105 transition-transform duration-300 cursor-pointer"
            alt="University Portal Illustration"
          />
        </div>
      </section>

      {/* Role-Based Cards */}
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 mt-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:gap-12">
          {/* Admin Card */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex flex-col justify-between">
            <div>
              <div className="flex justify-center">
                <img
                  src="https://img.icons8.com/color/96/000000/administrator-male.png"
                  alt="Admin Icon"
                  className="w-24 h-24 mb-6 transform hover:scale-110 transition-transform duration-300 cursor-pointer"
                />
              </div>
              <h2 className="text-2xl text-center font-bold text-gray-900 mb-4">
                For University Admin
              </h2>
              <p className="text-gray-500 text-center mb-6">
                Manage student records, verify degrees, and oversee university operations.
              </p>
            </div>
            <button
              onClick={adminAccount ? () => disconnectWallet("admin") : connectAdminWallet}
              disabled={isConnectingAdmin}
              aria-label={adminAccount ? "Disconnect Admin Wallet" : "Connect Admin Wallet"}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              {isConnectingAdmin
                ? "Connecting..."
                : adminAccount
                ? `Disconnect: ${adminAccount.slice(0, 6)}...${adminAccount.slice(-4)}`
                : "Admin Login"}
            </button>
            <p className="text-gray-500 text-center text-sm mt-2">
              Click the button above to connect your MetaMask wallet.
            </p>
          </div>

          {/* Student Card */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex flex-col justify-between">
            <div>
              <div className="flex justify-center">
                <img
                  src="https://img.icons8.com/color/96/000000/student-male.png"
                  alt="Student Icon"
                  className="w-24 h-24 mb-6 transform hover:scale-110 transition-transform duration-300 cursor-pointer"
                />
              </div>
              <h2 className="text-2xl text-center font-bold text-gray-900 mb-4">
                For Students
              </h2>
              <p className="text-gray-500 text-center mb-6">
                Access your academic records, verify degrees, and manage your profile.
              </p>
            </div>
            <button
              onClick={studentAccount ? () => disconnectWallet("student") : connectStudentWallet}
              disabled={isConnectingStudent}
              aria-label={studentAccount ? "Disconnect Student Wallet" : "Connect Student Wallet"}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 cursor-pointer"
            >
              {isConnectingStudent
                ? "Connecting..."
                : studentAccount
                ? `Disconnect: ${studentAccount.slice(0, 6)}...${studentAccount.slice(-4)}`
                : "Student Login"}
            </button>
            <p className="text-gray-500 text-center text-sm mt-2">
              Click the button above to connect your MetaMask wallet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;