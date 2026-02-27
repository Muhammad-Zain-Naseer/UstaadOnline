import React, { useEffect, useState } from "react";
import axios from "axios";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./calendar-custom.css";

const TutorSessions = () => {
    const [sessions, setSessions] = useState([]);
    const [requests, setRequests] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [processingSessionIds, setProcessingSessionIds] = useState({});

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const token = document.cookie.split("; ").find(row => row.startsWith("token="))?.split("=")[1];
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/tutor/sessions`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const today = new Date().toISOString().split("T")[0];
            const validRequests = response.data.requests.filter(s => s.session_date >= today);
            const validUpcoming = response.data.upcoming.filter(s => s.session_date >= today);

            setRequests(validRequests);
            setSessions(validUpcoming);
        } catch (error) {
            console.error("Error fetching sessions:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

    const formatTime = (time) => {
        return time;
    };

    const filteredSessions = sessions.filter(
        session => formatDate(session.session_date) === formatDate(selectedDate)
    );

    const filteredRequests = requests.filter(
        session => formatDate(session.session_date) === formatDate(selectedDate)
    );

    const upcomingSessions = [...sessions].sort((a, b) =>
        new Date(a.session_date) - new Date(b.session_date)
    ).slice(0, 5);

    const tileClassName = ({ date, view }) => {
        if (view === "month") {
            const sessionDates = sessions.map(s => formatDate(s.session_date));
            const requestDates = requests.map(s => formatDate(s.session_date));
            const formattedDate = formatDate(date);

            if (sessionDates.includes(formattedDate)) {
                return "session-date";
            } else if (requestDates.includes(formattedDate)) {
                return "request-date";
            }
        }
        return null;
    };

    const renderSessionCard = (session, isRequest = false) => {
        const isProcessing = processingSessionIds[session.session_id] || false;

        return (
            <div
                key={session.session_id}
                className="bg-white border-l-4 border-l-green-500 border-t border-r border-b border-gray-200 shadow-sm p-4 rounded-md mb-3 hover:shadow-md transition-shadow duration-200 w-full max-w-3xl"
            >
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="font-semibold text-gray-800">{session.student_name}</h3>
                        <div className="flex items-center mt-1">
                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">{session.subject}</span>
                        </div>
                        <p className="text-gray-600 text-sm mt-2">{formatTime(session.session_time)} ({session.duration} mins)</p>
                    </div>
                    <div className="text-right text-sm">
                        <div className="bg-gray-100 px-3 py-1 rounded-md">
                            <p className="font-medium text-gray-800">{formatDate(session.session_date)}</p>
                        </div>
                    </div>
                </div>
                {isRequest && (
                    <div className="flex gap-2 mt-3">
                        <button
                            className="bg-green-500 text-white text-xs px-4 py-2 rounded-md hover:bg-green-600 transition-colors duration-200 flex items-center justify-center"
                            onClick={() => updateSessionStatus(session.session_id, "Accepted")}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <span>Processing...</span>
                            ) : (
                                <>
                                    <span className="mr-1">✓</span> Accept
                                </>
                            )}
                        </button>
                        <button
                            className="bg-red-500 text-white text-xs px-4 py-2 rounded-md hover:bg-red-600 transition-colors duration-200 flex items-center justify-center"
                            onClick={() => updateSessionStatus(session.session_id, "Rejected")}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <span>Processing...</span>
                            ) : (
                                <>
                                    <span className="mr-1">✕</span> Reject
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        );
    };

    const renderCompactSessionCard = (session) => (
        <div
            key={session.session_id}
            className="bg-white border-l-4 border-l-blue-500 border-t border-r border-b border-gray-200 p-3 rounded-md mb-2 hover:shadow-sm transition-shadow duration-200"
        >
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="font-medium text-gray-800 text-sm">{session.student_name}</h3>
                    <p className="text-gray-500 text-xs">{session.subject}</p>
                </div>
                <div className="text-right">
                    <p className="text-blue-600 text-xs font-semibold">{formatDate(session.session_date)}</p>
                    <p className="text-gray-500 text-xs">{formatTime(session.session_time)}</p>
                </div>
            </div>
        </div>
    );

    const updateSessionStatus = async (sessionId, status) => {
        setProcessingSessionIds(prev => ({ ...prev, [sessionId]: true }));

        try {
            const token = document.cookie.split("; ").find(row => row.startsWith("token="))?.split("=")[1];
            await axios.put(`${import.meta.env.VITE_API_URL}/tutor/sessions/${sessionId}`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchSessions();
        } catch (error) {
            console.error("Error updating session status:", error);
        } finally {
            setProcessingSessionIds(prev => ({ ...prev, [sessionId]: false }));
        }
    };

    const getSessionStats = () => {
        const totalSessions = sessions.length;
        const totalRequests = requests.length;
        const sessionsBySubject = {};

        sessions.forEach(session => {
            if (!sessionsBySubject[session.subject]) {
                sessionsBySubject[session.subject] = 0;
            }
            sessionsBySubject[session.subject]++;
        });

        const topSubject = Object.entries(sessionsBySubject)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 1)
            .map(([subject, count]) => ({ subject, count }));

        return { totalSessions, totalRequests, topSubject: topSubject[0] || null };
    };

    const stats = getSessionStats();

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">📅 Tutor Sessions</h1>
                    <button
                        onClick={fetchSessions}
                        className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors duration-200 flex items-center"
                    >
                        <span className="mr-1">↻</span> Refresh
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-500 mb-1">Upcoming Sessions</h3>
                        <p className="text-3xl font-bold text-blue-600">{stats.totalSessions}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-500 mb-1">Pending Requests</h3>
                        <p className="text-3xl font-bold text-red-500">{stats.totalRequests}</p>
                    </div>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-2">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                            <div className="calendar-legend mb-3 flex items-center justify-center gap-6 text-sm">
                                <div className="flex items-center">
                                    <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
                                    <span>Sessions</span>
                                </div>
                                <div className="flex items-center">
                                    <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
                                    <span>Requests</span>
                                </div>
                            </div>
                            <Calendar
                                onChange={setSelectedDate}
                                value={selectedDate}
                                tileClassName={tileClassName}
                                tileContent={({ date, view }) => {
                                    const formattedDate = formatDate(date);
                                    const hasSession = sessions.some(session => formatDate(session.session_date) === formattedDate);
                                    const hasRequest = requests.some(request => formatDate(request.session_date) === formattedDate);

                                    return (
                                        <>
                                            {hasSession && (
                                                <span className="session-icon">✔</span>
                                            )}
                                            {hasRequest && (
                                                <span className="request-icon">✉</span>
                                            )}
                                        </>
                                    );
                                }}
                            />
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 mt-6">
                            <h2 className="text-lg font-semibold mb-3 text-gray-700 flex items-center">
                                <span className="mr-2">⏰</span>
                                Next Sessions
                            </h2>
                            {upcomingSessions.length > 0 ? (
                                <div>
                                    {upcomingSessions.map(session => renderCompactSessionCard(session))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-6">No upcoming sessions scheduled.</p>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-xl font-semibold mb-4 text-gray-700 flex items-center">
                                <span className="mr-2">📚</span>
                                Sessions on {formatDate(selectedDate)}
                            </h2>
                            {loading ? (
                                <div className="py-10 flex justify-center">
                                    <p className="text-gray-500">Loading sessions...</p>
                                </div>
                            ) : filteredSessions.length > 0 ? (
                                <div className="sessions-list">
                                    {filteredSessions.map(session => renderSessionCard(session))}
                                </div>
                            ) : (
                                <div className="bg-gray-50 rounded-lg p-8 text-center">
                                    <p className="text-gray-500">No sessions scheduled for this date.</p>
                                </div>
                            )}

                            <h2 className="text-xl font-semibold mt-8 mb-4 text-gray-700 flex items-center">
                                <span className="mr-2">📬</span>
                                Pending Requests
                            </h2>
                            {loading ? (
                                <div className="py-10 flex justify-center">
                                    <p className="text-gray-500">Loading requests...</p>
                                </div>
                            ) : filteredRequests.length > 0 ? (
                                <div className="requests-list">
                                    {filteredRequests.map(session => renderSessionCard(session, true))}
                                </div>
                            ) : (
                                <div className="bg-gray-50 rounded-lg p-8 text-center">
                                    <p className="text-gray-500">No session requests for this date.</p>
                                    <p className="text-gray-400 text-sm mt-1">Students can request sessions through their dashboard.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TutorSessions;