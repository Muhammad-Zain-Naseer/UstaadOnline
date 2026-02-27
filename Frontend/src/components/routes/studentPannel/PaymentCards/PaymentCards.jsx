import React, { useState, useEffect } from 'react';
import { CreditCard, Clock, Calendar, User, Loader, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
const apiUrl = import.meta.env.VITE_API_URL; 

const PaymentsPage = () => {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [profileFetched, setProfileFetched] = useState(false);


  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  };

 
  useEffect(() => {
    const cookieToken = getCookie('token');
    setToken(cookieToken);
    
  
    if (cookieToken) {
      fetchProfile(cookieToken);
    } else {
      setLoading(false); 
      setError('No authentication token found. Please login again.');
      console.error('No authentication token found');
    }
  }, []); 

  const fetchProfile = async (authToken) => {
    if (!authToken) return;
    
    try {
      const response = await fetch(`${apiUrl}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserId(data.user_id);
        setProfileFetched(true); 
      } else {
        setError('Failed to fetch profile. Please try again later.');
        console.error('Failed to fetch profile:', await response.text());
      }
    } catch (error) {
      setError('Error connecting to the server. Please check your internet connection.');
      console.error('Error fetching profile:', error);
    }
  };


  useEffect(() => {
    if (userId !== null && profileFetched && token) {
      fetchUnpaidSessions(userId);
    }
  }, [userId, profileFetched, token]);


  const fetchUnpaidSessions = async (id) => {
    try {
      setLoading(true);
      
      const response = await fetch(`${apiUrl}/payment/unpaid-sessions/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSessions(data);
      } else {
        setError('Failed to fetch unpaid sessions. Please try again later.');
        console.error('Failed to fetch unpaid sessions:', await response.text());
      }
    } catch (error) {
      setError('Error connecting to the server. Please check your internet connection.');
      console.error('Error fetching unpaid sessions:', error);
    } finally {
      setLoading(false);
    }
  };


  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };  


  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const formatPrice = (price) => {
    return `Rs ${(price)}`;
  };


  const handlePayment = (session) => {
    navigate(`/payment?userId=${userId}&sessionId=${session.session_id}`);
  };


  const navigateToFindTutors = () => {
    navigate('/studentPannel?tab=findTutors');
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-[#0000E7] mx-auto mb-4" />
          <p className="text-gray-600">Loading payment information...</p>
        </div>
      </div>
    );
  }


  if (error || sessions.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full">
          <div className="text-center mb-6">
            <div className="text-[#0000E7] mb-4">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Pending Payments</h2>
            <p className="text-gray-600 mb-6">You don't have any Pending Payments. Find a tutor to get started with your learning journey.</p>
            <button 
              onClick={navigateToFindTutors}
              className="py-3 px-6 bg-[#0000E7] text-white font-medium rounded-lg hover:bg-[#0000c7] transition-colors duration-300 flex items-center justify-center mx-auto"
            >
              <Search className="h-4 w-4 mr-2" />
              Find a Tutor
            </button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="bg-gray-50 min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-black mb-8 text-center">Upcoming Session Payments</h1>
        
   
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="bg-[#0000E7] p-3 text-white">
                <h2 className="text-lg font-semibold text-center">Session Details</h2>
              </div>
              <div className="p-4">                
                <div className="mb-4 space-y-2">
                  <div className="flex items-center text-gray-700">
                    <User className="h-4 w-4 mr-2 text-[#0000E7]" />
                    <span className="font-medium text-gray-800 text-sm">Tutor:</span>
                    <span className="ml-2 text-sm">{session.tutor_name}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-700">
                    <Calendar className="h-4 w-4 mr-2 text-[#0000E7]" />
                    <span className="font-medium text-gray-800 text-sm">Date:</span>
                    <span className="ml-2 text-sm">{formatDate(session.session_date)}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-700">
                    <Clock className="h-4 w-4 mr-2 text-[#0000E7]" />
                    <span className="font-medium text-gray-800 text-sm">Time:</span>
                    <span className="ml-2 text-sm">{formatTime(session.start_time)} - {formatTime(session.end_time)}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-700">
                    <Clock className="h-4 w-4 mr-2 text-[#0000E7]" />
                    <span className="font-medium text-gray-800 text-sm">Duration:</span>
                    <span className="ml-2 text-sm">{session.duration} minutes</span>
                  </div>
                </div>
                
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex flex-col items-center">
                    <div className="mb-2 text-center">
                      <p className="text-gray-600 text-xs mb-1">Session Fee</p>
                      <p className="text-2xl font-bold text-gray-800">{formatPrice(session.price)}</p>
                    </div>
                    
                    <button
                      onClick={() => handlePayment(session)}
                      className="w-full py-2 bg-[#0000E7] text-white font-medium rounded-lg hover:bg-[#0000c7] focus:outline-none focus:ring-2 focus:ring-[#0000E7] focus:ring-offset-2 transition-colors duration-300 flex items-center justify-center"
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PaymentsPage;