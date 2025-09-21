import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./components/UniversityPortal/Dashboard";
import AdminLogin from "./components/UniversityPortal/AdminLogin";
import AdminDashboard from "./components/UniversityPortal/AdminDashboard";
import StudentLogin from "./components/UniversityPortal/StudentLogin";
import StudentSignUp from "./components/UniversityPortal/StudentSignup";
import StudentDashboard from "./components/UniversityPortal/StudentDashboard";
import EduLedgerdashboard from "./components/EduLedger/Dashboard.jsx";
import { TermsAndConditions } from "./components/EduLedger/pages/TermsAndConditions";
import EmpRequestAccessForm from "./components/EduLedger/Emprequestaccessform.jsx";
import VerificationResult from "./components/EduLedger/Verificationresult";
import About from "./components/EduLedger/pages/about";
import ContactUs from "./components/EduLedger/pages/contactus";
import EduledgerAdminLogin from "./components/EduLedger/EduledgerAdminLogin";
import Employer_Dashboard from "./components/EduLedger/Employer_Dashboard.jsx";
import EduAdminDashboard from "./components/EduLedger/Edu-admindashboard.jsx";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* University Portal Routes */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/student-login" element={<StudentLogin />} />
          <Route path="/student-signup" element={<StudentSignUp />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />

          {/* Education Ministry Portal Routes */}
          <Route path="/eduledger" element={<EduLedgerdashboard />} />
          <Route path="/EduLedger/terms&cond" element={<TermsAndConditions />} />
          <Route path="/empRequestaccessform" element={<EmpRequestAccessForm />} />
          <Route path="/verificationresult" element={<VerificationResult />} />
          <Route path="/EduLedger/about" element={<About />} />
          <Route path="/EduLedger/contactus" element={<ContactUs />} />
          <Route path="/EduLedger/EduledgerAdminLogin" element={<EduledgerAdminLogin />} />
          <Route path="/EduLedger/Employer_Dashboard" element={<Employer_Dashboard />} />
          <Route path="/EduLedger/Edu-admindashboard" element={<EduAdminDashboard />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;