
import React, { useState } from "react";
import "./ReviewModal.css";
import { FaStar, FaRegStar, FaTimes } from "react-icons/fa";

const ReviewModal = ({ onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }
    
    if (review.trim() === "") {
      setError("Please write a review");
      return;
    }
    
    onSubmit(rating, review);
    onClose();
  };

  const getFeedbackText = () => {
    if (rating === 0) return "Select stars to rate";
    if (rating === 1) return "Poor";
    if (rating === 2) return "Fair";
    if (rating === 3) return "Good";
    if (rating === 4) return "Very Good";
    if (rating === 5) return "Excellent";
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <FaTimes />
        </button>
        
        <h2 className="modal-title">Rate Your Experience</h2>
        <p className="modal-subtitle">How was your tutoring session?</p>
        
        <div className="rating-container">
          <div className="star-rating">
            {[...Array(5)].map((_, index) => {
              const starValue = index + 1;
              return (
                <span
                  key={starValue}
                  className="star-wrapper"
                  onClick={() => setRating(starValue)}
                  onMouseEnter={() => setHover(starValue)}
                  onMouseLeave={() => setHover(0)}
                >
                  {starValue <= (hover || rating) ? (
                    <FaStar className="star filled" />
                  ) : (
                    <FaRegStar className="star empty" />
                  )}
                </span>
              );
            })}
          </div>
          <p className="rating-text">{getFeedbackText()}</p>
        </div>
        
        <div className="review-field">
          <label htmlFor="review">Your Review</label>
          <textarea
            id="review"
            placeholder="Tell us about your experience with this tutor..."
            value={review}
            onChange={(e) => {
              setReview(e.target.value);
              if (e.target.value.trim() !== "") setError("");
            }}
          />
        </div>
        
        {error && <p className="error-message">{error}</p>}
        
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="submit-btn" onClick={handleSubmit}>Submit Review</button>
        </div>
      </div>
    </div>

    
  );

};


export default ReviewModal; 