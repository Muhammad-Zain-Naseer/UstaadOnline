
import React from "react";
import { FaUser, FaUserGraduate, FaChalkboardTeacher, FaCheckCircle, FaHourglassHalf } from "react-icons/fa";
import "./platformAnalytics.css";

const PlatformAnalytics = ({ data }) => {
  const totalUsers = data.total_users || 0;
  const studentPercentage = totalUsers > 0 ? Math.round((data.total_students / totalUsers) * 100) : 0;
  const tutorPercentage = totalUsers > 0 ? Math.round((data.total_tutors / totalUsers) * 100) : 0;
  const verifiedPercentage = data.total_tutors > 0 ? Math.round((data.verified_tutors / data.total_tutors) * 100) : 0;
  const pendingPercentage = data.total_tutors > 0 ? Math.round((data.pending_tutors / data.total_tutors) * 100) : 0;

  return (
    <div className="platform-analytics">
      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Users</h3>
          <div className="analytics-value">{data.total_users}</div>
          <div className="analytics-label">Total registered users</div>
        </div>

        <div className="analytics-card students">
          <h3>Students</h3>
          <div className="analytics-value">{data.total_students}</div>
          <div className="analytics-label">{studentPercentage}% of total users</div>
        </div>

        <div className="analytics-card tutors">
          <h3>Tutors</h3>
          <div className="analytics-value">{data.total_tutors}</div>
          <div className="analytics-label">{tutorPercentage}% of total users</div>
        </div>

        <div className="analytics-card verified">
          <h3>Verified Tutors</h3>
          <div className="analytics-value">{data.verified_tutors}</div>
          <div className="analytics-label">{verifiedPercentage}% of all tutors</div>
        </div>

        <div className="analytics-card pending">
          <h3>Pending Verification</h3>
          <div className="analytics-value">{data.pending_tutors}</div>
          <div className="analytics-label">{pendingPercentage}% of all tutors</div>
        </div>
      </div>

      <div className="user-breakdown">
        <h3>User Breakdown</h3>
        <div className="breakdown-stats">
          <div className="breakdown-item">
            <div className="breakdown-label">
              <FaUserGraduate /> Students
            </div>
            <div className="breakdown-value">{data.total_students}</div>
          </div>

          <div className="breakdown-item">
            <div className="breakdown-label">
              <FaChalkboardTeacher /> Total Tutors
            </div>
            <div className="breakdown-value">{data.total_tutors}</div>
          </div>

          <div className="breakdown-item">
            <div className="breakdown-label">
              <span className="status-dot status-approved"></span> Approved Tutors
            </div>
            <div className="breakdown-value">{data.verified_tutors}</div>
          </div>

          <div className="breakdown-item">
            <div className="breakdown-label">
              <span className="status-dot status-pending"></span> Pending Approval
            </div>
            <div className="breakdown-value">{data.pending_tutors}</div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default PlatformAnalytics;