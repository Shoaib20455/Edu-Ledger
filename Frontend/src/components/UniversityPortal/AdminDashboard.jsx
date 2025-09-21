import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import {
  FaUserCheck,
  FaUserTimes,
  FaSpinner,
  FaList,
  FaCheckCircle,
  FaFileDownload,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AdminDashboard = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false); // State for rejecting requests
  const [issuing, setIssuing] = useState(false);
  const [view, setView] = useState("pending");

  const location = useLocation();
  const universityAddress = location.state?.account;

  // Fetch data when component mounts
  useEffect(() => {
    if (universityAddress) {
      fetchPendingRequests();
    }
  }, [universityAddress]);

  const fetchPendingRequests = async () => {
    if (!universityAddress) {
      toast.error("Wallet address not found. Please reconnect.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:3000/university/pending-requests",
        {
          params: { account: universityAddress, universityAddress: universityAddress },
        }
      );
      setPendingRequests(response.data);
    } catch (error) {
      console.error("Error fetching pending requests:", error);
      toast.error("Failed to fetch pending requests. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedRequests = async () => {
    if (!universityAddress) {
      toast.error("Wallet address not found. Please reconnect.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:3000/university/approved-validation-requests",
        {
          params: { universityAddress: universityAddress },
        }
      );
      const requestsWithStatus = response.data.map((request) => ({
        ...request,
        documentIssued: request.documentIssued || false,
      }));
      setApprovedRequests(requestsWithStatus);
    } catch (error) {
      console.error("Error fetching approved requests:", error);
      toast.error("Failed to fetch approved requests. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId, studentDetails) => {
    if (!universityAddress) {
      toast.error("Wallet address not found. Please reconnect.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    setApproving(true);
    try {
      // Request the admin to sign a message
      const message = `Approve request for student: ${studentDetails.firstName} ${studentDetails.lastName}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, universityAddress],
      });

      const response = await axios.post(
        "http://localhost:3000/university/verify-request",
        {
          requestId: requestId,
          universityAddress: universityAddress,
          studentDetails: studentDetails,
          signature: signature, // Include the signature in the request
        }
      );

      if (response.status === 200) {
        toast.success("Request approved successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });

        // Refresh the pending requests list
        await fetchPendingRequests();
      }
    } catch (error) {
      console.error("Error approving request:", error);
      toast.error("Failed to approve request. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setApproving(false);
    }
  };

  const handleReject = async (requestId) => {
    if (!universityAddress) {
      toast.error("Wallet address not found. Please reconnect.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    setRejecting(true);
    try {
      // Request the admin to sign a message
      const message = `Reject request with ID: ${requestId}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, universityAddress],
      });

      const response = await axios.post(
        "http://localhost:3000/university/reject-request",
        {
          requestId: requestId,
          universityAddress: universityAddress,
          signature: signature, // Include the signature in the request
        }
      );

      if (response.status === 200) {
        toast.success("Request rejected successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });

        // Refresh the pending requests list
        await fetchPendingRequests();
      }
    } catch (error) {
      console.error("Error rejecting request:", error);
      toast.error("Failed to reject request. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setRejecting(false);
    }
  };

  const handleIssueDocument = async (requestId) => {
    if (!universityAddress) {
      toast.error("Wallet address not found. Please reconnect.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    setIssuing(true);
    try {
      // Request the admin to sign a message
      const message = `Issue document for request with ID: ${requestId}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, universityAddress],
      });

      const response = await axios.post(
        "http://localhost:3000/university/issue-document",
        {
          requestId: requestId,
          universityAccount: universityAddress,
          signature: signature, // Include the signature in the request
        }
      );

      if (response.status === 200) {
        toast.success("Document issued successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });

        // Refresh the approved requests list
        await fetchApprovedRequests();
      }
    } catch (error) {
      console.error("Error issuing document:", error);
      toast.error("Failed to issue document. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <ToastContainer />
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-64 bg-white p-4 border-r border-gray-200 shadow-sm"
      >
        <h2 className="text-xl font-bold mb-6 text-blue-600">Admin Panel</h2>
        <nav>
          <ul>
            <motion.li
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setView("pending");
                fetchPendingRequests();
              }}
              className="flex items-center p-3 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
            >
              <FaList className="mr-2 text-blue-500" />
              <span>View Pending Requests</span>
            </motion.li>
            <motion.li
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setView("validated");
                fetchApprovedRequests();
              }}
              className="flex items-center p-3 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
            >
              <FaCheckCircle className="mr-2 text-blue-500" />
              <span>Validated Students</span>
            </motion.li>
          </ul>
        </nav>
      </motion.div>

      <div className="flex-1 p-6">
        {view === "pending" ? (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-blue-600">
              Pending Student Verification Requests
            </h2>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <FaSpinner className="animate-spin text-blue-500 text-4xl" />
              </div>
            ) : pendingRequests.length > 0 ? (
              <div className="overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-4 text-left text-gray-700">First Name</th>
                      <th className="p-4 text-left text-gray-700">Last Name</th>
                      <th className="p-4 text-left text-gray-700">Roll No</th>
                      <th className="p-4 text-left text-gray-700">Degree</th>
                      <th className="p-4 text-left text-gray-700">Gender</th>
                      <th className="p-4 text-left text-gray-700">DOB</th>
                      <th className="p-4 text-left text-gray-700">Email</th>
                      <th className="p-4 text-center text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.map((request, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50 transition duration-300"
                      >
                        <td className="p-4">{request.studentDetails.firstName}</td>
                        <td className="p-4">{request.studentDetails.lastName}</td>
                        <td className="p-4">{request.studentDetails.rollNo}</td>
                        <td className="p-4">{request.studentDetails.degree}</td>
                        <td className="p-4">{request.studentDetails.gender}</td>
                        <td className="p-4">{request.studentDetails.dob}</td>
                        <td className="p-4">{request.studentDetails.email}</td>
                        <td className="p-4 text-center">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              handleApprove(request.requestId, request.studentDetails)
                            }
                            className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600 transition duration-300"
                            disabled={approving}
                          >
                            {approving ? (
                              <FaSpinner className="animate-spin inline-block mr-1" />
                            ) : (
                              <FaUserCheck className="inline-block mr-1" />
                            )}
                            Approve
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleReject(request.requestId)}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition duration-300"
                            disabled={rejecting}
                          >
                            {rejecting ? (
                              <FaSpinner className="animate-spin inline-block mr-1" />
                            ) : (
                              <FaUserTimes className="inline-block mr-1" />
                            )}
                            Reject
                          </motion.button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">No pending requests found.</p>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-blue-600">
              Validated Students
            </h2>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <FaSpinner className="animate-spin text-blue-500 text-4xl" />
              </div>
            ) : approvedRequests.length > 0 ? (
              <div className="overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-4 text-left text-gray-700">First Name</th>
                      <th className="p-4 text-left text-gray-700">Last Name</th>
                      <th className="p-4 text-left text-gray-700">Roll No</th>
                      <th className="p-4 text-left text-gray-700">Degree</th>
                      <th className="p-4 text-left text-gray-700">Gender</th>
                      <th className="p-4 text-left text-gray-700">DOB</th>
                      <th className="p-4 text-left text-gray-700">Email</th>
                      <th className="p-4 text-left text-gray-700">Status</th>
                      <th className="p-4 text-left text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedRequests.map((request, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50 transition duration-300"
                      >
                        <td className="p-4">{request.studentDetails.firstName}</td>
                        <td className="p-4">{request.studentDetails.lastName}</td>
                        <td className="p-4">{request.studentDetails.rollNo}</td>
                        <td className="p-4">{request.studentDetails.degree}</td>
                        <td className="p-4">{request.studentDetails.gender}</td>
                        <td className="p-4">{request.studentDetails.dob}</td>
                        <td className="p-4">{request.studentDetails.email}</td>
                        <td className="p-4">
                          {request.documentIssued ? (
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                              Document Issued
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm">
                              Document Pending
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          {!request.documentIssued && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleIssueDocument(request.requestId)}
                              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition duration-300"
                              disabled={issuing}
                            >
                              {issuing ? (
                                <FaSpinner className="animate-spin inline-block mr-1" />
                              ) : (
                                <FaFileDownload className="inline-block mr-1" />
                              )}
                              Issue Document
                            </motion.button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">No validated students found.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;