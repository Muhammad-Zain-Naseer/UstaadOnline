import React, { useState } from "react";
import { FaUserCircle, FaEnvelope, FaBook, FaEye, FaCheck, FaUserCheck } from "react-icons/fa";
import TutorProfile from "./TutorProfile";
import "./tutor_ver.css";

const TutorVerification = ({ userdata, tutors, onApprove, onReject, onViewProfile }) => {
  const [pendingTutors, setPendingTutors] = useState(tutors);
  const [selectedTutorId, setSelectedTutorId] = useState(null);

  const handleApprove = (tutorId) => {
    onApprove(tutorId);
    setPendingTutors(pendingTutors.filter(tutor => tutor.user_id !== tutorId));
    setSelectedTutorId(null);
  };

  const handleReject = (tutorId) => {
    onReject(tutorId);
    setPendingTutors(pendingTutors.filter(tutor => tutor.user_id !== tutorId));
    setSelectedTutorId(null);
  };

  const viewProfile = (tutorId) => {
    setSelectedTutorId(tutorId);
    if (onViewProfile) {
      onViewProfile(tutorId);
    }
  };

  if (selectedTutorId) {
    return (
      <TutorProfile
        tutorId={selectedTutorId}
        onBack={() => setSelectedTutorId(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    );
  }

  const renderSubjectTags = (subjectsStr) => {
    if (!subjectsStr) return null;

    const subjects = subjectsStr.split(',').map(s => s.trim());
    return (
      <div className="subject-tags">
        {subjects.map((subject, idx) => (
          <span key={idx} className="subject-tag">{subject}</span>
        ))}
      </div>
    );
  };

  return (
    <div className="tutor-verification-container">
      <div className="verification-header">
        <h2>Tutor Verification</h2>
        <div className="pending-count">
          <FaUserCheck style={{ marginRight: '0.5rem' }} />
          {pendingTutors.length} Tutors Pending Approval
        </div>
      </div>

      {pendingTutors.length > 0 ? (
        <div className="tutor-card-grid">
          {pendingTutors.map((tutor) => (
            <div key={tutor.user_id} className="tutor-verification-card">
              <div className="card-header">
                <h3>{tutor.name}</h3>
              </div>

              <div className="card-body">
                <div className="tutor-detail">
                  <div className="detail-icon">
                    <FaEnvelope />
                  </div>
                  <div className="detail-content">
                    <div className="detail-label">Email</div>
                    <div className="detail-value">{tutor.email}</div>
                  </div>
                </div>

                <div className="tutor-detail">
                  <div className="detail-icon">
                    <FaBook />
                  </div>
                  <div className="detail-content">
                    <div className="detail-label">Subjects</div>
                    <div className="detail-value">
                      {renderSubjectTags(tutor.subject)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-footer">
                <button
                  className="profile-button"
                  onClick={() => viewProfile(tutor.user_id)}
                >
                  <FaEye /> View Complete Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-tutors-message">
          <h3>All Caught Up!</h3>
          <p>There are no tutors pending verification at this moment.</p>
        </div>
      )}
    </div>
  );
};

export default TutorVerification;