import React, { useState, useEffect } from "react";
import "./tutor_profile.css";
import { FaGraduationCap, FaBook, FaUser, FaEnvelope, FaDollarSign, FaCalendarAlt } from "react-icons/fa";
import DocumentPreview from "./DocumentPreview";
import useFetchTutorProfile from "./useFetchTutorProfile";

const TutorProfile = ({ tutorId, onBack, onApprove, onReject }) => {
    const { profile, loading, error } = useFetchTutorProfile(tutorId);
    const [approving, setApproving] = useState(false);
    const [rejecting, setRejecting] = useState(false);

    if (loading) {
        return <div className="tutor-profile-loading">Loading profile...</div>;
    }

    if (error) {
        return <div className="tutor-profile-error">Error: {error}</div>;
    }

    if (!profile) {
        return <div className="tutor-profile-error">Profile not found</div>;
    }

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    const handleApprove = async (userId) => {
        setApproving(true);
        try {
            await onApprove(userId);
        } finally {
            setApproving(false);
        }
    };

    const handleReject = async (userId) => {
        setRejecting(true);
        try {
            await onReject(userId);
        } finally {
            setRejecting(false);
        }
    };

    return (
        <div className="tutor-profile-container">
            <button className="back-button" onClick={onBack}>
                &larr; Back to List
            </button>

            <div className="profile-header">
                <h1>{profile.name}'s Profile</h1>
                <div className="profile-status">Verification Pending</div>
            </div>

            <div className="profile-grid">
                <div className="profile-card basic-info">
                    <h2><FaUser /> Basic Information</h2>
                    <div className="info-item">
                        <label>Name:</label>
                        <span>{profile.name}</span>
                    </div>
                    <div className="info-item">
                        <label><FaEnvelope /> Email:</label>
                        <span>{profile.email}</span>
                    </div>
                    <div className="info-item">
                        <label><FaDollarSign />Session Rate:</label>
                        <span>Rs {profile.price || "Not specified"}</span>
                    </div>
                    <div className="info-item">
                        <label><FaCalendarAlt /> Joined:</label>
                        <span>{formatDate(profile.created_at)}</span>
                    </div>
                </div>


                <div className="profile-card subjects">
                    <h2><FaBook /> Subjects</h2>
                    {profile.subjects && profile.subjects.length > 0 ? (
                        <ul className="subjects-list">
                            {profile.subjects.map((subject, index) => (
                                <li key={index}>{subject}</li>
                            ))}
                        </ul>
                    ) : (
                        <p>No subjects specified</p>
                    )}
                </div>

                <div className="profile-card education">
                    <h2><FaGraduationCap /> Education</h2>
                    {profile.education && profile.education.length > 0 ? (
                        <div className="education-list">
                            {profile.education.map((edu, index) => (
                                <div key={index} className="education-item">
                                    <h3>{edu.institution}</h3>
                                    <p>
                                        <strong>{edu.degree}</strong> in {edu.field}
                                    </p>
                                    <p>
                                        {edu.start_year} - {edu.is_current ? "Present" : edu.end_year}
                                    </p>

                                    {edu.documents && edu.documents.length > 0 && (
                                        <div className="documents-section">
                                            <h4>Verification Documents:</h4>
                                            <div className="documents-list">
                                                {edu.documents.map((doc, docIndex) => (
                                                    <DocumentPreview key={docIndex} document={doc} />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>No education history provided</p>
                    )}
                </div>
            </div>

            <div className="verification-actions">
                <button
                    className="approve-button"
                    onClick={() => handleApprove(profile.user_id)}
                    disabled={approving || rejecting}
                >
                    {approving ? (
                        <span>Processing...</span>
                    ) : (
                        <span>✓ Approve Tutor</span>
                    )}
                </button>
                <button
                    className="reject-button"
                    onClick={() => handleReject(profile.user_id)}
                    disabled={approving || rejecting}
                >
                    {rejecting ? (
                        <span>Processing...</span>
                    ) : (
                        <span>✗ Reject Tutor</span>
                    )}
                </button>
            </div>
        </div>
    );
};

export default TutorProfile;