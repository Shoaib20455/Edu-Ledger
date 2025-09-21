import React from "react";

function VerificationResult() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      {/* Back Button */}
      <button
        onClick={() => window.history.back()}
        className="fixed top-8 left-4 bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-700 transition duration-300"
      >
        Back
      </button>

      {/* Main Content */}
      <div className="max-w-6xl w-full flex flex-col lg:flex-row gap-8">
        {/* Left Card with Image */}
        <div className="w-full lg:w-1/2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          <img
            src="https://via.placeholder.com/600x800" // Replace with your image URL
            alt="Degree Image"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Card with Details */}
        <div className="w-full lg:w-1/2 bg-white border border-gray-200 rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-blue-800 mb-6">Degree Verification Details</h2>
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-500">Name</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">John Doe</p>
            </div>

            {/* Roll No */}
            <div>
              <label className="block text-sm font-medium text-gray-500">Roll No</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">12345</p>
            </div>

            {/* CNIC */}
            <div>
              <label className="block text-sm font-medium text-gray-500">CNIC</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">12345-1234567-1</p>
            </div>

            {/* Degree Name */}
            <div>
              <label className="block text-sm font-medium text-gray-500">Degree Name</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">Bachelor of Science in Computer Science</p>
            </div>

            {/* University Name */}
            <div>
              <label className="block text-sm font-medium text-gray-500">University Name</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">University of Example</p>
            </div>

            {/* Date of Issue */}
            <div>
              <label className="block text-sm font-medium text-gray-500">Date of Issue</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">January 15, 2023</p>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-500">Date of Birth</label>
              <p className="mt-1 text-lg font-semibold text-gray-900">March 10, 1998</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerificationResult;