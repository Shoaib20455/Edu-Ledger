import React, { useState } from "react";
import axios from "axios";
import { FaSpinner, FaFileDownload, FaUserPlus, FaArrowRight, FaInfoCircle } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import StudentSignUp from "./StudentSignup"; // Import the StudentSignUp component
import { motion, AnimatePresence } from "framer-motion"; // For animations

const StudentDashboard = () => {
  const [ipfsHash, setIpfsHash] = useState(null);
  const [fileName, setFileName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [privateKey, setPrivateKey] = useState("");
  const [studentId, setStudentId] = useState("");
  const [showSignUpForm, setShowSignUpForm] = useState(false); // State to toggle sign-up form
  const [requestStatus, setRequestStatus] = useState(null); // State for request status

  const location = useLocation();
  const walletAddress = location.state?.walletAddress;

  // Map the status to a human-readable value
  const statusMap = {
    0: "Pending",
    1: "Verified",
    2: "Rejected",
  };

  const fetchDocument = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!studentId) {
        setError("Please enter your Student ID (Roll Number).");
        setLoading(false);
        return;
      }

      const response = await axios.get(
        "http://localhost:3000/university/retrieve-document",
        {
          params: { studentId, privateKey },
        }
      );

      if (response.status === 200) {
        setIpfsHash(response.data.ipfsHash);
        setFileName(response.data.fileName);
      }
    } catch (error) {
      console.error("Error retrieving document:", error);
      setError("Failed to retrieve document. Please check your Student ID and private key and try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchRequestStatus = async () => {
    setLoading(true);
    setError(null);
    try {
        if (!studentId) {
            setError("Please enter your Student ID (Roll Number).");
            setLoading(false);
            return;
        }

        const response = await axios.get("http://localhost:3000/university/request-status", {
            params: { studentId },
        });

        if (response.status === 200) {
            // Map the status to a human-readable value
            const statusValue = parseInt(response.data.status, 10); // Convert string to number
            setRequestStatus(statusMap[statusValue] || "Unknown Status");
        }
    } catch (error) {
        console.error("Error fetching request status:", error);
        setError("Failed to fetch request status. Please try again.");
    } finally {
        setLoading(false);
    }
};

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* Sidebar */}
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-64 bg-white p-4 border-r border-gray-200 shadow-sm"
      >
        <h2 className="text-xl font-bold mb-6 text-blue-600">Student Dashboard</h2>
        <nav>
          <ul className="space-y-4">
            <motion.li
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSignUpForm(false)}
              className="flex items-center p-3 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
            >
              <FaFileDownload className="mr-2 text-blue-500" />
              <span className="font-medium">Get Document</span>
            </motion.li>
            <motion.li
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSignUpForm(true)}
              className="flex items-center p-3 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
            >
              <FaUserPlus className="mr-2 text-blue-500" />
              <span className="font-medium">Apply for Verification</span>
            </motion.li>
          </ul>
        </nav>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <AnimatePresence mode="wait">
          {showSignUpForm ? (
            <motion.div
              key="signup"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
            >
              <StudentSignUp walletAddress={walletAddress} setShowSignUpForm={setShowSignUpForm} />
            </motion.div>
          ) : (
            <motion.div
              key="document"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto"
            >
              <h2 className="text-2xl font-semibold mb-6 text-blue-600">My Document</h2>
              {/* Document retrieval UI */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
                      Enter Your Student ID (Roll Number)
                    </label>
                    <input
                      type="text"
                      id="studentId"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
                      placeholder="Your Student ID"
                    />
                  </div>
                  <div>
                    <label htmlFor="privateKey" className="block text-sm font-medium text-gray-700 mb-2">
                      Enter Your Private Key
                    </label>
                    <input
                      type="password"
                      id="privateKey"
                      value={privateKey}
                      onChange={(e) => setPrivateKey(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
                      placeholder="Your private key"
                    />
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={fetchDocument}
                  className="w-full mt-6 bg-blue-500 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-300 flex items-center justify-center"
                  type="button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin mr-3" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Get Document <FaArrowRight className="ml-3" />
                    </>
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={fetchRequestStatus}
                  className="w-full mt-4 bg-green-500 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-300 flex items-center justify-center"
                  type="button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin mr-3" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Check Request Status <FaInfoCircle className="ml-3" />
                    </>
                  )}
                </motion.button>
                {loading ? (
                  <div className="flex justify-center items-center h-40">
                    <FaSpinner className="animate-spin text-blue-500 text-4xl" />
                  </div>
                ) : error ? (
                  <div className="text-center py-6">
                    <p className="text-red-500">{error}</p>
                  </div>
                ) : ipfsHash ? (
                  <div className="mt-6 bg-gray-50 p-6 rounded-lg border border-gray-200">
                    <h3 className="text-xl font-semibold mb-6 text-blue-600">Document Details</h3>
                    <div className="space-y-4">
                      <div>
                        <span className="font-medium">IPFS Hash:</span>
                        <span className="text-blue-500 break-all ml-2">{ipfsHash}</span>
                      </div>
                      <div>
                        <span className="font-medium">File Name:</span>
                        <span className="text-blue-500 break-all ml-2">{fileName}</span>
                      </div>
                      <motion.a
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        href={`https://ipfs.io/ipfs/${ipfsHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-500 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition duration-300"
                      >
                        View Document on IPFS
                      </motion.a>
                    </div>
                  </div>
                ) : requestStatus ? (
                  <div className="mt-6 bg-gray-50 p-6 rounded-lg border border-gray-200">
                    <h3 className="text-xl font-semibold mb-6 text-blue-600">Request Status</h3>
                    <div className="space-y-4">
                      <div>
                        <span className="font-medium">Status:</span>
                        <span className="text-blue-500 break-all ml-2">{requestStatus}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-500">No document found. Enter your Student ID and private key, then click "Get Document" to retrieve your document.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentDashboard;