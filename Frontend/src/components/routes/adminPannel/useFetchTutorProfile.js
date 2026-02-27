import { useState, useEffect } from 'react';

const useFetchTutorProfile = (tutorId) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const apiUrl = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const fetchProfile = async () => {
            if (!tutorId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                let userToken;
                if (typeof window !== 'undefined' && window.document) {
                    userToken = document.cookie
                        .split("; ")
                        .find(row => row.startsWith("token="))
                        ?.split("=")[1];
                }

                if (!userToken) {
                    throw new Error("Authentication token not found. Please log in again.");
                }

                const response = await fetch(`${apiUrl}/admin/tutors/${tutorId}/profile`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${userToken}`
                    }
                });

                if (!response.ok) {
                    throw new Error(`Failed to fetch tutor profile: ${response.status}`);
                }

                const data = await response.json();
                setProfile(data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching tutor profile:", err);
                setError(err.message);
                setLoading(false);
            }
        };

        fetchProfile();
    }, [tutorId, apiUrl]);

    return { profile, loading, error };
};

export default useFetchTutorProfile;