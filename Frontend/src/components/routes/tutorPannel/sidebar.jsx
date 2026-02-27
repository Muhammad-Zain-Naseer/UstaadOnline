
import React, { useState, useEffect } from "react";
import { LayoutDashboard, Calendar, MessageSquare, User, BookOpen, Award } from "lucide-react";

const useActiveTab = (defaultTab = "dashboard") => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const renderActiveTabContent = (components) => {
    return components[activeTab] ? components[activeTab]() : null;
  };

  return { activeTab, setActiveTab, renderActiveTabContent };
};

const Sidebar = ({
  defaultTab = "dashboard",
  contentComponents,
  isTabDisabled,
  onTabChange
}) => {
  const { activeTab, setActiveTab, renderActiveTabContent } = useActiveTab(defaultTab);

  useEffect(() => {
    const handleTabChange = (e) => {
      if (e.detail?.tab) setActiveTab(e.detail.tab);
    };

    window.addEventListener("changeTab", handleTabChange);
    return () => window.removeEventListener("changeTab", handleTabChange);
  }, []);

  const handleTabClick = (tabId) => {
    if (isTabDisabled && isTabDisabled(tabId)) {
      return;
    }

    setActiveTab(tabId);

    if (onTabChange) {
      onTabChange(tabId);
    }
  };

  const menuItems = [
    { id: "dashboard", name: 'Dashboard', icon: <LayoutDashboard size={22} /> },
    { id: "education", name: 'Education', icon: <BookOpen size={22} /> },
    { id: "SubjectOffering", name: 'Subject Offering', icon: <Award size={22} /> },
    { id: "mySessions", name: 'My Sessions', icon: <Calendar size={22} /> },
    { id: "messages", name: 'Messages', icon: <MessageSquare size={22} /> },
    { id: "profile", name: 'Profile', icon: <User size={22} /> },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="h-screen w-64 bg-white shadow-lg border-r border-gray-100 fixed">
        <div className="px-6 py-8">
          <h1 className="text-3xl font-bold text-blue-600 bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">UstaadOnline</h1>
        </div>

        <nav className="mt-4 px-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const isDisabled = isTabDisabled && isTabDisabled(item.id);

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleTabClick(item.id)}
                    className={`flex items-center w-full px-4 py-3 rounded-lg transition-all duration-200 
                      ${activeTab === item.id
                        ? 'bg-blue-100 text-blue-600 font-medium shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50'
                      }
                      ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={isDisabled}
                  >
                    <span className="mr-3 text-current">{item.icon}</span>
                    <span className="text-base">{item.name}</span>

                    {activeTab === item.id && (
                      <span className="ml-auto w-1.5 h-5 rounded-full bg-blue-600"></span>
                    )}

                    {isDisabled && (
                      <svg
                        className="w-4 h-4 ml-auto text-gray-400"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="ml-64 w-full p-6">
        {renderActiveTabContent(contentComponents)}
      </div>
    </div>
  );
};

export default Sidebar;
export { useActiveTab };