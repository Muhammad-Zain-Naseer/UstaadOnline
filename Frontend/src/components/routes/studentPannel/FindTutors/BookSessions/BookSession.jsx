import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
};

const getPakistanDateTime = () => {
  const now = new Date();
  const pakistanTime = new Date(now.getTime() + (5 * 60 * 60 * 1000));
  return pakistanTime;
};

const getNextWeekdayDateInPakistan = (weekday) => {
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const pakistanToday = getPakistanDateTime();
  const todayIndex = pakistanToday.getDay();
  const targetIndex = weekdays.indexOf(weekday);

  let daysToAdd = targetIndex - todayIndex;
  if (daysToAdd <= 0) daysToAdd += 7;

  const nextDate = new Date(pakistanToday);
  nextDate.setDate(pakistanToday.getDate() + daysToAdd);
  return nextDate;
};

const formatDateToYYYYMMDD = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const convertTo12HourFormat = (time24h) => {
  if (!time24h) return '';

  const [hours, minutes] = time24h.split(':');
  let hour = parseInt(hours, 10);
  const period = hour >= 12 ? 'PM' : 'AM';

  if (hour === 0) hour = 12;
  else if (hour > 12) hour -= 12;

  return `${hour}:${minutes} ${period}`;
};

const StatusNotification = ({ status }) => {
  if (!status.isSubmitted) return null;

  return (
    <div className={`mb-6 p-6 rounded-lg shadow-md ${
      status.success
        ? 'bg-white border-l-4 border-green-500'
        : 'bg-white border-l-4 border-red-500'
    }`}>
      <div className="flex items-center">
        {status.success ? (
          <div className="flex-shrink-0">
            <svg className="h-8 w-8 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
        ) : (
          <div className="flex-shrink-0">
            <svg className="h-8 w-8 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
        )}
        <div className="ml-4">
          <h3 className={`text-lg font-medium ${status.success ? 'text-green-800' : 'text-red-800'}`}>
            {status.success ? 'Booking Request Sent' : 'Booking Request Failed'}
          </h3>
          <p className="mt-1 text-base text-gray-600">{status.message}</p>
        </div>
      </div>
    </div>
  );
};

const SubjectSelector = ({ subjects, selectedSubject, onSelect, isLoading }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-5 text-gray-800 border-b pb-3">Select a Subject</h2>
      <div className="flex flex-wrap gap-3 mb-6">
        {isLoading ? (
          <p className="text-gray-600 italic text-lg">Loading subjects...</p>
        ) : subjects.length > 0 ? (
          subjects.map((subject) => (
            <button
              key={subject}
              onClick={() => onSelect(subject)}
              className={`px-5 py-2.5 rounded-md transition-colors duration-200 text-lg font-medium ${
                selectedSubject === subject
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {subject}
            </button>
          ))
        ) : (
          <p className="text-gray-600 italic text-lg">No subjects available</p>
        )}
      </div>
    </div>
  );
};

const WeeksSelector = ({ weeks, onChange, onAdjust }) => {
  return (
    <div className="mb-6">
      <label htmlFor="weeks" className="block text-lg font-medium mb-2 text-gray-700">Number of Weeks</label>
      <div className="flex items-center">
        <button
          onClick={() => onAdjust(-1)}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-4 rounded-l-md text-xl font-bold"
        >
          −
        </button>
        <input
          type="number"
          id="weeks"
          value={weeks}
          onChange={onChange}
          className="p-3 w-24 text-center border-y border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-lg"
          min="1"
        />
        <button
          onClick={() => onAdjust(1)}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-4 rounded-r-md text-xl font-bold"
        >
          +
        </button>
      </div>
    </div>
  );
};

const SlotItem = ({ slot, isSelected, onSelect }) => {
  return (
    <div
      className={`border p-5 rounded-lg mb-4 cursor-pointer transition-all duration-200 hover:bg-blue-50 hover:shadow-md ${
        isSelected ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-200'
      }`}
      onClick={() => onSelect(slot)}
    >
      <p className="font-semibold text-gray-800 text-xl mb-3">{slot.subject}</p>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
          </svg>
          <p className="text-gray-700 font-medium text-lg">{slot.weekday} ({slot.session_date})</p>
        </div>
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V5z" clipRule="evenodd" />
          </svg>
          <p className="text-gray-700 font-medium text-lg">{slot.formatted_time}</p>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 9a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V5z" clipRule="evenodd" />
          </svg>
          <p className="text-gray-700 font-medium text-lg">{slot.duration} min</p>
        </div>
        <p className="text-blue-700 font-semibold text-xl">Rs {slot.price || 0}</p>
      </div>
    </div>
  );
};

const AvailableSlots = ({ subject, slots, selectedSlot, onSlotSelect, isLoading }) => {
  if (!subject) return null;
  
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Available Slots for {subject}
      </h3>
      <div className="max-h-96 overflow-y-auto pr-2">
        {isLoading ? (
          <p className="text-gray-600 py-4 text-center italic text-lg">Loading available slots...</p>
        ) : slots.length > 0 ? (
          slots.map((slot, index) => (
            <SlotItem 
              key={index}
              slot={slot}
              isSelected={selectedSlot?.availability_id === slot.availability_id}
              onSelect={onSlotSelect}
            />
          ))
        ) : (
          <p className="text-gray-600 py-4 text-center italic text-lg">No available slots found.</p>
        )}
      </div>
    </div>
  );
};

const BookingReceipt = ({ session, weeks, isLoading, bookingStatus, onBooking }) => {
  const hasSessionDetails = session?.weekday && session?.time && session?.duration > 0;
  
  return (
    <div className="w-full md:w-96 bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="bg-blue-600 text-white p-4">
        <h3 className="text-2xl font-bold text-center">Booking Receipt</h3>
      </div>

      <div className="p-6 border-b border-dashed border-gray-300">
        {hasSessionDetails ? (
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600 text-lg">Subject:</span>
              <span className="font-medium text-gray-800 text-lg">{session.subject}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-lg">Date:</span>
              <span className="font-medium text-gray-800 text-lg">{session.session_date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-lg">Weekday:</span>
              <span className="font-medium text-gray-800 text-lg">{session.weekday}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-lg">Time:</span>
              <span className="font-medium text-gray-800 text-lg">{session.formatted_time}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-lg">Duration:</span>
              <span className="font-medium text-gray-800 text-lg">{session.duration} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 text-lg">Cost per Session:</span>
              <span className="font-medium text-gray-800 text-lg">Rs {session.price}</span>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-gray-500 italic text-lg">No session selected</p>
            <p className="text-gray-500 text-base mt-2">Select a subject and time slot to continue</p>
          </div>
        )}
      </div>

      {hasSessionDetails && (
        <>
          <div className="p-6 bg-blue-50">
            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total ({weeks} week{weeks > 1 ? 's' : ''}):</span>
              <span className="text-blue-700">Rs {session.price * weeks}</span>
            </div>
          </div>

          <div className="p-6">
            <button
              onClick={onBooking}
              disabled={isLoading || (bookingStatus.isSubmitted && bookingStatus.success)}
              className={`w-full font-medium py-4 rounded-md transition-colors duration-200 flex items-center justify-center shadow-md hover:shadow-lg text-lg 
                ${isLoading 
                  ? 'bg-gray-400 text-white cursor-wait'
                  : bookingStatus.isSubmitted && bookingStatus.success
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white'}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : bookingStatus.isSubmitted && bookingStatus.success ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Request Sent
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Confirm Booking
                </>
              )}
            </button>
            <p className="text-center text-gray-500 text-base mt-3">
              {bookingStatus.isSubmitted && bookingStatus.success
                ? "A confirmation email will be sent to you once your request gets approved by the tutor"
                : "Your request will be forwarded to the Tutor once you confirm"}
            </p>
          </div>
        </>
      )}
    </div>
  );
};


const BookSession = () => {
  const navigate = useNavigate();
  const { tutorId } = useParams();
  const [selectedSession, setSelectedSession] = useState(null);
  const [weeks, setWeeks] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookingStatus, setBookingStatus] = useState({ isSubmitted: false, message: '', success: false });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubjectsLoading, setIsSubjectsLoading] = useState(true);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = getCookie('token');
    if (token) {
      setIsAuthenticated(true);
    } else {
      console.warn('User not authenticated');
      setBookingStatus({
        isSubmitted: true,
        message: 'Please log in to book sessions.',
        success: false
      });
    }
  }, []);

  useEffect(() => {
    if (tutorId) {
      setIsSubjectsLoading(true);
      fetch(`${API_URL}/sessions/tutor/${tutorId}/subjects`)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`HTTP error! Status: ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          setSubjects(Array.isArray(data) ? data : []);
          setIsSubjectsLoading(false);
        })
        .catch((err) => {
          console.error('Failed to fetch subjects:', err);
          setIsSubjectsLoading(false);
        });
    }
  }, [tutorId]);

  const fetchAvailableSlots = (tutorId, subjectName) => {
    if (!subjectName || !tutorId) return;

    setIsSlotsLoading(true);
    fetch(`${API_URL}/sessions/available-slots/${tutorId}/${subjectName}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          console.warn("Expected an array of slots from server, got:", data);
          setAvailableSlots([]);
        } else {
          const slotsWithSubject = data.map((slot) => {
            const timeFormat = convertTo12HourFormat(slot.start_time);
            const nextDate = getNextWeekdayDateInPakistan(slot.weekday);
            const formattedDate = formatDateToYYYYMMDD(nextDate);

            return {
              ...slot,
              subject: subjectName,
              formatted_time: timeFormat,
              session_date: formattedDate,
              full_date: nextDate
            };
          });
          setAvailableSlots(slotsWithSubject);
        }
        setIsSlotsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch available slots:", err);
        setAvailableSlots([]);
        setIsSlotsLoading(false);
      });
  };

  const handleSubjectSelect = (subject) => {
    setSelectedSession((prevState) => {
      if (prevState?.subject === subject) return null;
      fetchAvailableSlots(tutorId, subject);
      return { subject, weekday: '', time: '', formatted_time: '', duration: 0, price: 0 };
    });
  };

  const handleSlotSelect = (slot) => {
    setSelectedSession((prevState) => ({
      ...prevState,
      availability_id: slot.availability_id,
      weekday: slot.weekday,
      time: slot.start_time,
      formatted_time: slot.formatted_time,
      duration: slot.duration,
      price: slot.price || 0,
      session_date: slot.session_date,
    }));
  };

  const handleWeeksChange = (e) => {
    const value = Number(e.target.value);
    setWeeks(value < 1 ? 1 : value);
  };

  const adjustWeeks = (increment) => {
    setWeeks(prev => Math.max(1, prev + increment));
  };

  const handleBooking = () => {
    if (!isAuthenticated) {
      setBookingStatus({
        isSubmitted: true,
        message: 'Please log in to book sessions.',
        success: false
      });
      return;
    }

    if (!selectedSession || !selectedSession.availability_id) {
      setBookingStatus({
        isSubmitted: true,
        message: 'Please select a valid session before booking.',
        success: false
      });
      return;
    }

    setIsLoading(true);
    
    const token = getCookie('token');
    
    const bookingData = {
      availability_id: selectedSession.availability_id,
      weeks: weeks,
      session_date: selectedSession.session_date,
      timezone: "Asia/Karachi"
    };

    fetch(`${API_URL}/sessions/book-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(bookingData),
    })
      .then(response => {
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Authentication failed. Please log in again.');
          }
          return response.json().then(err => {
            throw new Error(err.message || 'Network response was not ok');
          });
        }
        return response.json();
      })
      .then(data => {
        setBookingStatus({
          isSubmitted: true,
          message: 'Your request has been forwarded to the tutor successfully. Please wait for a maximum of 24 hours for tutor approval.',
          success: true
        });
      })
      .catch(error => {
        console.error('Error booking session:', error);
        setBookingStatus({
          isSubmitted: true,
          message: `Error: ${error.message || 'Could not book the session. Please try again.'}`,
          success: false
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleBackToTutors = () => {
    navigate('/studentPannel?tab=findTutors');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-5xl">
        <div className="mb-6 flex justify-between items-center">
          <button
            onClick={handleBackToTutors}
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium text-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back to Tutors
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Booking a Session</h1>
          <div className="w-32"></div>
        </div>

        <StatusNotification status={bookingStatus} />

        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-1 bg-white p-6 rounded-lg shadow-lg">
            <SubjectSelector 
              subjects={subjects} 
              selectedSubject={selectedSession?.subject} 
              onSelect={handleSubjectSelect}
              isLoading={isSubjectsLoading}
            />

            <WeeksSelector 
              weeks={weeks} 
              onChange={handleWeeksChange} 
              onAdjust={adjustWeeks} 
            />

            {selectedSession && (
              <AvailableSlots 
                subject={selectedSession.subject}
                slots={availableSlots}
                selectedSlot={selectedSession}
                onSlotSelect={handleSlotSelect}
                isLoading={isSlotsLoading}
              />
            )}
          </div>

          <BookingReceipt 
            session={selectedSession}
            weeks={weeks}
            isLoading={isLoading}
            bookingStatus={bookingStatus}
            onBooking={handleBooking}
          />
        </div>
      </div>
    </div>
  );
};

export default BookSession;

