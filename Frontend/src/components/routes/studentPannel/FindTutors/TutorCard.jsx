import React from "react";
import { useNavigate, Link } from "react-router-dom";

const TutorCard = ({ name, subjects, user_id }) => {
  const navigate = useNavigate();

  return (
    <>
      <h3 className="tutor-card-title">{name}</h3>
      <p className="tutor-card-subjects"><strong className="subjects-label">Subjects:</strong> {subjects}</p>
      <div className="tutor-card-buttons">
        <Link to={`/tutor/${user_id}`} className="tutor-link">
          <button className="tutor-card-button tutor-profile-button">
            <span>View</span>
            <span>Profile</span>
          </button>
        </Link>
        <button 
          className="tutor-card-button tutor-booking-button" 
          onClick={() => navigate(`/book-session/${user_id}`)}
        >
          <span>Book</span>
          <span>Session</span>
        </button>
      </div>
    </>
  );
};

export default TutorCard;
