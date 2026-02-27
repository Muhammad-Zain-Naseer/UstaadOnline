import React, { useState, useEffect } from "react";
import {
  FaHome,
  FaChartBar,
  FaShieldAlt,
  FaSignOutAlt,
  FaEye,
  FaEnvelope,
  FaUser
} from "react-icons/fa";
import PlatformAnalytics from "./platform";
import TutorVerification from "./tutor_ver";
import TutorProfile from "./TutorProfile";
import "./admin.css";
import Messages from "../combineFiles/Messages";
import Profile from "../combineFiles/profile";
const apiUrl = import.meta.env.VITE_API_URL;

import useFetchPendingTutors from "./useFetchPendingTutors";

const AdminDashboard = () => {
  const pendstate = useFetchPendingTutors();
  const [tutorsState, setTutorsState] = useState([]);
  const [localPendState, setLocalPendState] = useState([]);
  const [selectedTutorId, setSelectedTutorId] = useState(null);

  const [userStats, setUserStats] = useState({
    total_users: 0,
    total_students: 0,
    total_tutors: 0,
    verified_tutors: 0,
    pending_tutors: 0
  });

  const fetchUpdatedAnalytics = async () => {
    try {
      const userToken = document.cookie
        .split("; ")
        .find(row => row.startsWith("token="))
        ?.split("=")[1];
      const response = await fetch(`${apiUrl}/admin/analytics`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${userToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUserStats(data);
      } else {
        console.error("Failed to fetch analytics");
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    }
  };

  useEffect(() => {
    setLocalPendState(pendstate);
  }, [pendstate]);

  useEffect(() => {
    if (Array.isArray(localPendState)) {
      const updatedTutors = localPendState.map(tutor => ({
        ...tutor,
        documents: []
      }));
      setTutorsState(updatedTutors);
    }
  }, [localPendState]);

  useEffect(() => {
    fetchUpdatedAnalytics();
    const intervalId = setInterval(fetchUpdatedAnalytics, 5 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  const userToken = document.cookie
    .split("; ")
    .find(row => row.startsWith("token="))
    ?.split("=")[1];

  const [activeTab, setActiveTab] = useState("dashboard");

  const handleApprove = async tutorId => {
    try {
      const response = await fetch(`${apiUrl}/admin/tutors/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`
        },
        body: JSON.stringify({ tutor_id: tutorId })
      });
      if (response.status === 403) {
        throw new Error("Forbidden: You do not have permission to approve this tutor");
      }
      if (response.ok) {
        setLocalPendState(localPendState.filter(tutor => tutor.user_id !== tutorId));
        setTutorsState(tutorsState.filter(tutor => tutor.user_id !== tutorId));
        setSelectedTutorId(null);
        fetchUpdatedAnalytics();
      } else {
        throw new Error("Failed to approve tutor");
      }
    } catch (error) {
      console.error("Error approving tutor:", error);
      
    }
  };

  const handleReject = async tutorId => {
    try {
      const response = await fetch(`${apiUrl}/admin/tutors/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`
        },
        body: JSON.stringify({ tutor_id: tutorId })
      });
      if (response.status === 403) {
        throw new Error("Forbidden: You do not have permission to reject this tutor");
      }
      if (response.ok) {
        setLocalPendState(localPendState.filter(tutor => tutor.user_id !== tutorId));
        setTutorsState(tutorsState.filter(tutor => tutor.user_id !== tutorId));
        setSelectedTutorId(null);
        fetchUpdatedAnalytics();
      } else {
        throw new Error("Failed to reject tutor");
      }
    } catch (error) {
      console.error("Error rejecting tutor:", error);
      alert(error.message);
    }
  };

  const viewProfile = (tutorId) => {
    setSelectedTutorId(tutorId);
  };

  return (
    <div className="admin-container">
      <div className="sidebar">
        <h2 className="sidebar-title">Admin Dashboard</h2>
        <ul>
          <li className={activeTab === "dashboard" ? "active" : ""} onClick={() => setActiveTab("dashboard")}>
            <FaHome size={18} /> Dashboard
          </li>
          <li className={activeTab === "analytics" ? "active" : ""} onClick={() => setActiveTab("analytics")}>
            <FaChartBar size={18} /> Platform Analytics
          </li>
          <li className={activeTab === "tutors" ? "active" : ""} onClick={() => setActiveTab("tutors")}>
            <FaShieldAlt size={18} /> Tutor Verification
          </li>
          <li className={activeTab === "messages" ? "active" : ""} onClick={() => setActiveTab("messages")}>
            <FaEnvelope size={18} /> Messages
          </li>
          <li className={activeTab === "profile" ? "active" : ""} onClick={() => setActiveTab("profile")}>
            <FaUser size={18} /> Profile
          </li>
        </ul>
      </div>

      <div className="admin-content">
        {activeTab === "dashboard" && (
          <>
            <div className="admin-header">
              <h1>Dashboard Overview</h1>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="value">{userStats.total_users}</div>
                <div className="label">Total Users</div>
              </div>
              <div className="stat-card">
                <div className="value">{userStats.total_students}</div>
                <div className="label">Students</div>
              </div>
              <div className="stat-card">
                <div className="value">{userStats.total_tutors}</div>
                <div className="label">Total Tutors</div>
              </div>
            </div>

            <div className="dashboard-card">
              <h2>Pending Tutor Verifications</h2>
              {tutorsState.length > 0 ? (
                <>
                  <div className="tutor-card">
                    <h3>{tutorsState[0].name}</h3>
                    <p>{tutorsState[0].email}</p>
                    <p><strong>Subjects:</strong> {tutorsState[0].subject}</p>
                    <div className="actions">
                      <button className="button view-profile" onClick={() => {
                        viewProfile(tutorsState[0].user_id);
                        setActiveTab("tutors");
                      }}>
                        <FaEye /> View Full Profile
                      </button>
                    </div>
                  </div>
                  {tutorsState.length > 1 && (
                    <a
                      className="more-link"
                      onClick={() => setActiveTab("tutors")}
                    >
                      + {tutorsState.length - 1} more tutors waiting for verification
                    </a>
                  )}
                </>
              ) : (
                <p>No tutors pending verification.</p>
              )}
            </div>
          </>
        )}

        {activeTab === "tutors" && selectedTutorId ? (
          <TutorProfile
            tutorId={selectedTutorId}
            onBack={() => setSelectedTutorId(null)}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ) : activeTab === "tutors" ? (
          <>
            <div className="admin-header">
              <h1>Tutor Verification</h1>
            </div>
            <TutorVerification
              userdata={userStats}
              tutors={localPendState}
              onApprove={handleApprove}
              onReject={handleReject}
              onViewProfile={viewProfile}
            />
          </>
        ) : null}

        {activeTab === "analytics" && (
          <>
            <div className="admin-header">
              <h1>Platform Analytics</h1>
            </div>
            <PlatformAnalytics data={userStats} />
          </>
        )}

        {activeTab === "disputes" && (
          <>
            <div className="admin-header">
              <h1>Dispute Management</h1>
            </div>
            <DisputeManagement disputes={disputes} />
          </>
        )}

        {activeTab === "messages" && (
          <>
            <div className="admin-header">
              <h1>Messages</h1>
            </div>
            <Messages />
          </>
        )}

        {activeTab === "profile" && (
          <>
            <div className="admin-header">
              <h1>Profile</h1>
            </div>
            <Profile />
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;