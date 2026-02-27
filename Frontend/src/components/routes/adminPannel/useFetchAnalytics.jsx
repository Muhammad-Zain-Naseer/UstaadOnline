import { useState, useEffect } from "react";
const apiUrl = import.meta.env.VITE_API_URL;

const useFetchAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    total_users: 0,
    total_tutors: 0,
    verified_tutors: 0,
    pending_tutors: 0,
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
      
        const response = await fetch(`${apiUrl}/admin/analytics`, {
            method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
     
        setAnalytics(data);
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };

    fetchAnalytics();
  }, []);

  return analytics;
};

export default useFetchAnalytics;
