import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";

function EmpRequestAccessForm() {
  const [formData, setFormData] = useState({
    Name: "",
    Designation: "",
    cnic: "",
    Email: "",
    CompanyName: "",
    Purpose: "",
  });

  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async () => {
    const { Name, Designation, cnic, Email, CompanyName, Purpose } = formData;
    if (!Name || !Designation || !cnic || !Email || !CompanyName || !Purpose) {
      toast.error("Please fill in all the fields.");
      return;
    }

    try {
      // Request the user to sign a message
      const message = "Please confirm your request for access to academic records.";
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const walletAddress = accounts[0]; // Get the first connected wallet address

      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, walletAddress],
      });

      // Prepare the data to be sent to the backend
      const requestData = {
        name: Name,
        company: CompanyName,
        email: Email,
        cnic: cnic,
        designation: Designation,
        purpose: Purpose,
        walletAddress: walletAddress, // Include the wallet address
        signature: signature, // Include the signature
      };

      // Make a POST request to the backend endpoint
      const response = await fetch("http://localhost:3000/ministry/request-access", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit request");
      }

      const result = await response.json();

      // Save form data to local storage (optional)
      const userData = { ...formData, walletAddress, signature };
      const existingData = JSON.parse(localStorage.getItem("userRequests")) || [];
      localStorage.setItem(
        "userRequests",
        JSON.stringify([...existingData, userData])
      );

      // Show success message
      toast.success("Request submitted successfully!");
      console.log("Request ID:", result.requestId);
    } catch (error) {
      console.error("Error submitting request:", error);
      toast.error("Failed to submit request. Please try again.");
    }
  };

  return (
    <section className="bg-white min-h-screen flex items-center justify-center">
      <div className="container px-6 py-24 mx-auto lg:py-32">
        <div className="lg:flex">
          <div className="lg:w-1/2 flex flex-col items-center">
            <h1 className="text-2xl font-medium text-gray-900 capitalize lg:text-3xl">
              Request Access Form
            </h1>
            <p className="mt-4 text-gray-500 md:text-lg text-center">
              Fill out the form to request access to your academic records.
            </p>
            <p className="mt-4 text-gray-500 md:text-lg text-center">
              If you're seeing this form again, your previous request was rejected.
            </p>
            {/* SVG Illustration */}
            <div className="mt-8 w-full flex justify-center">
              <img
                src="https://img.icons8.com/external-flaticons-lineal-color-flat-icons/512/external-employer-gig-economy-flaticons-lineal-color-flat-icons-2.png"
                alt="Request Access Illustration"
                className="w-64 h-64" // Adjust size as needed
              />
            </div>
          </div>

          <div className="mt-8 lg:w-1/2 lg:mt-0">
            <form className="w-full lg:max-w-xl">
              {/* Name Field */}
              <div className="relative flex items-center">
                <span className="absolute">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 mx-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  name="Name"
                  value={formData.Name}
                  onChange={handleInputChange}
                  placeholder="Name"
                  className="block w-full py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg px-11 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none focus:ring-2"
                />
              </div>

              {/* Designation Field */}
              <div className="relative flex items-center mt-4">
                <span className="absolute">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 mx-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  name="Designation"
                  value={formData.Designation}
                  onChange={handleInputChange}
                  placeholder="Designation"
                  className="block w-full py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg px-11 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none focus:ring-2"
                />
              </div>

              {/* CNIC Field */}
              <div className="relative flex items-center mt-4">
                <span className="absolute">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 mx-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  name="cnic"
                  value={formData.cnic}
                  onChange={handleInputChange}
                  placeholder="CNIC"
                  className="block w-full py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg px-11 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none focus:ring-2"
                />
              </div>

              {/* Email Field */}
              <div className="relative flex items-center mt-4">
                <span className="absolute">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 mx-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  name="Email"
                  value={formData.Email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  className="block w-full py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg px-11 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none focus:ring-2"
                />
              </div>

              {/* Company Name Field */}
              <div className="relative flex items-center mt-4">
                <span className="absolute">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 mx-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  name="CompanyName"
                  value={formData.CompanyName}
                  onChange={handleInputChange}
                  placeholder="Company Name"
                  className="block w-full py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg px-11 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none focus:ring-2"
                />
              </div>

              {/* Purpose Field */}
              <div className="relative flex items-center mt-4">
                <span className="absolute">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 mx-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  name="Purpose"
                  value={formData.Purpose}
                  onChange={handleInputChange}
                  placeholder="Purpose"
                  className="block w-full py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg px-11 focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none focus:ring-2"
                />
              </div>

              {/* Submit Button */}
              <div className="mt-8">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full px-6 py-3 text-sm font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring focus:ring-indigo-300 focus:ring-opacity-50"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <ToastContainer />
    </section>
  );
}

export default EmpRequestAccessForm;