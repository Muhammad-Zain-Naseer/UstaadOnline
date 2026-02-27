import React from "react";
import "./RateButton.css"; 
import SessionCard from "./SessionCard";

import { FaStar } from "react-icons/fa"; 

const RateButton = ({ onClick }) => {
  return (
    <button className="rate-button" onClick={onClick}>
      <FaStar /> Rate & Review
    </button>
  );
};

export default RateButton;
