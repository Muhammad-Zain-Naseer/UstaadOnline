import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from "./Sidebar";
import FindTutors from "./FindTutors/FindTutors";
import StudyPlanner from "./StudyPlanner/StudyPlanner";
import Messages from "../combineFiles/Messages";
import Profile from "../combineFiles/profile";
import Dashboard from './DashBoard/dashboard';
import MySessions from "./MySessions/MySessions";
import PaymentCards from "./PaymentCards/PaymentCards";

const StudentPanel = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
 
  const getTabFromUrl = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('tab') || "dashboard";
  };

  
  const getUserIdFromUrl = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('user_id');
  };

  
  const [activeTab, setActiveTab] = useState(getTabFromUrl());
  const [userId, setUserId] = useState(getUserIdFromUrl());

  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    
    
    const searchParams = new URLSearchParams();
    searchParams.set('tab', tab);
    
    
    if (tab === 'messages' && userId) {
      searchParams.set('user_id', userId);
    }
    
    
    navigate({
      pathname: location.pathname,
      search: searchParams.toString()
    }, { replace: true }); 
  };

  
  useEffect(() => {
    const tabFromUrl = getTabFromUrl();
    const userIdFromUrl = getUserIdFromUrl();
    
    if (tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
    
    if (userIdFromUrl !== userId) {
      setUserId(userIdFromUrl);
    }
  }, [location.search]);

  const renderActiveTabContent = (activeTab) => {
    switch (activeTab) {
      case "profile":
        return <Profile />;
      case "dashboard":
        return <Dashboard />;
      case "findTutors":
        return <FindTutors />;
      case "mySessions":
        return <MySessions  />; 
      case "studyPlanner":
        return <StudyPlanner />;
      case "messages":
        return <Messages userId={userId} />;
      case "payments": 
        return <PaymentCards />;
      default:
        return <Dashboard setActiveTab={handleTabChange} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
      />  
      
      <div className="ml-64 w-full p-5 bg-gray-100">
        {renderActiveTabContent(activeTab)}
      </div>
    </div>
  );
};

export default StudentPanel;