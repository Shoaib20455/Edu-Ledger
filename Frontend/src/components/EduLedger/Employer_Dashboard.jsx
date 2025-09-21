import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaSearch, FaSpinner } from "react-icons/fa";
import { ethers } from "ethers";

function EmployerDashboard() {
  const [studentId, setStudentId] = useState("");
  const [ipfsHash, setIpfsHash] = useState("");
  const [ipfsLink, setIpfsLink] = useState(""); // New state for IPFS link
  const [loading, setLoading] = useState(false);
  const [employerAddress, setEmployerAddress] = useState("");

  // Fetch the employer's wallet address on component mount
  useEffect(() => {
    const fetchEmployerAddress = async () => {
      if (window.ethereum) {
        try {
          await window.ethereum.request({ method: "eth_requestAccounts" });
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const address = await signer.getAddress();
          setEmployerAddress(address);
        } catch (error) {
          console.error("Failed to fetch employer address:", error);
          toast.error("Failed to fetch employer address. Please try again.");
        }
      } else {
        toast.error("Please install MetaMask.");
      }
    };

    fetchEmployerAddress();
  }, []);

  const handleVerifyStudent = async () => {
    if (!studentId) {
        toast.error("Please enter a Student ID.");
        return;
    }

    setLoading(true);
    try {
        const response = await fetch("http://localhost:3000/ministry/verify-student", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ studentId, employerAddress }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Failed to verify student.");
        }

        const data = await response.json();
        setIpfsHash(data.ipfsHash); // Set the IPFS hash
        setIpfsLink(data.ipfsLink); // Set the IPFS link
        toast.success("Student verified successfully!");
    } catch (error) {
        console.error("Error verifying student:", error);
        toast.error(error.message || "Failed to verify student. Please try again.");
    } finally {
        setLoading(false);
    }
};

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-8">
          Employer Dashboard
        </h1>

        {/* Verify Student Section */}
        <div className="bg-white shadow-lg rounded-lg p-6 sm:p-8 border border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Verify Student
          </h2>

          {/* Employer Address (Read-Only) */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employer Wallet Address
            </label>
            <input
              type="text"
              value={employerAddress}
              readOnly
              className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-not-allowed"
            />
          </div>

          {/* Input and Button */}
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="Enter Student ID"
              className="flex-grow p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
            <button
              onClick={handleVerifyStudent}
              disabled={loading}
              className="flex items-center justify-center bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
            >
              {loading ? (
                <FaSpinner className="animate-spin mr-2" />
              ) : (
                <FaSearch className="mr-2" />
              )}
              Verify
            </button>
          </div>

          {/* Result Section */}
          {ipfsHash && (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Verification Result
        </h3>
        <p className="text-gray-700 break-all">
            IPFS Hash: <span className="font-mono text-gray-900">{ipfsHash}</span>
        </p>
        {/* Display the IPFS Link */}
        <p className="text-gray-700 break-all mt-2">
            IPFS Link:{" "}
            <a
                href={ipfsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-blue-600 hover:underline"
            >
                {ipfsLink}
            </a>
        </p>
    </div>
)}
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer />
    </div>
  );
}

export default EmployerDashboard;