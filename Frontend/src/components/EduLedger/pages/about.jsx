import React from "react";

const About = () => {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="pt-12 mx-auto max-w-screen-xl pb-6 px-4 items-center lg:flex md:px-8">
        <div className="space-y-4 flex-1 sm:text-center lg:text-left">
          <h1 className="text-gray-900 font-bold text-4xl xl:text-5xl">
            About{" "}
            <span className="text-indigo-600">EduLedger</span>
          </h1>
          <p className="text-gray-500 max-w-xl leading-relaxed sm:mx-auto lg:ml-0">
            EduLedger is a blockchain-powered platform designed to revolutionize
            the process of verifying educational documents. By leveraging Ethereum’s
            decentralized technology, EduLedger offers a secure, transparent, and
            efficient solution to authenticate academic credentials, making the entire
            verification process reliable and accessible.
          </p>
        </div>
        <div className="flex-1 text-center mt-7 lg:mt-0 lg:ml-3">
          <img
            src="https://img.icons8.com/?size=512&id=24455&format=png&color=000000"
            className="w-64 h-64 mx-auto sm:w-72 sm:h-72 lg:w-80 lg:h-80 transform hover:scale-105 transition-transform duration-300 cursor-pointer"
            alt="EduLedger Illustration"
          />
        </div>
      </section>

      {/* Key Features Section */}
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Key Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Feature Card: Blockchain Security */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <h3 className="text-xl font-medium text-gray-900">
              Blockchain Security
            </h3>
            <p className="mt-4 text-gray-500">
              EduLedger stores degrees and academic documents securely on the blockchain, ensuring their immutability and preventing fraud.
            </p>
          </div>

          {/* Feature Card: Efficient Verification */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <h3 className="text-xl font-medium text-gray-900">
              Efficient Verification
            </h3>
            <p className="mt-4 text-gray-500">
              Students, universities, and employers can interact seamlessly, eliminating the need for manual document verification processes.
            </p>
          </div>

          {/* Feature Card: Transparency */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <h3 className="text-xl font-medium text-gray-900">
              Transparency
            </h3>
            <p className="mt-4 text-gray-500">
              All transactions are publicly verifiable on the blockchain, making EduLedger a transparent and trustworthy system for educational institutions and employers alike.
            </p>
          </div>

          {/* Feature Card: Access for Employers */}
          <div className="bg-gray-50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <h3 className="text-xl font-medium text-gray-900">
              Access for Employers
            </h3>
            <p className="mt-4 text-gray-500">
              Employers can directly verify the authenticity of a candidate’s degree or qualifications, ensuring confidence in hiring decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Mission Statement Section */}
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 mt-12 text-center">
        <p className="text-lg text-gray-500">
          EduLedger aims to simplify educational document verification, creating a trusted system for students, universities, and employers in the digital age.
        </p>
      </div>
    </div>
  );
};

export default About;