import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader } from "lucide-react";
import "./MySessions.css";
import SessionCard from "./SessionCard";

const apiUrl = import.meta.env.VITE_API_URL;

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
};

const MySessions = ({ setActiveTab }) => { 
  const navigate = useNavigate();

  const handleBookSession = () => {
    setActiveTab("findTutors"); 
  };

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllPending, setShowAllPending] = useState(false);
  const [showAllCompleted, setShowAllCompleted] = useState(false);

  useEffect(() => {
    const fetchSessions = async () => {
      setLoading(true);
      
      const myToken = getCookie('token');
      if (!myToken) {
        setError('User not authenticated');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${apiUrl}/review/mySessions`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${myToken}`,
            "Content-Type": "application/json",
          }
        });
        const data = await response.json();

        const transformedSessions = data.map(session => {
         
          const dateOnly = new Date(session.session_date).toISOString().split("T")[0]; 
          const dateTimeString = `${dateOnly}T${session.session_time}`;
          const sessionDateTime = new Date(dateTimeString);
          const now = new Date();

          let status = "Requested";

          if (session.payment_status === "Completed") {
            if (sessionDateTime > now) {
              status = "Pending";
            } else {
              status = "Completed";
            }
          }

          return {
            title: session.subject,
            date: new Date(session.session_date).toLocaleDateString(),
            time: new Date(`1970-01-01T${session.session_time}`).toLocaleTimeString(),
            tutor: session.tutor_name || "Unknown Tutor",
            price: session.price,
            status,
            tutor_id: session.tutor_id,
            reviewed: session.reviewed || false
          };
        });
        setSessions(transformedSessions);
      } catch (err) {
        setError('Failed to fetch sessions');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader className="h-8 w-8 text-indigo-500 animate-spin" />
        <p className="mt-4 text-gray-600">Loading your sessions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="text-red-500 text-xl mb-2">⚠️</div>
        <p className="text-gray-800 font-medium">{error}</p>
        <button 
          className="mt-4 bg-indigo-500 text-white py-2 px-4 rounded-md hover:bg-indigo-600 transition-colors duration-300"
          onClick={() => navigate('/login')}
        >
          Go to Login
        </button>
      </div>
    );
  }

  const pendingSessions = sessions.filter(session => session.status === "Pending");
  const completedSessions = sessions.filter(session => session.status === "Completed");

  const displayPendingSessions = showAllPending ? pendingSessions : pendingSessions.slice(0, 2);
  const displayCompletedSessions = showAllCompleted ? completedSessions : completedSessions.slice(0, 2);

  return (
    <div className="my-sessions-container">
      <h1 className="my-sessions-heading">My Sessions</h1>
      <p className="sessions-subtitle">Manage and track all your tutoring sessions</p>

      <div className="sessions-stats">
        <div className="stat-card pending">
          <span className="stat-count">{pendingSessions.length}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card completed">
          <span className="stat-count">{completedSessions.length}</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      <div className="session-section">
        <div className="section-header">
          <h2 className="section-title pending-title">Pending Sessions</h2>
          {pendingSessions.length > 2 && (
            <button
              className="see-all-btn pending-btn"
              onClick={() => setShowAllPending(!showAllPending)}
            >
              {showAllPending ? "See Less" : "See All"}
            </button>
          )}
        </div>
        <div className="sessions-list">
          {displayPendingSessions.length > 0 ? (
            displayPendingSessions.map((session, index) => (
              <SessionCard key={index} {...session} />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📅</div>
              <p>No pending sessions available.</p>
              <button
                className="book-session-btn"
                onClick={handleBookSession} 
              >
                Book a Session
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="session-section">
        <div className="section-header">
          <h2 className="section-title completed-title">Completed Sessions</h2>
          {completedSessions.length > 2 && (
            <button
              className="see-all-btn completed-btn"
              onClick={() => setShowAllCompleted(!showAllCompleted)}
            >
              {showAllCompleted ? "See Less" : "See All"}
            </button>
          )}
        </div>
        <div className="sessions-list">
          {displayCompletedSessions.length > 0 ? (
            displayCompletedSessions.map((session, index) => (
              <SessionCard key={index} {...session} />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">ⓘ</div>
              <p>No completed sessions yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MySessions;