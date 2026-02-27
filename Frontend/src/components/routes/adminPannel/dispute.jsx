import React from "react";
import "./dispute.css";

const DisputeManagement = ({ disputes }) => {
  return (
    <div className="dispute-container">
  <h1 className="dispute-title">⚠️ Dispute Management</h1>
  {disputes.length > 0 ? (
    disputes.map((dispute, index) => (
      <div key={index} className="dispute-card">
        <h3>{dispute.parties}</h3>
        <p><strong>Subject:</strong> {dispute.subject}</p>
        <p><strong>Issue:</strong> {dispute.issue}</p>
        <span className={`status ${dispute.status.toLowerCase()}`}>{dispute.status}</span>
      </div>
    ))
  ) : (
    <p>No disputes at the moment.</p>
  )}
</div>

  );
};

export default DisputeManagement;
