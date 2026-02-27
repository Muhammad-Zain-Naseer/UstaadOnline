import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, User } from 'lucide-react';

const DashboardCard = () => {
    const [upcoming, setUpcoming] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUpcoming = async () => {
            try {
                const token = document.cookie
                    .split('; ')
                    .find(row => row.startsWith('token='))
                    ?.split('=')[1];

                const response = await axios.get(`${import.meta.env.VITE_API_URL}/tutor/sessions`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const upcomingSessions = response.data.upcoming || [];

                const sorted = upcomingSessions.sort((a, b) => {
                    const dateA = new Date(`${a.session_date}T${a.session_time}`);
                    const dateB = new Date(`${b.session_date}T${b.session_time}`);
                    return dateA - dateB;
                });

                setUpcoming(sorted.slice(0, 1));
            } catch (error) {
                console.error('Error fetching upcoming session:', error);
            }
        };

        fetchUpcoming();
    }, []);

    const handleTabSwitch = (tabId) => {
        window.dispatchEvent(new CustomEvent("changeTab", { detail: { tab: tabId } }));
    };

    const renderSession = (session) => {
        const formattedDate = new Date(session.session_date).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric'
        });
        return (
            <div key={session.session_id} className="p-5 rounded-2xl bg-blue-50 shadow-sm hover:shadow-md transition-all">
                <h3 className="text-lg font-semibold text-blue-900 flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-400" /> {session.student_name}
                </h3>
                <p className="text-blue-700 text-sm mt-1">{session.subject}</p>
                <div className="mt-3 flex items-center gap-6 text-blue-600 text-sm">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formattedDate}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {session.session_time}</span>
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white rounded-2xl shadow-md p-6 mb-8 max-w-3xl border border-blue-100">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-blue-800">Upcoming Session</h2>
                <button
                    className="text-blue-500 hover:underline text-sm"
                    onClick={() => handleTabSwitch("mySessions")}
                >
                    See All
                </button>
            </div>

            {upcoming.length > 0 ? (
                renderSession(upcoming[0])
            ) : (
                <p className="text-blue-500">No upcoming sessions</p>
            )}
        </div>
    );
};

export default DashboardCard;