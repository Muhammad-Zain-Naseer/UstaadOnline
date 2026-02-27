import React, { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
// root
import LandingPage from "./components/public/LandingPage";
import PublicBrowseTutors from "./components/public/PublicBrowseTutors";
// login - signup 
import Signup from "./components/routes/loginSignup/Signup";
import Login from "./components/routes/loginSignup/Login";
import ForgotPassword from "./components/routes/loginSignup/ForgotPassword";
import RegistrationSuccess from "./components/routes/loginSignup/RegistrationSuccess";
import ResetPassword from "./components/routes/loginSignup/ResetPassword";
// student Pannel
import StudentPannel from "./components/routes/studentPannel/studentPannel";
import PaymentPage from "./components/routes/payments/payment";
import BookSession from "./components/routes/studentPannel/FindTutors/BookSessions/BookSession"; 
import TutorProfile from "./components/routes/studentPannel/FindTutors/ViewTutorProfile/TutorProfile";
import MySessions from "./components/routes/studentPannel/MySessions/MySessions";
// admin pannel
import AdminPannel from "./components/routes/adminPannel/admin";
// tutor pannel
import TutorPannel from "./components/routes/tutorPannel/tutorpannel";




const ProtectedRoute = ({ element }) => {
  const navigate = useNavigate();
  const isLoggedIn = Cookies.get("token")

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);

  return isLoggedIn ? element : null;
};

const App = () => {
  return (
    <Router>

      <Routes>


        {/* unprotected Routed */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="ForgotPassword" element={<ForgotPassword />} />
        <Route path="/registration-success" element={<RegistrationSuccess />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/public/browse-tutors" element={<PublicBrowseTutors />} />



        {/* protected Routes */}
        <Route path="/studentPannel" element={<ProtectedRoute element={<StudentPannel />} />} />
        <Route path="/payment" element={<ProtectedRoute element={<PaymentPage />} />} />
        <Route path="/admin" element={<ProtectedRoute element={<AdminPannel />} />} />
        <Route path="/tutorPannel" element={<ProtectedRoute element={<TutorPannel />} />} />
        <Route path="/tutor/:tutorId" element={<ProtectedRoute element={<TutorProfile />} />} />
        <Route path="/my-sessions" element={<ProtectedRoute element={<MySessions />} />} />
        <Route path="/book-session/:tutorId" element={<ProtectedRoute element={<BookSession />} />} />



      </Routes>
    </Router>
  );
};


export default App;