import { useState, useEffect } from "react";
const apiUrl = import.meta.env.VITE_API_URL;

const useFetchPendingTutors = () => {
  const [pendingTutors, setPendingTutors] = useState([]);

  useEffect(() => {
    const fetchPendingTutors = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
        const response = await fetch(`${apiUrl}/admin/tutors/pending`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setPendingTutors(data);
      } catch (error) {
        console.error("Error fetching pending tutors:", error);
      }
    };

    fetchPendingTutors();
  }, []);

  return pendingTutors;
};

export default useFetchPendingTutors;
