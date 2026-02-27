import React, { useState, useEffect } from "react";
import { FaSearch, FaSpinner } from "react-icons/fa";
import TutorCard from "./TutorCard"; 
import "./FindTutors.css"; 
const apiUrl = import.meta.env.VITE_API_URL;

const FindTutors = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [tutors, setTutors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        setIsLoading(true);
        let url = `${apiUrl}/tutors/search`;

        const response = await fetch(url);
        const data = await response.json();
        
        // group tutors by user_id and combine subjects so the users can search using search bar
        const groupedTutors = data.reduce((acc, tutor) => {
          if (!acc[tutor.user_id]) {
            acc[tutor.user_id] = { ...tutor, subjects: new Set() };
          }
          acc[tutor.user_id].subjects.add(tutor.subject);
          return acc;
        }, {});

        const tutorsArray = Object.values(groupedTutors).map(tutor => ({
          ...tutor,
          subjects: Array.from(tutor.subjects).join(" | ")
        }));

        setTutors(tutorsArray);
      } catch (error) {
        console.error("Error fetching tutors:", error);
        setTutors([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTutors();
  }, [searchQuery]);

  const highlightText = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi"); 
    return text.split(regex).map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={index} className="tutor-highlight">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const filteredTutors = tutors.filter((tutor) =>
    tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tutor.subjects.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const LoadingSpinner = () => (
    <div className="tutors-loading">
      <FaSpinner className="loading-icon" />
      <p>Loading Tutors...</p>
    </div>
  );

  return (
    <div className="tutors-page-container">
      <div className="tutors-box">
        <div className="tutors-search-bar">
          <FaSearch className="tutors-search-icon" />
          <input
            type="text"
            placeholder="Search by tutor name or subject..."
            className="tutors-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="tutors-grid">
          {isLoading ? (
            <LoadingSpinner />
          ) : filteredTutors.length > 0 ? (
            filteredTutors.map((tutor, index) => (
              <div className="tutor-card" key={index}>
                <TutorCard
                  name={highlightText(tutor.name, searchQuery)}
                  subjects={highlightText(tutor.subjects, searchQuery)}
                  user_id={tutor.user_id}
                />
              </div>
            ))
          ) : (
            <p className="tutors-not-found">No Tutors Found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FindTutors;