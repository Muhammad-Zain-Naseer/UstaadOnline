import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

const apiUrl = import.meta.env.VITE_API_URL

const Login = () => {
 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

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

  // Updated to clear relevant error when input changes
  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    
    // Clear email-specific and global errors when email changes
    setErrors(prev => ({
      ...prev,
      email: undefined,
      global: undefined
    }));
  };

  // Updated to clear relevant error when input changes
  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    
    // Clear password-specific and global errors when password changes
    setErrors(prev => ({
      ...prev,
      password: undefined,
      global: undefined
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    let validationErrors = {};

    const emailError = validateEmail(email);
    if (emailError) {
      validationErrors.email = emailError;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      validationErrors.password = passwordError;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const jsonResponse = {
      email: email,
      password: password
    };

    try {
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(jsonResponse)
      });
      const data = await response.json();

      if (response.ok && data.message === 'Login successful') {
        localStorage.setItem('role', data.role);
        Cookies.set('token', data.token);
        if (data.role === 'admin') {
          navigate('/admin');
        } else if (data.role === 'student') {
          navigate('/studentPannel');
        }
        else if (data.role === 'tutor') {
          navigate('/tutorPannel');
        }
      } else if (data.error === 'Please verify your email before logging in.') {
        setErrors({ global: 'Your email is not verified. Please verify first.' });
      } else {
        setErrors({ global: data.message || data.error || 'Something went wrong' });
      }
    } catch (error) {
      setErrors({ global: 'Network error occurred' });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-md p-8 rounded-lg border-2 border-blue-400 bg-blue-100">
        <div className="text-center mb-6">
          <h1 
            className="text-2xl font-bold text-gray-800 cursor-pointer"
            onClick={() => navigate('/')}
          >
            UstaadOnline
          </h1>
        </div>
        
        <form onSubmit={handleLogin} noValidate>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email:</label>
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              className={`w-full px-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white`}
              placeholder="Email Address"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Password:</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={handlePasswordChange}
                className={`w-full px-3 py-2 border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white `}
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
          
          <div className="mb-6">
            <Link to="/ForgotPassword" className="text-sm text-blue-600 hover:underline">Forgot password</Link>
          </div>
          
          <button
            type="submit"
            className="w-full bg-blue-700 text-white py-2 px-4 rounded-md hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Login
          </button>
          
          {errors.global && (
            <p className="mt-3 text-sm text-center text-red-600">{errors.global}</p>
          )}
        </form>
        
        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t Have an account? <Link to="/signup" className="text-blue-600 hover:underline">Signup now</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;