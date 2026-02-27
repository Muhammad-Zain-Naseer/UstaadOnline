import React, { useState, useEffect } from "react";
import { Calendar, BookOpen, Clock, ChevronRight, Brain, Lightbulb, Loader } from "lucide-react";
import ProgressRing from "../StudyPlanner/progress";

const Dashboard = () => {
  const [studentName, setStudentName] = useState("");
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [progress, setProgress] = useState(0);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [studyTip, setStudyTip] = useState("");
  const [randomStudyTips, setRandomStudyTips] = useState([]);
  const [sessionsByDate, setSessionsByDate] = useState([]);
  const [displayedSessions, setDisplayedSessions] = useState([]);
  
  const apiUrl = import.meta.env.VITE_API_URL;

  const studyTips = [
    "The Pomodoro Technique: Study for 25 minutes, then take a 5-minute break. After 4 cycles, take a longer break.",
    "Create mind maps to visualize connections between concepts and improve retention.",
    "Teaching what you've learned to someone else is one of the best ways to solidify your understanding.",
    "Space out your revision sessions over time rather than cramming - this improves long-term memory.",
    "Alternate between different subjects to maintain focus and avoid burnout.",
    "Start with the most difficult material when your mind is fresh.",
    "Before ending a study session, prepare your materials for the next session to make starting easier.",
    "Regularly test yourself instead of just re-reading material - this improves recall.",
    "Connect new information to things you already know to create stronger memory associations.",
    "Get enough sleep - your brain consolidates memories during deep sleep.",
    "Use different colored pens for different subjects or topics to improve visual memory.",
    "Study in short, focused sessions rather than long marathons.",
    "Teach the material to someone else to identify gaps in your understanding.",
    "Take handwritten notes - research shows this improves retention compared to typing.",
    "Create flashcards for key concepts and review them regularly.",
    "Try the Feynman Technique: Explain complex concepts in simple terms to master them.",
    "Listen to instrumental music (no lyrics) while studying to improve focus.",
    "Take a short walk before studying to increase alertness and focus.",
    "Review your notes within 24 hours of taking them to strengthen memory.",
    "Use mnemonic devices to remember lists or sequences of information."
  ];

  const getToken = () => {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))
      ?.split('=')[1];
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeStr) => {
    if (typeof timeStr === 'string' && timeStr.includes(':')) {
      const [hours, minutes] = timeStr.split(':');
      return `${hours}:${minutes}`;
    }
    return new Date(timeStr).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  const formatDateToDbString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTimeDifference = (date) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    const sessionDate = new Date(date);
    sessionDate.setHours(0, 0, 0, 0);
    
    const diffMs = sessionDate - now;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays > 1 && diffDays < 7) return `In ${diffDays} days`;
    return formatDate(date);
  };

  const selectRandomTips = (count) => {
    let selected = [];
    let availableTips = [...studyTips];
    
    for (let i = 0; i < count && availableTips.length > 0; i++) {
      const randomIndex = Math.floor(Math.random() * availableTips.length);
      selected.push(availableTips[randomIndex]);
      availableTips.splice(randomIndex, 1);
    }
    
    return selected;
  };

  // Load profile information
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = getToken();
        if (!token) {
          setStudentName("Anwar");
          return;
        }

        const response = await fetch(`${apiUrl}/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const nameParts = data.name.split(' ');
          setStudentName(nameParts[0]); 
        } else {
          console.error('Failed to fetch profile');
          setStudentName("Student");
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setStudentName("Student"); 
      }
    };

    fetchProfile();
  }, [apiUrl]);

  // Load calendar sessions
  useEffect(() => {
    const fetchCalendarSessions = async () => {
      try {
        const token = getToken();
        if (!token) {
          return;
        }

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;

        const response = await fetch(`${apiUrl}/sessions/calendar?year=${year}&month=${month}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          const validSessions = data.filter(session => 
            session.session_status === 'Pending' || session.session_status === 'Completed'
          );
          
          setUpcomingSessions(validSessions);
        } else {
          console.error("Failed to fetch calendar sessions");
        }
      } catch (error) {
        console.error("Error fetching calendar sessions:", error);
      }
    };

    fetchCalendarSessions();
  }, [apiUrl, currentDate]);

  // Load sessions for selected date
  useEffect(() => {
    const fetchSessionsForDate = async () => {
      try {
        const token = getToken();
        if (!token) {
          return;
        }

        const formattedDate = formatDateToDbString(selectedDate);
        
        const response = await fetch(`${apiUrl}/sessions/calendar/date/${formattedDate}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          const validSessions = data.filter(session => 
            session.session_status === 'Pending' || session.session_status === 'Completed'
          );
          setSessionsByDate(validSessions);
        } else {
          const selectedDbDateStr = formatDateToDbString(selectedDate);
          const matchingSessions = upcomingSessions.filter(session => 
            session.session_date === selectedDbDateStr
          );
          
          setSessionsByDate(matchingSessions);
        }
      } catch (error) {
        console.error("Error fetching sessions for date:", error);
        const selectedDbDateStr = formatDateToDbString(selectedDate);
        const matchingSessions = upcomingSessions.filter(session => 
          session.session_date === selectedDbDateStr
        );
        
        setSessionsByDate(matchingSessions);
      }
    };

    fetchSessionsForDate();
  }, [apiUrl, selectedDate, upcomingSessions]);

  // Load study data and set loading to false
  useEffect(() => {
    const fetchStudyData = async () => {
      try {
        const token = getToken();
        if (!token) {
          setProgress(65);
          setGoals([
            { id: 1, subject: "Mathematics", description: "Complete algebra chapter", completed: true },
            { id: 2, subject: "Physics", description: "Review wave mechanics", completed: false },
            { id: 3, subject: "Chemistry", description: "Study organic compounds", completed: false }
          ]);
        } else {
          const progressResponse = await fetch(`${apiUrl}/study-planner/progress`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (progressResponse.ok) {
            const progressData = await progressResponse.json();
            setProgress(parseFloat(progressData.progress) || 0);
          }

          const goalsResponse = await fetch(`${apiUrl}/study-planner`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (goalsResponse.ok) {
            const goalsData = await goalsResponse.json();
            setGoals(goalsData);
          }
        }
      } catch (error) {
        console.error("Error fetching study data:", error);
      } finally {
        // Always set loading to false, regardless of outcome
        setLoading(false);
      }
    };

    fetchStudyData();
  }, [apiUrl]);

  useEffect(() => {
    const filteredSessions = upcomingSessions
      .filter(session => new Date(session.session_date) >= new Date())
      .sort((a, b) => new Date(a.session_date) - new Date(b.session_date))
      .slice(0, 3);
    
    setDisplayedSessions(filteredSessions);
    
    const tipCount = Math.min(6, 3 + (3 - filteredSessions.length));
    
    const randomTip = studyTips[Math.floor(Math.random() * studyTips.length)];
    setStudyTip(randomTip);
    
    setRandomStudyTips(selectRandomTips(tipCount));
  }, [upcomingSessions]);

  const generateCalendarDays = () => {
    const daysInMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    ).getDate();
    
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    ).getDay();
    
    const days = [];
    
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push({ day: "", empty: true });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      
      const dateDbFormat = formatDateToDbString(date);
      
      const hasSession = upcomingSessions.some(session => 
        session.session_date === dateDbFormat
      );
      
      const today = new Date();
      const isToday = (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
      
      const isSelected = (
        date.getDate() === selectedDate.getDate() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getFullYear() === selectedDate.getFullYear()
      );
      
      days.push({ 
        day: i, 
        date, 
        hasSession, 
        isToday,
        isSelected
      });
    }
    
    return days;
  };

  const handleDayClick = (date) => {
    setSelectedDate(date);
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const refreshStudyTips = () => {
    setRandomStudyTips(selectRandomTips(randomStudyTips.length));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
        <Loader className="h-10 w-10 text-indigo-500 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading your dashboard</h2>
        <p className="text-gray-500">Please wait while we prepare your personal learning space</p>
      </div>
    );
  }

  const WelcomeCard = () => (
    <div className="bg-gradient-to-r from-indigo-600 to-blue-500 rounded-xl shadow-lg mb-8 overflow-hidden">
      <div className="p-8">
        <h2 className="text-4xl font-bold text-white mb-3">
          Salaam, {studentName}!
        </h2>
        <div className="flex items-center mb-2">
          <Brain className="h-5 w-5 text-blue-100 mr-2" />
          <h3 className="text-lg font-semibold text-white">Tip of the Day</h3>
        </div>
        <p className="text-blue-100 italic max-w-3xl">{studyTip}</p>
      </div>
      <div className="bg-blue-700 bg-opacity-30 px-8 py-3">
        <div className="text-white">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>
    </div>
  );

  const CalendarComponent = () => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Academic Calendar</h3>
          <div className="flex items-center space-x-2">
            <button 
              onClick={previousMonth}
              className="p-1 rounded-full hover:bg-gray-100"
            >
              <ChevronRight className="h-4 w-4 text-gray-600 transform rotate-180" />
            </button>
            <span className="text-md font-medium">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button 
              onClick={nextMonth}
              className="p-1 rounded-full hover:bg-gray-100"
            >
              <ChevronRight className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => (
            <div key={index} className="text-center text-xs font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {generateCalendarDays().map((day, index) => (
            <div 
              key={index} 
              className={`h-8 flex items-center justify-center relative
                ${day.empty ? "" : "cursor-pointer hover:bg-gray-100 rounded-full"}
                ${day.isToday ? "bg-blue-100" : ""}
                ${day.isSelected ? "bg-blue-500 text-white" : ""}
              `}
              onClick={() => day.day && handleDayClick(day.date)}
            >
              <span className={`text-xs ${day.isSelected ? "font-bold" : ""}`}>
                {day.day}
              </span>
              {day.hasSession && !day.isSelected && (
                <span className="absolute bottom-1 h-1 w-1 bg-blue-500 rounded-full"></span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-200">
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">
            Sessions for {selectedDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h4>
          
          <div className="space-y-3">
            {sessionsByDate.length > 0 ? (
              sessionsByDate.map((session, index) => (
                <div key={index} className="flex items-center p-2 bg-blue-50 rounded-lg">
                  <div className="bg-blue-100 rounded-full p-2 mr-3">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h5 className="font-semibold text-sm">{session.subject}</h5>
                    <p className="text-xs text-gray-600">
                      {formatTime(session.session_time)} with {session.tutor_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Status: <span className={session.session_status === 'Pending' ? 'text-yellow-600' : 'text-green-600'}>
                        {session.session_status}
                      </span>
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-3 text-sm">No sessions scheduled for this day</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const UpcomingSessionsComponent = () => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Upcoming Sessions</h3>
          
        <div className="space-y-4">
          {displayedSessions.length > 0 ? (
            displayedSessions.map((session, index) => {
              const sessionDateTime = new Date(session.session_date);
              const [hours, minutes] = session.session_time.split(':');
              sessionDateTime.setHours(parseInt(hours), parseInt(minutes));
              
              return (
                <div key={index} className="flex items-start bg-white border border-gray-200 rounded-lg p-4">
                  <div className="bg-indigo-100 rounded-xl p-3 mr-4">
                    <BookOpen className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h4 className="font-semibold">{session.subject}</h4>
                      <span className="text-sm text-indigo-600 font-medium">
                        {getTimeDifference(sessionDateTime)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {formatDate(sessionDateTime)} at {formatTime(session.session_time)}
                    </p>
                    <p className="text-sm mt-2">
                      <span className="font-medium">Tutor:</span> {session.tutor_name}
                    </p>
                    <div className="flex justify-between mt-1">
                      <p className="text-sm text-gray-500">
                        <span className="font-medium">Duration:</span> {session.duration} minutes
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <p className="text-gray-500">No upcoming sessions scheduled</p>
              <p className="text-gray-400 text-sm mt-2">Your scheduled sessions will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const ProgressComponent = () => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Study Progress</h3>
        
        <div className="flex justify-center mb-6">
          <ProgressRing progress={progress} />
        </div>
        
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-700">Your Goals</h4>
          
          {goals.slice(0, 3).map((goal, index) => (
            <div 
              key={index} 
              className={`p-3 rounded-lg flex items-center justify-between ${
                goal.completed ? 'bg-green-50' : 'bg-amber-50'
              }`}
            >
              <span className={goal.completed ? 'line-through text-gray-500' : ''}>
                {goal.subject}: {goal.description}
              </span>
              {goal.completed && (
                <span className="bg-green-500 rounded-full p-1">
                  <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const StudyTipsComponent = () => {
    const noSessionsMessage = displayedSessions.length === 0;
    const studyTipsMinHeight = noSessionsMessage ? "min-h-48" : `min-h-${displayedSessions.length * 32}`;
    
    return (
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Study Tips</h3>
            <button 
              onClick={refreshStudyTips}
              className="text-blue-500 hover:text-blue-700 flex items-center text-sm"
            >
              <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>
          
          <div className={`space-y-4 ${studyTipsMinHeight}`}>
            {randomStudyTips.map((tip, index) => (
              <div key={index} className="p-3 bg-yellow-50 rounded-lg flex">
                <div className="flex-shrink-0 mr-3">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                </div>
                <p className="text-sm text-gray-700">{tip}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-indigo-50 rounded-lg text-center">
            <p className="text-gray-700">
              Remember: <span className="font-bold text-indigo-700">Consistency</span> is more important than intensity!
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <main className="container mx-auto px-6 py-8">
        <WelcomeCard />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <CalendarComponent />
            <UpcomingSessionsComponent />
          </div>

          <div className="space-y-8">
            <ProgressComponent />
            <StudyTipsComponent />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;