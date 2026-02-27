import React, { useState } from "react";
import "./SessionCard.css";
import { FaStar, FaCalendarAlt, FaClock, FaUser, FaMoneyBillWave } from "react-icons/fa";
import ReviewModal from "./ReviewModal";
import Cookies from 'js-cookie';

const apiUrl = import.meta.env.VITE_API_URL;

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
};

const myToken = getCookie('token');


const submitReview = async ({ tutor_id, rating, review_text }) => {
  try {
    const response = await fetch(`${apiUrl}/review/giveReview`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${myToken}`
      },
      body: JSON.stringify({
        tutor_id,
        rating,
        review_text,
      }),
    });


  } catch (error) {
    console.error("Error submitting review:", error);
    throw error;
  }
};

const SuccessDialog = ({ onClose }) => {
  return (
    <div className="dialog-backdrop">
      <div className="success-dialog">
        <div className="icon-container">
          <div className="success-icon">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="32" fill="#8E44AD" fillOpacity="0.1" />
              <path d="M25 32L30 37L39 27" stroke="#8E44AD" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <h3 className="dialog-title">Review Submitted!</h3>
        <p className="dialog-message">Thank you for rating your tutoring session.</p>
        <button className="primary-button" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
};

const SessionCard = ({ title, date, time, tutor, price, status, tutor_id, reviewed }) => {
  const [showModal, setShowModal] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(reviewed);



  const handleReviewSubmit = async (rating, review) => {

    try {
      await submitReview({
        tutor_id,
        rating,
        review_text: review,
      });
      setHasReviewed(true);
      setShowModal(false);
      setShowSuccessDialog(true);

      setTimeout(() => {
        setShowSuccessDialog(false);
      }, 5000);

    } catch (error) {
      alert("Failed to submit review.");

    }
  }

  return (
    <>
      <div className={`session-card ${status}`}>
        <h3 className="session-title">{title}</h3>

        <div className="session-details">
          <div className="student-detail-item">
            <FaCalendarAlt className="student-detail-icon" />
            <span>{date}</span>
          </div>

          <div className="student-detail-item">
            <FaClock className="student-detail-icon" />
            <span>{time}</span>
          </div>

          <div className="student-detail-item">
            <FaUser className="student-detail-icon" />
            <span>{tutor}</span>
          </div>

          <div className="student-detail-item">
            <FaMoneyBillWave className="student-detail-icon" />
            <span>{price}</span>
          </div>
        </div>



        {status === "Completed" && !hasReviewed ? (
          <button
            className="rate-button"
            onClick={(e) => {
              e.stopPropagation();
              setShowModal(true);
            }}
          >
            <FaStar className="rate-icon" />
            Rate & Review
          </button>
        ) : status === "Completed" && hasReviewed && (
          <div className="review-submitted">
            <FaStar className="submitted-icon" />
            Review Submitted
          </div>
        )}


      </div>

      {showModal && (
        <ReviewModal
          onClose={() => setShowModal(false)}
          onSubmit={handleReviewSubmit}
        />
      )}

      {showSuccessDialog && <SuccessDialog onClose={() => setShowSuccessDialog(false)} />}


    </>
  );
};

export default SessionCard;