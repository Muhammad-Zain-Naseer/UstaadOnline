import React from "react";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

const StarRating = ({ rating }) => {
  const stars = [];
  const totalStars = 5;


  const numRating = parseFloat(rating) || 0;
  const safeRating = Math.min(Math.max(numRating, 0), 5);


  for (let i = 1; i <= totalStars; i++) {
    if (i <= safeRating) {

      stars.push(<FaStar key={i} className="tutor-prof-star tutor-prof-star-filled" />);
    } else if (i - 0.5 <= safeRating) {

      stars.push(<FaStarHalfAlt key={i} className="tutor-prof-star tutor-prof-star-half" />);
    } else {

      stars.push(<FaRegStar key={i} className="tutor-prof-star tutor-prof-star-empty" />);
    }
  }

  return (
    <div className="tutor-prof-star-rating">
      {stars}
      {rating > 0 && <span className="tutor-prof-rating-value">{safeRating.toFixed(1)}</span>}
    </div>
  );
};

export default StarRating;