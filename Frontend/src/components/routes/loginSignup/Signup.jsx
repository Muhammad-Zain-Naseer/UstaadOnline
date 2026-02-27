import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
const apiUrl = import.meta.env.VITE_API_URL;
const adminRoleAllowed = import.meta.env.VITE_ADMIN_ROLE === 'true';


const SignupPage = () => {

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountType, setAccountType] = useState('student');
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); 
  const [allowAdminRole] = useState(adminRoleAllowed); 
  const navigate = useNavigate();



  const validateFullName = (name) => {
    if (!name) {
      return "Full name is required";
    }
    return null;
  };

  const validateEmail = (email) => {
    if (!email) {
      return "Email is required";
    }
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase()) ? null : "Invalid email address";
  };

  const validatePassword = (password) => {
    if (!password) {
      return "Password is required";
    }
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    if (!/[0-9]/.test(password)) {
      return "Password must include a number";
    }
    if (!/[!@#$%^&*]/.test(password)) {
      return "Password must include a special character";
    }
    return null;
  };

  const validateConfirmPassword = (confirmPassword, password) => {
    if (!confirmPassword) {
      return "Please confirm your password";
    }
    if (confirmPassword !== password) {
      return "Passwords do not match";
    }
    return null;
  };


  const handleSignup = async (e) => {
    e.preventDefault();
    setIsSubmitting(true); 
    let validationErrors = {};

    const fullNameError = validateFullName(fullName);
    if (fullNameError) {
      validationErrors.fullName = fullNameError;
    }

    const emailError = validateEmail(email);
    if (emailError) {
      validationErrors.email = emailError;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      validationErrors.password = passwordError;
    }

    const confirmPasswordError = validateConfirmPassword(confirmPassword, password);
    if (confirmPasswordError) {
      validationErrors.confirmPassword = confirmPasswordError;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false); 
      return;
    }

    const role = accountType;

    const jsonResponse = {
      name: fullName,
      email: email,
      password: password,
      role: role
    };

    try {
      const response = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(jsonResponse)
      });

      const data = await response.json();

      if (response.ok) {
        navigate('/registration-success');
      } else if (data.error === 'Email already exists') {
        setErrors({ email: 'Email already exists', global: 'An account with this email already exists' });
      } else {
        setErrors({ global: data.message || data.error || 'Something went wrong' });
      }
    } catch (error) {
      setErrors({ global: 'Network error occurred' });
    } finally {
      setIsSubmitting(false); 
    }
  };


  const getContainerClasses = () => {
    let baseClasses = "w-full max-w-lg p-8 rounded-lg border-2 border-blue-400 bg-blue-100";
    
    return baseClasses;
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white py-5">
      <div className={getContainerClasses()}>
        <div className="text-center mb-3">
          <h1 
            className="text-2xl font-bold text-gray-800 cursor-pointer"  
            onClick={() => navigate('/')}
          >
            UstaadOnline
          </h1>
        </div>
        
        <form onSubmit={handleSignup} noValidate>
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name:</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`w-full px-3 py-2 border ${errors.fullName ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white`}
              placeholder="Full Name"
            />
            {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
          </div>
          
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white`}
              placeholder="Email Address"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>
          
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Password:</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-3 py-2 border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white`}
                placeholder="Password"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-gray-500">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showPassword ? 
                    "M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" : 
                    "M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"} />
                  {!showPassword && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />}
                </svg>
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>
          
          <div className="mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password:</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full px-3 py-2 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white`}
                placeholder="Confirm Password"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-gray-500">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showConfirmPassword ? 
                    "M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" : 
                    "M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"} />
                  {!showConfirmPassword && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />}
                </svg>
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Role:</label>
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="student">Student</option>
              <option value="tutor">Teacher</option>
              {allowAdminRole && <option value="admin">Admin</option>}
            </select>
          </div>
          
          <button
            type="submit"
            className={`w-full py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 mt-4 ${
              isSubmitting ? 'bg-gray-500 cursor-not-allowed' : 'bg-blue-700 hover:bg-blue-800 text-white'
            }`}
            disabled={isSubmitting} 
          >
            {isSubmitting ? 'Signing up...' : 'Sign Up'}
          </button>
          
          {errors.global && (
            <p className="mt-3 text-sm text-center text-red-600">{errors.global}</p>
          )}
        </form>
        
        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;