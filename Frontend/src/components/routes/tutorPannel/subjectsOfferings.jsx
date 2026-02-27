import React, { useState, useEffect } from "react";
const apiUrl = import.meta.env.VITE_API_URL;
const SubjectOfferingsForm = () => {
  const [token, setToken] = useState(null);
  const [tutorId, setTutorId] = useState(null);
  const [isEditable, setIsEditable] = useState(false); 
  const [loading, setLoading] = useState(true); 
  const [hasChanges, setHasChanges] = useState(false);
  const [profileFetched, setProfileFetched] = useState(false); 
  
  const [subjectEntries, setSubjectEntries] = useState([
    { 
      subject: "", 
      description: "", 
      sessionRate: "", 
      availableSlots: [
        { day: "Monday", startTime: "", endTime: "", duration: "" }
      ]
    }
  ]);
  const [errors, setErrors] = useState({});

  const daysOfWeek = [
    "Monday", "Tuesday", "Wednesday", "Thursday", 
    "Friday", "Saturday", "Sunday"
  ];

  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  };

  useEffect(() => {
    const cookieToken = getCookie('token');
    setToken(cookieToken);
    
    if (cookieToken) {
      fetchProfile(cookieToken);
    } else {
      setLoading(false); 
      console.error('No authentication token found');
    }
  }, []); 

  const fetchProfile = async (authToken) => {
    if (!authToken) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${apiUrl}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTutorId(data.user_id);
        setProfileFetched(true); 
        
      } else {
        console.error('Failed to fetch profile:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (tutorId !== null && profileFetched && token) {
      fetchTutorSlots(tutorId);
    }
  }, [tutorId, profileFetched, token]); 


  const fetchTutorSlots = async (id) => {
    try {
      setLoading(true);
      
      const response = await fetch(`${apiUrl}/tutorSlots/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data && data.length > 0) {
          const subjectMap = {};
          
          data.forEach(slot => {
            const key = `${slot.subject}_${slot.price}_${slot.description}`;
            if (!subjectMap[key]) {
              subjectMap[key] = {
                subject: slot.subject,
                description: slot.description || "",
                sessionRate: slot.price.toString(),
                availableSlots: []
              };
            }
            
            subjectMap[key].availableSlots.push({
              day: slot.weekday,
              startTime: slot.start_time ? slot.start_time.substring(0, 5) : "", 
              endTime: slot.end_time ? slot.end_time.substring(0, 5) : "", 
              duration: slot.duration ? slot.duration.toString() : ""
            });
          });
          
          const formattedEntries = Object.values(subjectMap);
          if (formattedEntries.length > 0) {
            setSubjectEntries(formattedEntries);
          }
        } else {
          setSubjectEntries([{ 
            subject: "", 
            description: "", 
            sessionRate: "", 
            availableSlots: [
              { day: "Monday", startTime: "", endTime: "", duration: "" }
            ]
          }]);
        }
        setHasChanges(false);
      } else {
        console.error('Failed to fetch tutor slots:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching tutor slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectChange = (index, field, value) => {
    const updatedEntries = [...subjectEntries];
    updatedEntries[index][field] = value;
    setSubjectEntries(updatedEntries);
    setHasChanges(true);
  };

  const handleSlotChange = (subjectIndex, slotIndex, field, value) => {
    const updatedEntries = [...subjectEntries];
    
    if (field === 'startTime' || field === 'endTime') {
      updatedEntries[subjectIndex].availableSlots[slotIndex][field] = value;
      
      const slot = updatedEntries[subjectIndex].availableSlots[slotIndex];
      if (slot.startTime && slot.endTime) {
        try {

          const start = new Date(`2000-01-01T${slot.startTime}`);
          const end = new Date(`2000-01-01T${slot.endTime}`);
          
          let diff = end - start;
          if (diff < 0) {
            diff += 24 * 60 * 60 * 1000; 
          }
          
          const durationMinutes = Math.floor(diff / (1000 * 60));
          updatedEntries[subjectIndex].availableSlots[slotIndex].duration = durationMinutes.toString();
        } catch (error) {
          console.error("Error calculating duration:", error);
        }
      }
    } else {
      updatedEntries[subjectIndex].availableSlots[slotIndex][field] = value;
    }
    
    setSubjectEntries(updatedEntries);
    setHasChanges(true);
  };

  const addSubjectEntry = () => {
    setSubjectEntries([
      ...subjectEntries,
      { 
        subject: "", 
        description: "", 
        sessionRate: "", 
        availableSlots: [
          { day: "Monday", startTime: "", endTime: "", duration: "" }
        ]
      }
    ]);
    setHasChanges(true);
  };

  const removeSubjectEntry = (index) => {
    const updatedEntries = [...subjectEntries];
    updatedEntries.splice(index, 1);
    setSubjectEntries(updatedEntries);
    setHasChanges(true);
  };

  const addTimeSlot = (subjectIndex) => {
    const updatedEntries = [...subjectEntries];
    
    const usedDays = updatedEntries[subjectIndex].availableSlots.map(slot => slot.day);
    const availableDay = daysOfWeek.find(day => !usedDays.includes(day)) || "Monday";
    
    updatedEntries[subjectIndex].availableSlots.push({
      day: availableDay,
      startTime: "",
      endTime: "",
      duration: ""
    });
    
    setSubjectEntries(updatedEntries);
    setHasChanges(true);
  };

  const removeTimeSlot = (subjectIndex, slotIndex) => {
    const updatedEntries = [...subjectEntries];
    updatedEntries[subjectIndex].availableSlots.splice(slotIndex, 1);
    setSubjectEntries(updatedEntries);
    setHasChanges(true);
  };

  const validateForm = () => {
    const newErrors = {};

    subjectEntries.forEach((entry, index) => {
      if (!entry.subject.trim()) {
        newErrors[`subject_${index}`] = "Subject name is required";
      }
      if (!entry.sessionRate.trim()) {
        newErrors[`rate_${index}`] = "Session rate is required";
      } else if (isNaN(entry.sessionRate) || parseFloat(entry.sessionRate) <= 0) {
        newErrors[`rate_${index}`] = "Please enter a valid rate";
      }

      entry.availableSlots.forEach((slot, slotIndex) => {
        if (!slot.startTime) {
          newErrors[`startTime_${index}_${slotIndex}`] = "Start time required";
        }
        if (!slot.endTime) {
          newErrors[`endTime_${index}_${slotIndex}`] = "End time required";
        }
        if (!slot.duration || parseInt(slot.duration) <= 0) {
          newErrors[`duration_${index}_${slotIndex}`] = "Valid duration required";
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    if (!token) {
     
      return;
    }
    
    if (!tutorId) {
      
      return;
    }
    
    if (validateForm()) {
      try {
        setLoading(true);
        
        const formattedData = subjectEntries.flatMap((entry) => {
          return entry.availableSlots.map(slot => ({
            tutor_id: tutorId,
            subject: entry.subject,
            description: entry.description || "",
            price: parseFloat(entry.sessionRate),
            weekday: slot.day,
            start_time: slot.startTime,
            end_time: slot.endTime,
            duration: parseInt(slot.duration, 10),
            isbooked: false
          }));
        });
        
        
        const response = await fetch(`${apiUrl}/tutorSlots`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(formattedData)
        });

        if (response.ok) {
          setIsEditable(false); 
          setHasChanges(false);
          
          fetchTutorSlots(tutorId);
        } else {
          const errorData = await response.json();
          console.error("Failed to save subject offerings:", errorData);
         
        }
      } catch (error) {
        console.error("Error saving subject offerings:", error);
      } finally {
        setLoading(false);
      }
    } else {
      alert("Please fill in all required fields before saving.");
    }
  };

  const toggleEdit = () => {
    if (isEditable && hasChanges) {
      handleSubmit();
    } else if (isEditable) {
      setIsEditable(false);
    } else {
      setIsEditable(true);
    }
  };

  const cancelEditing = () => {
    if (tutorId) {
      fetchTutorSlots(tutorId);
    }
    setIsEditable(false);
  };

  const formatTime = (time) => {
    if (!time) return "";
    try {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours, 10);
      const suffix = hour >= 12 ? "PM" : "AM";
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${suffix}`;
    } catch (error) {
      return time; 
    }
  };

  if (token === null && !loading) {
    return (
      <div className="bg-white rounded-lg p-8 shadow-md max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6">Subject Offerings</h1>
        <p className="text-center text-red-500">
          You need to be logged in to view this page. Please log in first.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-8 shadow-md max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-6">Subject Offerings</h1>
      
  
      <p className="text-sm text-gray-500 mb-4">Tutor ID: {tutorId || "Loading..."}</p>
      
      <div className="flex justify-between mb-4">
        <button
          type="button"
          onClick={toggleEdit}
          disabled={loading || !tutorId}
          className={`py-2 px-4 rounded-md ${
            isEditable 
              ? "bg-blue-600 text-white" 
              : "bg-green-600 text-white"
          } hover:opacity-90 disabled:opacity-50`}
        >
          {loading ? "Loading..." : isEditable ? "Save" : "Edit"}
        </button>
        
        {isEditable && hasChanges && (
          <button
            type="button"
            onClick={cancelEditing}
            disabled={loading}
            className="py-2 px-4 rounded-md bg-gray-500 text-white hover:opacity-90 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>

      {loading && <p className="text-center text-gray-500">Loading data...</p>}

      <form onSubmit={(e) => {
        e.preventDefault();
        if (isEditable) handleSubmit();
      }} className="space-y-5">
        {subjectEntries.map((entry, index) => (
          <div key={index} className="p-5 border border-gray-200 rounded-md mb-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Subject #{index + 1}</h3>
              {subjectEntries.length > 1 && isEditable && (
                <button
                  type="button"
                  onClick={() => removeSubjectEntry(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col">
                <label className="text-gray-600 font-medium mb-1">Subject Name *</label>
                <input
                  type="text"
                  value={entry.subject}
                  onChange={(e) => handleSubjectChange(index, 'subject', e.target.value)}
                  className={`p-2.5 rounded-md border ${errors[`subject_${index}`] ? "border-red-500" : "border-gray-300"} ${!isEditable ? "bg-gray-100" : ""}`}
                  placeholder="Mathematics, Physics, English, etc."
                  disabled={!isEditable}
                />
                {errors[`subject_${index}`] && (
                  <span className="text-red-500 text-xs mt-1">{errors[`subject_${index}`]}</span>
                )}
              </div>
              
              <div className="flex flex-col">
                <label className="text-gray-600 font-medium mb-1">Session Rate (RS) *</label>
                <input
                  type="text"
                  value={entry.sessionRate}
                  onChange={(e) => handleSubjectChange(index, 'sessionRate', e.target.value)}
                  className={`p-2.5 rounded-md border ${errors[`rate_${index}`] ? "border-red-500" : "border-gray-300"} ${!isEditable ? "bg-gray-100" : ""}`}
                  placeholder="1000"
                  disabled={!isEditable}
                />
                {errors[`rate_${index}`] && (
                  <span className="text-red-500 text-xs mt-1">{errors[`rate_${index}`]}</span>
                )}
              </div>
            </div>
            
            <div className="mt-4">
              <label className="text-gray-600 font-medium mb-1">Description</label>
              <textarea
                value={entry.description}
                onChange={(e) => handleSubjectChange(index, 'description', e.target.value)}
                className={`w-full p-2.5 rounded-md border border-gray-300 ${!isEditable ? "bg-gray-100" : ""}`}
                placeholder="Brief description of what you teach in this subject..."
                rows="3"
                disabled={!isEditable}
              />
            </div>

            <div className="mt-6">
              <h4 className="text-md font-semibold mb-2">Availability</h4>
              
              {entry.availableSlots.map((slot, slotIndex) => (
                <div key={slotIndex} className="p-3 border border-gray-200 rounded-md mb-3 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="flex flex-col">
                      <label className="text-gray-600 text-sm mb-1">Day</label>
                      <select
                        value={slot.day}
                        onChange={(e) => handleSlotChange(index, slotIndex, 'day', e.target.value)}
                        className={`p-2 rounded-md border border-gray-300 ${!isEditable ? "bg-gray-100" : ""}`}
                        disabled={!isEditable}
                      >
                        {daysOfWeek.map((day) => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="flex flex-col">
                      <label className="text-gray-600 text-sm mb-1">Start Time</label>
                      <input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) => handleSlotChange(index, slotIndex, 'startTime', e.target.value)}
                        className={`p-2 rounded-md border ${errors[`startTime_${index}_${slotIndex}`] ? "border-red-500" : "border-gray-300"} ${!isEditable ? "bg-gray-100" : ""}`}
                        disabled={!isEditable}
                      />
                      {errors[`startTime_${index}_${slotIndex}`] && (
                        <span className="text-red-500 text-xs mt-1">{errors[`startTime_${index}_${slotIndex}`]}</span>
                      )}
                    </div>
                    
                    <div className="flex flex-col">
                      <label className="text-gray-600 text-sm mb-1">End Time</label>
                      <input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) => handleSlotChange(index, slotIndex, 'endTime', e.target.value)}
                        className={`p-2 rounded-md border ${errors[`endTime_${index}_${slotIndex}`] ? "border-red-500" : "border-gray-300"} ${!isEditable ? "bg-gray-100" : ""}`}
                        disabled={!isEditable}
                      />
                      {errors[`endTime_${index}_${slotIndex}`] && (
                        <span className="text-red-500 text-xs mt-1">{errors[`endTime_${index}_${slotIndex}`]}</span>
                      )}
                    </div>
                    
                    <div className="flex flex-col">
                      <label className="text-gray-600 text-sm mb-1">Duration (mins)</label>
                      <input
                        type="text"
                        value={slot.duration}
                        readOnly
                        className="p-2 rounded-md border border-gray-300 bg-gray-100"
                        placeholder="Auto-calculated"
                      />
                      {errors[`duration_${index}_${slotIndex}`] && (
                        <span className="text-red-500 text-xs mt-1">{errors[`duration_${index}_${slotIndex}`]}</span>
                      )}
                    </div>
                  </div>
                  
                  {entry.availableSlots.length > 1 && isEditable && (
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeTimeSlot(index, slotIndex)}
                        className="text-red-500 text-xs hover:text-red-700"
                      >
                        Remove Slot
                      </button>
                    </div>
                  )}
                </div>
              ))}
              
              {isEditable && (
                <button
                  type="button"
                  onClick={() => addTimeSlot(index)}
                  className="text-blue-600 text-sm hover:text-blue-800 mt-1"
                >
                  + Add Another Time Slot
                </button>
              )}
            </div>
          </div>
        ))}
        
        {isEditable && (
          <button
            type="button"
            onClick={addSubjectEntry}
            className="bg-white text-blue-600 border border-blue-600 py-2 px-4 rounded-md hover:bg-blue-50 transition-colors duration-300"
          >
            + Add Another Subject
          </button>
        )}
      </form>
    </div>
  );
};

export default SubjectOfferingsForm;  