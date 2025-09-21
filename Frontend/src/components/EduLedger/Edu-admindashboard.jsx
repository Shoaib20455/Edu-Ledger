import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaSpinner,
  FaList,
  FaCheckCircle,
  FaUser,
  FaBuilding,
  FaCheck,
  FaTimes,
  FaPlus,
  FaEdit,
  FaTrash,
} from "react-icons/fa";

const EduAdminDashboard = () => {
  const location = useLocation();
  const ministryAddress = location.state?.ministryAddress;

  const [activeCategory, setActiveCategory] = useState("university");
  const [activeSubCategory, setActiveSubCategory] = useState("pending-requests");
  const [pendingRequests, setPendingRequests] = useState([]); // For university requests
  const [pendingEmployerRequests, setPendingEmployerRequests] = useState([]); // For employer requests
  const [approvedEmployers, setApprovedEmployers] = useState([]); // For approved employers
  const [validatedStudentRequests, setValidatedStudentRequests] = useState([]); // For validated student requests
  const [approvedUniversities, setApprovedUniversities] = useState([]); // For approved universities
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false); // State for approving university request
  const [approvingEmployer, setApprovingEmployer] = useState(false); // State for approving employer request
  const [rejectingEmployer, setRejectingEmployer] = useState(false); // State for rejecting employer request
  const [newUniversityName, setNewUniversityName] = useState("");
  const [newUniversityAddress, setNewUniversityAddress] = useState("");
  const [editingUniversity, setEditingUniversity] = useState(null);
  const [updatedUniversityName, setUpdatedUniversityName] = useState("");
  const [updatedUniversityAddress, setUpdatedUniversityAddress] = useState("");

  // Fetch pending validation requests for universities
  const fetchPendingValidationRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:3000/ministry/pending-validation-requests"
      );
      setPendingRequests(response.data);
    } catch (error) {
      console.error("Error fetching pending validation requests:", error);
      toast.error("Failed to fetch pending validation requests. Please try again.", {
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

  // Fetch pending employer requests
  const fetchPendingEmployerRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:3000/ministry/pending-requests"
      );
      setPendingEmployerRequests(response.data.pendingRequests);
    } catch (error) {
      console.error("Error fetching pending employer requests:", error);
      toast.error("Failed to fetch pending employer requests. Please try again.", {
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

  // Fetch approved employers
  const fetchApprovedEmployers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/ministry/approved-employers");
      setApprovedEmployers(response.data.approvedEmployers);
    } catch (error) {
      console.error("Error fetching approved employers:", error);
      toast.error("Failed to fetch approved employers. Please try again.", {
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

  // Fetch approved universities
  const fetchApprovedUniversities = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/ministry/approved-universities");
      setApprovedUniversities(response.data.approvedUniversities);
    } catch (error) {
      console.error("Error fetching approved universities:", error);
      toast.error("Failed to fetch approved universities. Please try again.", {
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

  // Handle category and sub-category clicks
  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    setActiveSubCategory(""); // Reset sub-category when switching main categories
  };

  const handleSubCategoryClick = (subCategory) => {
    setActiveSubCategory(subCategory);
    if (subCategory === "pending-requests") {
      fetchPendingValidationRequests(); // Fetch university requests
    } else if (subCategory === "pending-access") {
      fetchPendingEmployerRequests(); // Fetch employer requests
    } else if (subCategory === "approved-employers") {
      fetchApprovedEmployers(); // Fetch approved employers
    } else if (subCategory === "approve-university") {
      fetchApprovedUniversities(); // Fetch approved universities
    }
  };

  // Handle approve request for universities
  const handleApprove = async (requestId, universityAddress) => {
    setApproving(true);
    try {
      // Request the admin to sign a message
      const message = `Approve request for university: ${universityAddress}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, ministryAddress],
      });

      const response = await axios.post(
        "http://localhost:3000/ministry/validate-document",
        {
          account: ministryAddress,
          requestId: requestId,
          universityAddress: universityAddress,
          signature: signature, // Include the signature in the request
        }
      );

      if (response.status === 200) {
        toast.success("Document validated and university notified successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setPendingRequests((prevRequests) =>
          prevRequests.filter((request) => request.requestId !== requestId)
        );
      }
    } catch (error) {
      console.error("Error approving request:", error);
      toast.error("Failed to validate document. Please try again.", {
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

  

  // Handle approve request for employers
  const handleApproveEmployer = async (requestId) => {
    setApprovingEmployer(true);
    try {
      // Request the admin to sign a message
      const message = `Approve employer request with ID: ${requestId}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, ministryAddress],
      });

      const response = await axios.post(
        "http://localhost:3000/ministry/validate-access",
        {
          requestId: requestId,
          decision: "approve",
          signature: signature, // Include the signature in the request
        }
      );

      if (response.status === 200) {
        toast.success("Employer request approved successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setPendingEmployerRequests((prevRequests) =>
          prevRequests.filter((request) => request.id !== requestId)
        );
      }
    } catch (error) {
      console.error("Error approving employer request:", error);
      toast.error("Failed to approve employer request. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setApprovingEmployer(false);
    }
  };

  // Handle reject request for employers
  const handleRejectEmployer = async (requestId) => {
    setRejectingEmployer(true);
    try {
      // Request the admin to sign a message
      const message = `Reject employer request with ID: ${requestId}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, ministryAddress],
      });

      const response = await axios.post(
        "http://localhost:3000/ministry/validate-access",
        {
          requestId: requestId,
          decision: "reject",
          signature: signature, // Include the signature in the request
        }
      );

      if (response.status === 200) {
        toast.success("Employer request rejected successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setPendingEmployerRequests((prevRequests) =>
          prevRequests.filter((request) => request.id !== requestId)
        );
      }
    } catch (error) {
      console.error("Error rejecting employer request:", error);
      toast.error("Failed to reject employer request. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } finally {
      setRejectingEmployer(false);
    }
  };

  // Handle add a new university
  const handleAddUniversity = async () => {
    if (!newUniversityName || !newUniversityAddress) {
      toast.error("University name and address are required.", {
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
      // Request the admin to sign a message
      const message = `Add new university: ${newUniversityName}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, ministryAddress],
      });

      const response = await axios.post("http://localhost:3000/ministry/add-university", {
        universityName: newUniversityName,
        universityAddress: newUniversityAddress,
        signature: signature, // Include the signature in the request
      });

      if (response.status === 200) {
        toast.success("University added successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setNewUniversityName("");
        setNewUniversityAddress("");
        fetchApprovedUniversities();
      }
    } catch (error) {
      console.error("Error adding university:", error);
      toast.error("Failed to add university. Please try again.", {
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

  // Handle update a university
  const handleUpdateUniversity = async () => {
    // Ensure at least one field is being updated
    if (!updatedUniversityName && !updatedUniversityAddress) {
      toast.error("At least one field (name or address) must be updated.", {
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
      // Request the admin to sign a message
      const message = `Update university: ${editingUniversity.name}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, ministryAddress],
      });

      const response = await axios.post("http://localhost:3000/ministry/update-university", {
        oldAddress: editingUniversity.address,
        newAddress: updatedUniversityAddress || editingUniversity.address, // Use existing address if not updated
        newName: updatedUniversityName || editingUniversity.name, // Use existing name if not updated
        signature: signature, // Include the signature in the request
      });

      if (response.status === 200) {
        toast.success("University updated successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setEditingUniversity(null);
        setUpdatedUniversityName("");
        setUpdatedUniversityAddress("");
        fetchApprovedUniversities();
      }
    } catch (error) {
      console.error("Error updating university:", error);
      toast.error("Failed to update university. Please try again.", {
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

  // Handle delete a university
  const handleDeleteUniversity = async (universityAddress) => {
    setLoading(true);
    try {
      // Request the admin to sign a message
      const message = `Delete university: ${universityAddress}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, ministryAddress],
      });

      const response = await axios.delete("http://localhost:3000/ministry/delete-university", {
        data: { universityAddress, signature }, // Include the signature in the request
      });

      if (response.status === 200) {
        toast.success("University deleted successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        fetchApprovedUniversities(); // Refresh the list of universities
      }
    } catch (error) {
      console.error("Error deleting university:", error);
      toast.error("Failed to delete university. Please try again.", {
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

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* Toast Container */}
      <ToastContainer />

      {/* Sidebar */}
      <div className="w-64 bg-white p-4 border-r border-gray-200 shadow-sm">
        <h2 className="text-xl font-bold mb-6 text-blue-600">Admin Dashboard</h2>
        <nav>
          <ul>
            {/* University Category */}
            <li className="mb-4">
              <div
                onClick={() => handleCategoryClick("university")}
                className="flex items-center p-3 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
              >
                <FaBuilding className="mr-2 text-blue-500" />
                <span>University</span>
              </div>
              {activeCategory === "university" && (
                <ul className="pl-6 mt-2">
                  <li
                    onClick={() => handleSubCategoryClick("pending-requests")}
                    className="flex items-center p-2 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
                  >
                    <FaList className="mr-2 text-blue-500" />
                    <span>Pending Requests</span>
                  </li>
                  <li
                    onClick={() => handleSubCategoryClick("approve-university")}
                    className="flex items-center p-2 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
                  >
                    <FaCheckCircle className="mr-2 text-blue-500" />
                    <span>Approve a University</span>
                  </li>
                </ul>
              )}
            </li>

            {/* Employer Category */}
            <li className="mb-4">
              <div
                onClick={() => handleCategoryClick("employer")}
                className="flex items-center p-3 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
              >
                <FaUser className="mr-2 text-blue-500" />
                <span>Employer</span>
              </div>
              {activeCategory === "employer" && (
                <ul className="pl-6 mt-2">
                  <li
                    onClick={() => handleSubCategoryClick("pending-access")}
                    className="flex items-center p-2 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
                  >
                    <FaList className="mr-2 text-blue-500" />
                    <span>Pending Requests Access</span>
                  </li>
                  <li
                    onClick={() => handleSubCategoryClick("approved-employers")}
                    className="flex items-center p-2 text-gray-700 hover:bg-blue-50 rounded-lg cursor-pointer transition duration-300"
                  >
                    <FaCheckCircle className="mr-2 text-blue-500" />
                    <span>Approved Employers</span>
                  </li>
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        {activeCategory === "university" && activeSubCategory === "pending-requests" && (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-blue-600">
              Pending Validation Requests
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
                      <th className="p-4 text-left text-gray-700">Request ID</th>
                      <th className="p-4 text-left text-gray-700">University Address</th>
                      <th className="p-4 text-left text-gray-700">Student Name</th>
                      <th className="p-4 text-left text-gray-700">Roll No</th>
                      <th className="p-4 text-left text-gray-700">Degree</th>
                      <th className="p-4 text-left text-gray-700">Status</th>
                      <th className="p-4 text-left text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.map((request, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50 transition duration-300"
                      >
                        <td className="p-4">{request.requestId}</td>
                        <td className="p-4">{request.universityAddress}</td>
                        <td className="p-4">{request.studentDetails.firstName} {request.studentDetails.lastName}</td>
                        <td className="p-4">{request.studentDetails.rollNo}</td>
                        <td className="p-4">{request.studentDetails.degree}</td>
                        <td className="p-4">
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm">
                            Pending
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => handleApprove(request.requestId, request.universityAddress)}
                            className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600 transition duration-300"
                            disabled={approving}
                          >
                            {approving ? (
                              <FaSpinner className="animate-spin inline-block mr-1" />
                            ) : (
                              <FaCheck className="inline-block mr-1" />
                            )}
                            Approve
                          </button>
                         
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">No pending validation requests found.</p>
              </div>
            )}
          </>
        )}

        {/* Approve a University */}
        {activeCategory === "university" && activeSubCategory === "approve-university" && (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-blue-600">Approve a University</h2>
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">Add a New University</h3>
              <div className="flex gap-4 mb-4">
                <input
                  type="text"
                  placeholder="University Name"
                  value={newUniversityName}
                  onChange={(e) => setNewUniversityName(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="University Address"
                  value={newUniversityAddress}
                  onChange={(e) => setNewUniversityAddress(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg"
                />
                <button
                  onClick={handleAddUniversity}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition duration-300"
                  disabled={loading}
                >
                  {loading ? <FaSpinner className="animate-spin" /> : "Add University"}
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4">Approved Universities</h3>
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <FaSpinner className="animate-spin text-blue-500 text-4xl" />
                </div>
              ) : approvedUniversities.length > 0 ? (
                <div className="overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="p-4 text-left text-gray-700">Name</th>
                        <th className="p-4 text-left text-gray-700">Address</th>
                        <th className="p-4 text-left text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvedUniversities.map((university, index) => (
                        <tr
                          key={index}
                          className="border-b border-gray-200 hover:bg-gray-50 transition duration-300"
                        >
                          <td className="p-4">{university.name}</td>
                          <td className="p-4">{university.address}</td>
                          <td className="p-4">
                            <button
                              onClick={() => {
                                setEditingUniversity(university);
                                setUpdatedUniversityName(university.name);
                                setUpdatedUniversityAddress(university.address);
                              }}
                              className="bg-yellow-500 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-600 transition duration-300"
                            >
                              <FaEdit className="inline-block mr-1" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteUniversity(university.address)}
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition duration-300"
                            >
                              <FaTrash className="inline-block mr-1" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-500">No approved universities found.</p>
                </div>
              )}
            </div>

            {editingUniversity && (
              <div className="mt-6">
                <h3 className="text-xl font-semibold mb-4">Edit University</h3>
                <div className="flex gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="University Name"
                    value={updatedUniversityName}
                    onChange={(e) => setUpdatedUniversityName(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="University Address"
                    value={updatedUniversityAddress}
                    onChange={(e) => setUpdatedUniversityAddress(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg"
                  />
                  <button
                    onClick={handleUpdateUniversity}
                    className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition duration-300"
                    disabled={loading}
                  >
                    {loading ? <FaSpinner className="animate-spin" /> : "Update University"}
                  </button>
                  <button
                    onClick={() => setEditingUniversity(null)}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition duration-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Employer Pending Requests Access */}
        {activeCategory === "employer" && activeSubCategory === "pending-access" && (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-blue-600">
              Pending Employer Requests
            </h2>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <FaSpinner className="animate-spin text-blue-500 text-4xl" />
              </div>
            ) : pendingEmployerRequests.length > 0 ? (
              <div className="overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-4 text-left text-gray-700">Name</th>
                      <th className="p-4 text-left text-gray-700">Company</th>
                      <th className="p-4 text-left text-gray-700">Email</th>
                      <th className="p-4 text-left text-gray-700">CNIC</th>
                      <th className="p-4 text-left text-gray-700">Designation</th>
                      <th className="p-4 text-left text-gray-700">Purpose</th>
                      <th className="p-4 text-left text-gray-700">Employer Address</th>
                      <th className="p-4 text-left text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingEmployerRequests.map((request, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50 transition duration-300"
                      >
                        <td className="p-4">{request.name}</td>
                        <td className="p-4">{request.company}</td>
                        <td className="p-4">{request.email}</td>
                        <td className="p-4">{request.cnic}</td>
                        <td className="p-4">{request.designation}</td>
                        <td className="p-4">{request.purpose}</td>
                        <td className="p-4">{request.employerAddress}</td>
                        <td className="p-4">
                          <button
                            onClick={() => handleApproveEmployer(request.id)}
                            className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600 transition duration-300"
                            disabled={approvingEmployer}
                          >
                            {approvingEmployer ? (
                              <FaSpinner className="animate-spin inline-block mr-1" />
                            ) : (
                              <FaCheck className="inline-block mr-1" />
                            )}
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectEmployer(request.id)}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition duration-300"
                            disabled={rejectingEmployer}
                          >
                            {rejectingEmployer ? (
                              <FaSpinner className="animate-spin inline-block mr-1" />
                            ) : (
                              <FaTimes className="inline-block mr-1" />
                            )}
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">No pending employer requests found.</p>
              </div>
            )}
          </>
        )}

        {/* Approved Employers */}
        {activeCategory === "employer" && activeSubCategory === "approved-employers" && (
          <>
            <h2 className="text-2xl font-semibold mb-6 text-blue-600">Approved Employers</h2>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <FaSpinner className="animate-spin text-blue-500 text-4xl" />
              </div>
            ) : approvedEmployers.length > 0 ? (
              <div className="overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-4 text-left text-gray-700">Name</th>
                      <th className="p-4 text-left text-gray-700">Company</th>
                      <th className="p-4 text-left text-gray-700">Email</th>
                      <th className="p-4 text-left text-gray-700">CNIC</th>
                      <th className="p-4 text-left text-gray-700">Designation</th>
                      <th className="p-4 text-left text-gray-700">Purpose</th>
                      <th className="p-4 text-left text-gray-700">Employer Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedEmployers.map((employer, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 hover:bg-gray-50 transition duration-300"
                      >
                        <td className="p-4">{employer.name}</td>
                        <td className="p-4">{employer.company}</td>
                        <td className="p-4">{employer.email}</td>
                        <td className="p-4">{employer.cnic}</td>
                        <td className="p-4">{employer.designation}</td>
                        <td className="p-4">{employer.purpose}</td>
                        <td className="p-4">{employer.employerAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">No approved employers found.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EduAdminDashboard;