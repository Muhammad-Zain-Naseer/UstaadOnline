import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader } from 'lucide-react';
import Cookies from 'js-cookie';

const Profile = () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [originalData, setOriginalData] = useState({});
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
  
    const validateEmail = (email) => {
      if (!email) {
        return "Email is required";
      }
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(String(email).toLowerCase()) ? null : "Invalid email address";
    };
  
    const validatePassword = (password) => {
      if (!password) {
        return null;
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
  
    const getCookie = (name) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(';').shift();
    };
  
    const token = getCookie('token');
    
    useEffect(() => {
      if (!token) {
        navigate('/login', { replace: true });
      }
    }, [token, navigate]);
  
    useEffect(() => {
      const fetchProfile = async () => {
        setIsLoading(true);
        try {
          const response = await fetch(`${apiUrl}/auth/profile`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (response.ok) {
            const data = await response.json();
            const nameParts = data.name.split(' ');
            setFirstName(nameParts[0]);
            setLastName(nameParts.length > 1 ? nameParts.slice(1).join(' ') : "");
            setEmail(data.email);
            setOriginalData({ name: data.name, email: data.email });
          } else {
            console.error('Failed to fetch profile');
            if (response.status === 401) {
              handleTokenInvalid();
            }
          }
        } catch (error) {
          console.error('Error fetching profile:', error);
        } finally {
          setIsLoading(false);
        }
      };
  
      if (token) {
        fetchProfile();
      } else {
        navigate('/login');
      }
    }, [token, navigate]);
  
    const handleEdit = async () => {
      setErrors({});
  
      if (isEditing) {
        const emailError = validateEmail(email);
        if (emailError) {
          setErrors(prev => ({ ...prev, email: emailError }));
          return;
        }
  
        if (password) {
          const passwordError = validatePassword(password);
          if (passwordError) {
            setErrors(prev => ({ ...prev, password: passwordError }));
            return;
          }
        }
  
        const updatedData = {};
        const fullName = `${firstName} ${lastName}`.trim();
  
        if (fullName !== originalData.name) {
          updatedData.name = fullName;
        }
        if (email !== originalData.email) {
          updatedData.email = email;
        }
        if (password) {
          updatedData.password = password;
        }
  
        if (Object.keys(updatedData).length > 0) {
          setIsLoading(true);
          try {
            const response = await fetch(`${apiUrl}/auth/profile`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(updatedData)
            });
            if (response.ok) {
              setOriginalData({ name: fullName, email });
              setPassword('');
            } else {
              console.error('Failed to update profile');
              if (response.status === 401) {
                handleTokenInvalid();
              }
            }
          } catch (error) {
            console.error('Error updating profile:', error);
          } finally {
            setIsLoading(false);
          }
        }
      }
      setIsEditing(!isEditing);
    };
    
    const handleTokenInvalid = () => {
      localStorage.clear();
      Cookies.remove('token');
      navigate('/login');
    };
  
    const handleLogout = async () => {
      setIsLoggingOut(true);
      
      try {
        // Send logout request to API
        await fetch(`${apiUrl}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (error) {
        console.error('Error during logout:', error);
      } finally {
        // Clear local storage and cookies regardless of API response
        localStorage.clear();
        Cookies.remove('token');
        
        // Navigate to login page after a brief delay
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 500);
      }
    };
  
    const togglePasswordVisibility = () => {
      setPasswordVisible(!passwordVisible);
    };

  if (isLoggingOut) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader className="h-8 w-8 text-indigo-500 animate-spin" />
        <p className="mt-4 text-gray-600">Logging out...</p>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader className="h-8 w-8 text-indigo-500 animate-spin" />
        <p className="mt-4 text-gray-600">Loading profile information...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-8 shadow-md">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-black m-0">My Profile</h1>
        <button 
          className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-md transition-colors duration-300 hover:bg-indigo-200"
          onClick={handleEdit}
        >
          {isEditing ? "Save" : "Edit Profile"}
        </button>
      </div>
      <div className="flex flex-col space-y-5">
        <div className="flex items-center gap-5">
          <label className="w-32 text-gray-600 font-medium text-right">First Name</label>
          <input
            name="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            readOnly={!isEditing}
            className={`w-64 p-2.5 rounded-md text-base ${
              isEditing 
                ? "bg-white border border-gray-300 cursor-text" 
                : "bg-gray-100 border border-transparent cursor-default"
            }`}
          />
        </div>
        <div className="flex items-center gap-5">
          <label className="w-32 text-gray-600 font-medium text-right">Last Name</label>
          <input
            name="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            readOnly={!isEditing}
            className={`w-64 p-2.5 rounded-md text-base ${
              isEditing 
                ? "bg-white border border-gray-300 cursor-text" 
                : "bg-gray-100 border border-transparent cursor-default"
            }`}
          />
        </div>
        <div className="flex items-center gap-5">
          <label className="w-32 text-gray-600 font-medium text-right">Email</label>
          <div className="flex flex-col w-64">
            <input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={!isEditing}
              className={`w-full p-2.5 rounded-md text-base ${
                isEditing 
                  ? "bg-white border border-gray-300 cursor-text" 
                  : "bg-gray-100 border border-transparent cursor-default"
              }`}
            />
            {errors.email && isEditing && (
              <span className="text-red-500 text-xs mt-1">{errors.email}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-5">
          <label className="w-32 text-gray-600 font-medium text-right">Password</label>
          <div className="flex flex-col w-64">
            <div className="relative flex items-center w-full">
              <input
                name="password"
                type={passwordVisible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                readOnly={!isEditing}
                placeholder={!isEditing ? "********" : "Enter new password"}
                className={`w-full p-2.5 rounded-md text-base ${
                  isEditing 
                    ? "bg-white border border-gray-300 cursor-text" 
                    : "bg-gray-100 border border-transparent cursor-default"
                }`}
              />
              {isEditing && (
                <button 
                  type="button" 
                  onClick={togglePasswordVisibility}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
                >
                  {passwordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              )}
            </div>
            {errors.password && isEditing && (
              <span className="text-red-500 text-xs mt-1">{errors.password}</span>
            )}
          </div>
        </div>
        <button 
          className="bg-indigo-500 text-white py-3 px-5 rounded-md hover:bg-indigo-600 transition-colors duration-300 self-start mt-5"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;