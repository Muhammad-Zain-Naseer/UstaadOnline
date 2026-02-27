import React, { useState, useEffect } from "react";
import Sidebar from "./sidebar";
import EducationForm from "./education";
import SubjectOffering from "./subjectsOfferings";
import TutorDashboard from "./TutorDashboard";
import TutorSessions from './TutorSessions';
import Messages from "../combineFiles/Messages";
import Profile from "../combineFiles/profile";

const ProfileIncompleteMessage = ({ missingSection, onSetupClick }) => (
  <div className="flex flex-col items-center justify-center h-full bg-white p-8 rounded-lg shadow-md">
    <div className="bg-amber-100 border-l-4 border-amber-500 p-4 mb-6 w-full">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-amber-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-amber-700">
            Complete your profile to access this section
          </p>
        </div>
      </div>
    </div>

    <h2 className="text-xl font-semibold mb-4 text-center">Profile Setup Required</h2>
    <p className="text-gray-600 mb-6 text-center">
      Before you can access this section, you need to complete your {missingSection} information.
    </p>

    <div className="w-full max-w-md bg-gray-50 p-4 rounded-lg border border-gray-200">
      <h3 className="font-medium text-gray-800 mb-2">To complete your profile:</h3>
      <ol className="list-decimal pl-5 space-y-2">
        <li className="text-gray-600">Go to the <span className="font-medium text-blue-600">Education</span> tab and enter your educational background</li>
        <li className="text-gray-600">Go to the <span className="font-medium text-blue-600">Subject Offering</span> tab and set up your teaching subjects</li>
      </ol>
    </div>

    <button
      onClick={onSetupClick}
      className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 transition-colors"
    >
      Start Profile Setup
    </button>
  </div>
);

const SetupGuideOverlay = ({ onClose, isEducationComplete, isSubjectsComplete, onNavigateToTab }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl w-full mx-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to UstaadOnline!</h2>

      <p className="text-gray-600 mb-6">
        To start teaching and unlock all platform features, please complete your tutor profile setup.
        This will make your profile visible to students and allow you to receive booking requests.
      </p>

      <div className="space-y-4 mb-6">
        <div className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isEducationComplete ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
            {isEducationComplete ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <span>1</span>
            )}
          </div>
          <div className="ml-3 flex-1">
            <h3 className="font-medium text-gray-800">Add Education Details</h3>
            <p className="text-sm text-gray-500">Share your academic background and certifications</p>
          </div>
          <button
            onClick={() => onNavigateToTab('education')}
            className={`px-4 py-2 rounded transition-colors ${isEducationComplete ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
          >
            {isEducationComplete ? 'Completed' : 'Start'}
          </button>
        </div>

        <div className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isSubjectsComplete ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
            {isSubjectsComplete ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <span>2</span>
            )}
          </div>
          <div className="ml-3 flex-1">
            <h3 className="font-medium text-gray-800">Set Up Subject Offerings</h3>
            <p className="text-sm text-gray-500">Choose subjects, set rates, and define availability</p>
          </div>
          <button
            onClick={() => isEducationComplete ? onNavigateToTab('SubjectOffering') : onNavigateToTab('education')}
            className={`px-4 py-2 rounded ${isSubjectsComplete
              ? 'bg-gray-100 text-gray-600'
              : isEducationComplete
                ? 'bg-blue-600 text-white'
                : 'bg-amber-500 text-white hover:bg-amber-600'
              }`}
          >
            {isSubjectsComplete ? 'Completed' : isEducationComplete ? 'Start' : 'Complete Education First'}
          </button>

        </div>
      </div>

      <div className="flex justify-end space-x-3">
        <button
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Remind Me Later
        </button>
        {isEducationComplete && isSubjectsComplete && (
          <button
            onClick={onClose}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            All Set! Continue to Dashboard
          </button>
        )}
      </div>
    </div>
  </div>
);

const TutorPanel = () => {
  const [profileStatus, setProfileStatus] = useState({
    educationComplete: false,
    subjectsComplete: false,
    loading: true
  });
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
  };
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const checkProfileCompletion = async () => {
      try {
        const token = getCookie('token');
        if (!token) {
          console.error('No authentication token found');
          return;
        }

        const educationResponse = await fetch(`${API_BASE_URL}/education`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const profileResponse = await fetch(`${API_BASE_URL}/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          const tutorId = profileData.user_id;

          const slotsResponse = await fetch(`${API_BASE_URL}/tutorSlots/${tutorId}`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (educationResponse.ok) {
            const educationData = await educationResponse.json();
            const hasEducation = educationData &&
              educationData.educationEntries &&
              educationData.educationEntries.length > 0;

            let hasSubjects = false;
            if (slotsResponse.ok) {
              const slotsData = await slotsResponse.json();
              hasSubjects = slotsData && slotsData.length > 0;
            }

            setProfileStatus({
              educationComplete: hasEducation,
              subjectsComplete: hasSubjects,
              loading: false
            });

            if ((!hasEducation || !hasSubjects) && activeTab === "dashboard") {
              const setupGuideShown = localStorage.getItem('setupGuideShown');
              if (!setupGuideShown) {
                setShowSetupGuide(true);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error checking profile completion:', error);
        setProfileStatus({
          educationComplete: false,
          subjectsComplete: false,
          loading: false
        });
      }
    };

    checkProfileCompletion();
  }, [activeTab]);

  const unrestrictedTabs = ['dashboard', 'education', 'SubjectOffering', 'profile'];
  const isProfileComplete = profileStatus.educationComplete && profileStatus.subjectsComplete;
  const isCurrentTabRestricted = !unrestrictedTabs.includes(activeTab) && !isProfileComplete;

  const navigateToSetupTab = (tabName) => {
    setActiveTab(tabName);
    const event = new CustomEvent('changeTab', { detail: { tab: tabName } });
    window.dispatchEvent(event);

    setShowSetupGuide(false);
  };

  const contentComponents = {
    dashboard: () => (
      <div>
        <TutorDashboard />
        {!isProfileComplete && (
          <div className="mt-6 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Complete Your Profile Setup</h2>
            <p className="text-gray-600 mb-4">
              Please complete your profile to unlock all features and start receiving bookings from students.
            </p>

            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={() => navigateToSetupTab('education')}
                className={`px-4 py-3 rounded-md flex items-center justify-center ${profileStatus.educationComplete
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
              >
                {profileStatus.educationComplete ? (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Education Details Complete
                  </>
                ) : (
                  'Add Education Details'
                )}
              </button>

              <button
                onClick={() => navigateToSetupTab('SubjectOffering')}
                className={`px-4 py-3 rounded-md flex items-center justify-center ${profileStatus.subjectsComplete
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : profileStatus.educationComplete
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-100 text-gray-500 cursor-not-allowed'
                  }`}
                disabled={!profileStatus.educationComplete}
              >
                {profileStatus.subjectsComplete ? (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Subject Offerings Complete
                  </>
                ) : (
                  'Set Up Subject Offerings'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    ),
    mySessions: () => isProfileComplete ?
      <TutorSessions /> :
      <ProfileIncompleteMessage
        missingSection="education and subject offerings"
        onSetupClick={() => navigateToSetupTab('education')}
      />,
    messages: () => isProfileComplete ?
      <Messages /> :
      <ProfileIncompleteMessage
        missingSection="education and subject offerings"
        onSetupClick={() => navigateToSetupTab('education')}
      />,
    education: () => <EducationForm />,
    SubjectOffering: () => <SubjectOffering />,
    profile: () => <Profile />,
  };

  const isTabDisabled = (tabName) => {
    if (profileStatus.loading) return false;
    if (unrestrictedTabs.includes(tabName)) return false;
    return !isProfileComplete;
  };

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
  };

  return (
    <>
      {profileStatus.loading ? (
        <div className="flex justify-center items-center h-16">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        !isProfileComplete && !unrestrictedTabs.includes(activeTab) && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Your profile is incomplete. Please complete your{" "}
                  {!profileStatus.educationComplete && <span className="font-bold">Education</span>}
                  {!profileStatus.educationComplete && !profileStatus.subjectsComplete && " and "}
                  {!profileStatus.subjectsComplete && <span className="font-bold">Subject Offerings</span>}
                  {" to access all features."}
                </p>
              </div>
            </div>
          </div>
        )
      )}

      <Sidebar
        defaultTab={activeTab}
        contentComponents={contentComponents}
        isTabDisabled={isTabDisabled}
        onTabChange={handleTabChange}
      />

      {showSetupGuide && !profileStatus.loading && (
        <SetupGuideOverlay
          onClose={() => setShowSetupGuide(false)}
          isEducationComplete={profileStatus.educationComplete}
          isSubjectsComplete={profileStatus.subjectsComplete}
          onNavigateToTab={navigateToSetupTab}
        />
      )}
    </>
  );
};

export default TutorPanel;