import React from "react";
import { 
  FaHome, 
  FaChalkboardTeacher, 
  FaCalendarAlt, 
  FaRegClock, 
  FaComments, 
  FaUser, 
  FaMoneyBillWave 
} from "react-icons/fa";
import "./sidebar.css"; 

const Sidebar = ({ activeTab, setActiveTab }) => {

  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: <FaHome size={20} /> },
    { key: "findTutors", label: "Find Tutors", icon: <FaChalkboardTeacher size={20} /> },
    { key: "mySessions", label: "My Sessions", icon: <FaCalendarAlt size={20} /> },
    { key: "studyPlanner", label: "Study Planner", icon: <FaRegClock size={20} /> },
    { key: "messages", label: "Messages", icon: <FaComments size={20} /> },
    { key: "payments", label: "Payments", icon: <FaMoneyBillWave size={20} /> } ,
    { key: "profile", label: "Profile", icon: <FaUser size={20} /> }
  ];

  return (
    <div className="student-sidebar w-63 h-screen bg-white text-black p-5 fixed left-0 top-0 shadow-lg">
      <div className="student-sidebar-title text-xl font-bold text-blue-700 mb-6 text-center">UstaadOnline</div>
      <nav>
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.key}>
              <button
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center gap-3 px-6 py-3 rounded-lg text-lg w-full text-left ${
                  activeTab === item.key ? "bg-blue-200 text-blue-600" : "hover:bg-blue-100"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;