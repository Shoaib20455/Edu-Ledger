import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "react-toastify/dist/ReactToastify.css";

const StuDegreeVerForm = () => {
  const [formData, setFormData] = useState({
    studentName: "",
    rollNumber: "",
    degreeTitle: "",
    passingYear: "",
    universityName: "",
    degreeHash: "",
  });

  const [errors, setErrors] = useState({});
  const [account, setAccount] = useState(null); // State to store connected wallet address
  const navigate = useNavigate(); // Hook for navigation

  // Connect to MetaMask wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setAccount(address);
        toast.success(`Connected: ${address.slice(0, 6)}...${address.slice(-4)}`);
      } catch (error) {
        console.error("Wallet connection failed:", error);
        toast.error("Failed to connect wallet. Please try again.");
      }
    } else {
      toast.error("Please install MetaMask.");
    }
  };

  // Disconnect MetaMask wallet and navigate
  const disconnectWallet = async () => {
    try {
      // Revoke MetaMask permissions (if supported)
      if (window.ethereum) {
        await window.ethereum.request({
          method: "wallet_revokePermissions",
          params: [{ eth_accounts: {} }],
        });
      }

      // Reset account state
      setAccount(null);
      toast.info("Wallet disconnected.");

      // Navigate to a specific route after logout
      navigate("/eduledger"); // Replace with your desired route
    } catch (error) {
      console.error("Failed to revoke permissions:", error);
      toast.error("Failed to disconnect wallet. Please try again.");
    }
  };

  // Check if wallet is already connected on component mount
  useEffect(() => {
    const checkWalletConnection = async () => {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: "eth_accounts" });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      }
    };

    checkWalletConnection();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear errors when the user starts typing
    setErrors({
      ...errors,
      [name]: "",
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.studentName) newErrors.studentName = "Student Name is required";
    if (!formData.degreeTitle) newErrors.degreeTitle = "Degree Title is required";
    if (!formData.degreeHash) newErrors.degreeHash = "Degree Hash is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      alert("Form submitted successfully!");
      console.log("Form Data:", formData);
      
      // Navigate to /verificationresult after successful submission
      navigate("/verificationresult");
    } else {
      alert("Please fill all the required fields.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 relative">
      {/* Wallet Connection Status and Logout Button */}
      <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2">
        {account ? (
          <>
            <div className="bg-green-100 text-green-800 px-4 py-2 mt-5 rounded-lg shadow-md">
              Connected: {account.slice(0, 6)}...{account.slice(-4)}
            </div>
            <button
              onClick={disconnectWallet}
              className="bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <button
            onClick={connectWallet}
            className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition"
          >
            Connect Wallet
          </button>
        )}
      </div>

      {/* Form */}
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-600">Student Degree Form</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Student Name</label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleChange}
              className={`mt-1 block w-full px-4 py-2 border ${
                errors.studentName ? "border-red-500" : "border-gray-300"
              } rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500`}
              placeholder="Enter full name"
            />
            {errors.studentName && (
              <p className="text-red-500 text-sm mt-1">{errors.studentName}</p>
            )}
          </div>

          {/* Roll Number / Registration Number */}
          

          {/* Degree Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Degree Title</label>
            <input
              type="text"
              name="degreeTitle"
              value={formData.degreeTitle}
              onChange={handleChange}
              className={`mt-1 block w-full px-4 py-2 border ${
                errors.degreeTitle ? "border-red-500" : "border-gray-300"
              } rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500`}
              placeholder="Enter degree title (e.g., BS Computer Science)"
            />
            {errors.degreeTitle && (
              <p className="text-red-500 text-sm mt-1">{errors.degreeTitle}</p>
            )}
          </div>

          {/* Passing Year */}
          

          {/* University Name */}
         

          {/* Degree Hash */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Degree Hash
            </label>
            <input
              type="text"
              name="degreeHash"
              value={formData.degreeHash}
              onChange={handleChange}
              className={`mt-1 block w-full px-4 py-2 border ${
                errors.degreeHash ? "border-red-500" : "border-gray-300"
              } rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500`}
              placeholder="Enter degree hash"
            />
            {errors.degreeHash && (
              <p className="text-red-500 text-sm mt-1">{errors.degreeHash}</p>
            )}
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300"
            >
              Submit
            </button>
          </div>
        </form>
      </div>

      {/* Toast Container for Notifications */}
      <ToastContainer />
    </div>
  );
};

export default StuDegreeVerForm;