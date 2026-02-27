import React, { useEffect, useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom";
import "./TutorProfile.css";
import StarRating from "./StarRating";
import { FaArrowLeft, FaEnvelope, FaBook, FaGraduationCap, FaMoneyBillWave, FaCalendarAlt, FaComments } from "react-icons/fa";

const apiUrl = import.meta.env.VITE_API_URL;

const TutorProfile = () => {
  const { tutorId } = useParams();
  const navigate = useNavigate();
  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleBackToTutors = () => {

    navigate('/studentPannel?tab=findTutors', { state: { activeTab: 'findTutors' } });

  };
  const handleMessageButton = (user_id) => {
    navigate(`/studentPannel?tab=messages&user_id=${user_id}`, { state: { activeTab: 'messages' } });
  }
  useEffect(() => {
    const fetchTutorData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${apiUrl}/tutors/${tutorId}`);
        const data = await response.json();

        if (response.ok) {
          setTutor(data);
        } else {
          setError(data.error || 'Failed to fetch tutor data');
          console.error('Tutor not found:', data.error);
        }
      } catch (error) {
        setError('Error connecting to server');
        console.error('Error fetching tutor data:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      try {
        const reviewResponse = await fetch(`${apiUrl}/review/getReviews/${tutorId}`);
        const reviewData = await reviewResponse.json();

        if (reviewResponse.ok) {
          setReviews(reviewData);

          if (reviewData.length > 0) {
            const totalRating = reviewData.reduce((acc, review) => acc + review.rating, 0);
            const avgRating = (totalRating / reviewData.length).toFixed(1);
            setAverageRating(avgRating);
          }
        } else {
          console.error('No reviews available');
        }
      } catch (error) {
        console.error('Error fetching reviews:', error);
      }
    };

    if (tutorId) {
      fetchTutorData();
      fetchReviews();
    }
  }, [tutorId]);

  if (loading) {
    return (
      <div className="tutor-prof-loading-container">
        <div className="tutor-prof-spinner"></div>
        <p>Loading tutor profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tutor-prof-error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button className="tutor-prof-back-link" onClick={handleBackToTutors}>
          <FaArrowLeft /> Back to Tutors
        </button>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="tutor-prof-not-found-container">
        <h2>Tutor Not Found</h2>
        <p>The tutor you're looking for doesn't exist or has been removed.</p>
        <button className="tutor-prof-back-link" onClick={handleBackToTutors}>
          <FaArrowLeft /> Back to Tutors
        </button>
      </div>
    );
  }

  return (
    <div className="tutor-prof-container">
      <button className="tutor-prof-back-link" onClick={handleBackToTutors}>
        <FaArrowLeft /> Back to Tutors
      </button>

      <h1 className="tutor-prof-title">Tutor Profile</h1>

      <div className="tutor-prof-card">
        <div className="tutor-prof-header">
          <div className="tutor-prof-info">
            <div className="tutor-prof-avatar">
              {tutor.profileImage ? (
                <img src={tutor.profileImage} alt={tutor.name} />
              ) : (
                <div className="tutor-prof-avatar-placeholder">{tutor.name ? tutor.name.charAt(0).toUpperCase() : "T"}</div>
              )}
            </div>
            <div className="tutor-prof-details">
              <h2 className="tutor-prof-name">{tutor.name}</h2>
              <div className="tutor-prof-rating-box">
                <StarRating rating={averageRating} />
                <span className="tutor-prof-review-count">({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
              </div>
              <div className="tutor-prof-detail">
                <FaBook className="tutor-prof-detail-icon" />
                <span>{Array.isArray(tutor.subjects) ? tutor.subjects.join(" | ") : tutor.subjects || "No subjects listed"}</span>
              </div>
              <div className="tutor-prof-detail">
                <FaMoneyBillWave className="tutor-prof-detail-icon" />
                <span>Rs.{tutor.session_rate || "Rate not specified"} per session</span>
              </div>
              <div className="tutor-prof-detail">
                <FaEnvelope className="tutor-prof-detail-icon" />
                <span>{tutor.email}</span>
              </div>
            </div>
          </div>

          <div className="tutor-prof-actions">
            <Link to={`/book-session/${tutorId}`} className="tutor-prof-book-button">
              <FaCalendarAlt className="tutor-prof-btn-icon" /> Book Session
            </Link>

            <button
              className="tutor-prof-message-button"
              onClick={handleMessageButton.bind(null, tutor.user_id)}
            >
              <FaComments className="tutor-prof-btn-icon" /> Message
            </button>
          </div>
        </div>
      </div>

      <h3 className="tutor-prof-section-title">Qualifications</h3>
      <div className="tutor-prof-section-content">



        <div className="tutor-prof-qualifications-list">
          {Array.isArray(tutor.degree) ? (
            tutor.degree.map((qual, index) => (
              <div key={index} className="tutor-prof-qualification-item">
                <FaGraduationCap className="tutor-prof-qualification-icon" />
                <span>{qual}</span>
              </div>
            ))
          ) : tutor.degree ? (
            <div className="tutor-prof-qualification-item">
              <FaGraduationCap className="tutor-prof-qualification-icon" />
              <span>{tutor.degree}</span>
            </div>
          ) : (
            <p className="tutor-prof-no-content">No qualifications listed</p>
          )}
        </div>
      </div>


      <h3 className="tutor-prof-section-title">Subjects</h3>
      <div className="tutor-prof-section-content">
        {Array.isArray(tutor.subjects) && tutor.subjects.length > 0 ? (
          <div className="tutor-prof-subjects-list">
            {tutor.subjects.map((subject, index) => (
              <div key={index} className="tutor-prof-subject-tag">{subject}</div>
            ))}
          </div>
        ) : (
          <p className="tutor-prof-no-content">No subjects listed</p>
        )}
      </div>

      {tutor.experience && (
        <>
          <h3 className="tutor-prof-section-title">Experience</h3>
          <div className="tutor-prof-section-content">
            <p className="tutor-prof-experience-text">{tutor.experience}</p>
          </div>
        </>
      )}

      <h3 className="tutor-prof-section-title">Reviews ({reviews.length})</h3>
      <div className="tutor-prof-section-content">
        {reviews.length > 0 ? (
          <div className="tutor-prof-reviews-list">
            {reviews.map((review) => (
              <div key={review._id} className="tutor-prof-review-item">
                <div className="tutor-prof-review-header">
                  <span className="tutor-prof-reviewer-name">{review.student_name || "Anonymous"}</span>
                  <StarRating rating={review.rating} />
                  <span className="tutor-prof-review-date">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="tutor-prof-review-content">{review.review_text}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="tutor-prof-no-reviews">No reviews yet.</p>
        )}
      </div>
    </div>
  );
};

export default TutorProfile;