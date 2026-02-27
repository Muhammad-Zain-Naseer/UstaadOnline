import React, { useState, useRef, useEffect } from "react";

const apiUrl = import.meta.env.VITE_API_URL;

function formatTime(date) {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const getCookie = (name) => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
};

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeChats, setActiveChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [message, setMessage] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserName, setCurrentUserName] = useState(""); 
  const [unreadCounts, setUnreadCounts] = useState({});
  const [isMobileView, setIsMobileView] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  
  useEffect(() => {
    if (isMobileView && currentChat) {
      setShowSidebar(false);
    }
  }, [currentChat, isMobileView]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const cookieToken = getCookie('token'); 
        setToken(cookieToken); 
        if (!cookieToken) {
          console.error('No authentication token found');
          return;
        }

        const response = await fetch(`${apiUrl}/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${cookieToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentUserId(data.user_id);
          setCurrentUserName(data.name || "CurrentUser");
        } else {
          console.error('Failed to fetch profile');
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchProfile();
  }, []); 

  useEffect(() => {
    if (currentUserId && token) {
      async function fetchUsers() {
        try {
          const response = await fetch(`${apiUrl}/messages/all-users/${currentUserId}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          const users = await response.json();
          setAllUsers(users);
        } catch (error) {
          console.error('Error fetching users:', error);
          setAllUsers([]);
        }
      }

      fetchUsers();
      fetchAndUpdateAllChats(); 
    }
  }, [currentUserId, token]); 

  
  useEffect(() => {
    if (currentUserId) {
      
      const urlParams = new URLSearchParams(window.location.search);
      const userIdParam = urlParams.get('user_id');
      
      if (userIdParam) {
        
        openChatByUserId(userIdParam);
      }
    }
  }, [currentUserId, allUsers]); 

  
  const openChatByUserId = async (userId) => {
    
    try {
      
      let userName = '';
      const userFound = allUsers.find(user => user.user_id.toString() === userId.toString());
      
      if (userFound) {
        userName = userFound.name;
      } else {
        
        const userResponse = await fetch(`${apiUrl}/messages/user-by-id/${userId}`);
        if (userResponse.ok) {
          const userData = await userResponse.json();
          userName = userData.name;
        } else {
          console.error('User not found');
          return;
        }
      }
      
      
      const user = {
        user_id: userId,
        name: userName
      };
      
      startChat(user);
    } catch (error) {
      console.error('Error opening chat from URL:', error);
    }
  };

  const fetchUnreadCounts = async () => {
    if (!currentUserId) return;
    
    try {
      const response = await fetch(`${apiUrl}/messages/unread-counts/${currentUserId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch unread counts');
      }
      
      const counts = await response.json();
      setUnreadCounts(counts);
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    }
  };

  const fetchAndUpdateAllChats = async () => {
    if (!currentUserId) return;
    
    try {
      
      if (currentChat) {
        try {
          const directChatResponse = await fetch(`${apiUrl}/messages/chats/${currentUserId}/${currentChat.pair_id}`);
          
          if (directChatResponse.ok) {
            const chatData = await directChatResponse.json();
            
            if (chatData.length > 0) {
              const chat = chatData[0];
              
              
              const chatHistory = typeof chat.chat_history === 'string' 
                ? JSON.parse(chat.chat_history) 
                : chat.chat_history;
              
              const updatedChat = {
                self_id: currentUserId,
                self_name: currentUserName,
                pair_id: currentChat.pair_id,
                pair_name: currentChat.pair_name,
                self_chat_list: chatHistory.self_chat_list || [],
                pair_chat_list: chatHistory.pair_chat_list || [],
                lastMessageTime: chat.timestamp
              };
              
              
              if (updatedChat.pair_chat_list.length > currentChat.pair_chat_list.length) {
                setCurrentChat({...updatedChat});
                
                await markMessagesAsRead(currentChat.pair_id);
              }
            }
          }
        } catch (error) {
          console.error("Error refreshing current chat:", error);
        }
      }
      
      
      const response = await fetch(`${apiUrl}/messages/started-chats/${currentUserId}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const users = await response.json();
      
      
      const chatsPromises = users.map(async (user) => {
        return await fetchChatWithUser(user.user_id, user.name);
      });
      
      const chats = await Promise.all(chatsPromises);
      const validChats = chats.filter(chat => chat !== null);
      
      setActiveChats(validChats);
      
      await fetchUnreadCounts();
    } catch (error) {
      console.error('Error fetching started chats:', error);
    }
  };

  
  useEffect(() => {
    if (currentUserId) {
      fetchAndUpdateAllChats();
      
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      
      const pollingTime = currentChat ? 2000 : 3000;
      
      pollingIntervalRef.current = setInterval(() => {
        fetchAndUpdateAllChats();
      }, pollingTime);
    }
    
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [currentUserId, currentChat]); 

  
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentChat]);

  
  useEffect(() => {
    if (currentChat && unreadCounts[currentChat.pair_id]) {
      markMessagesAsRead(currentChat.pair_id);
    }
  }, [currentChat, unreadCounts]);

  const markMessagesAsRead = async (pairId) => {
    try {
      const response = await fetch(`${apiUrl}/messages/mark-read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          self_id: currentUserId,
          pair_id: pairId
        })
      });
      
      if (response.ok) {
        
        setUnreadCounts(prev => {
          const updated = {...prev};
          delete updated[pairId];
          return updated;
        });
        
        
        setCurrentChat(prev => {
          if (prev && prev.pair_id === pairId) {
            return {
              ...prev,
              pair_chat_list: prev.pair_chat_list.map(msg => ({...msg, read: true}))
            };
          }
          return prev;
        });
        
        
        setActiveChats(prev => 
          prev.map(chat => {
            if (chat.pair_id === pairId) {
              return {
                ...chat,
                pair_chat_list: chat.pair_chat_list.map(msg => ({...msg, read: true}))
              };
            }
            return chat;
          })
        );
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  
  async function fetchChatWithUser(pairId, pairName) {
    try {
      const response = await fetch(`${apiUrl}/messages/chats/${currentUserId}/${pairId}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      const chats = await response.json();
      
      if (chats.length === 0) {
        return null;
      }
      
      const chat = chats[0];
      
      const chatHistory = typeof chat.chat_history === 'string' 
        ? JSON.parse(chat.chat_history) 
        : chat.chat_history;
      
      return {
        self_id: currentUserId,
        self_name: currentUserName,
        pair_id: pairId.toString(),
        pair_name: pairName,
        self_chat_list: chatHistory.self_chat_list || [],
        pair_chat_list: chatHistory.pair_chat_list || [],
        lastMessageTime: chat.timestamp
      };
    } catch (error) {
      console.error(`Error fetching chat with user ${pairId}:`, error);
      return null;
    }
  }

  const filteredUsers = allUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const createChatInDatabase = async (selfId, pairId, message) => {
    try {
      const now = new Date().toISOString();
      const chatHistory = {
        self_chat_list: [{ text: message, timestamp: now, read: true }],
        pair_chat_list: []
      };
      
      
      const response = await fetch(`${apiUrl}/messages/chats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          self_id: selfId,
          pair_id: pairId,
          chat_history: chatHistory
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create chat');
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error creating chat:', error);
      return null;
    }
  };

  const updateChatInDatabase = async (selfId, pairId, chatHistory) => {
    try {
      const response = await fetch(`${apiUrl}/messages/chats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          self_id: selfId,
          pair_id: pairId,
          chat_history: chatHistory
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update chat');
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error updating chat:', error);
      return null;
    }
  };

  
  const startChat = async (user) => {
    const pairId = user.user_id;
    const userName = user.name;
    
    let existingChat = activeChats.find(chat => chat.pair_id === pairId.toString());
    
    if (!existingChat) {
      const newChat = await fetchChatWithUser(pairId, userName);
      
      if (newChat) {
        setActiveChats(prev => [newChat, ...prev]);
        setCurrentChat(newChat);
        
        if (unreadCounts[pairId]) {
          markMessagesAsRead(pairId);
        }
      } else {
        const tempChat = {
          self_id: currentUserId,
          self_name: currentUserName,
          pair_id: pairId.toString(),
          pair_name: userName,
          self_chat_list: [],
          pair_chat_list: [],
          lastMessageTime: null 
        };
        setCurrentChat(tempChat);
      }
    } else {
      setCurrentChat(existingChat);
      
      if (unreadCounts[pairId]) {
        markMessagesAsRead(pairId);
      }
    }
    
    if (isMobileView) {
      setShowSidebar(false);
    }
    
    
    updateUrlWithUserId(pairId);
  };

  
  const updateUrlWithUserId = (userId) => {
    
    const url = new URL(window.location.href);
    
    
    url.searchParams.set('user_id', userId);
    
    
    window.history.pushState({}, '', url);
  };

  
  const openChat = async (chat) => {
    try {
      
      const response = await fetch(`${apiUrl}/messages/chats/${currentUserId}/${chat.pair_id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch chat data');
      }
      
      const chats = await response.json();
      
      if (chats.length > 0) {
        const chatData = chats[0];
        const chatHistory = typeof chatData.chat_history === 'string'
          ? JSON.parse(chatData.chat_history)
          : chatData.chat_history;
          
        const refreshedChat = {
          self_id: currentUserId,
          self_name: currentUserName,
          pair_id: chat.pair_id,
          pair_name: chat.pair_name,
          self_chat_list: chatHistory.self_chat_list || [],
          pair_chat_list: chatHistory.pair_chat_list || [],
          lastMessageTime: chatData.timestamp
        };
        
        setActiveChats(prev => prev.map(c => 
          c.pair_id === refreshedChat.pair_id ? refreshedChat : c
        ));
        setCurrentChat(refreshedChat);
        
        if (unreadCounts[chat.pair_id]) {
          markMessagesAsRead(chat.pair_id);
        }
      } else {
        setCurrentChat(chat);
      }
      
      if (isMobileView) {
        setShowSidebar(false);
      }
      
      
      updateUrlWithUserId(chat.pair_id);
    } catch (error) {
      console.error('Error opening chat:', error);
      setCurrentChat(chat);
      
      
      updateUrlWithUserId(chat.pair_id);
      
      if (isMobileView) {
        setShowSidebar(false);
      }
    }
  };

  const sendMessage = async (msg) => {
    if (msg.trim() === "") return;
    
    const now = new Date().toISOString();
    
    const newMessage = {
      text: msg,
      timestamp: now,
      read: true 
    };
    
    const isNewChatNotInList = !activeChats.some(chat => 
      chat.pair_id === currentChat.pair_id
    );
    
    const updatedChat = {
      ...currentChat,
      self_chat_list: [...currentChat.self_chat_list, newMessage],
      lastMessageTime: now
    };
  
    setCurrentChat(updatedChat);
    
    if (isNewChatNotInList) {
      setActiveChats(prev => [updatedChat, ...prev]);
    } else {
      setActiveChats(prev => [
        updatedChat,
        ...prev.filter(chat => chat.pair_id !== updatedChat.pair_id)
      ]);
    }
    
    const isNewChat = currentChat.self_chat_list.length === 0 && currentChat.pair_chat_list.length === 0;
    
    try {
      if (isNewChat) {
        await createChatInDatabase(currentChat.self_id, currentChat.pair_id, msg);
      } else {
        const chatHistory = {
          self_chat_list: [newMessage],
          pair_chat_list: []
        };
        await updateChatInDatabase(currentChat.self_id, currentChat.pair_id, chatHistory);
      }
    } catch (error) {
      console.error('Error saving message to database:', error);
    }
  };

  const getLastMessage = (chat) => {
    const allMessages = [
      ...chat.self_chat_list.map(msg => ({ ...msg, sender: 'me' })),
      ...chat.pair_chat_list.map(msg => ({ ...msg, sender: 'them' }))
    ];
    
    allMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    const lastMsg = allMessages[allMessages.length - 1];
    if (!lastMsg) return "Start a conversation";
    return lastMsg.text.length > 30 ? lastMsg.text.substring(0, 30) + "..." : lastMsg.text;
  };

  const getSortedMessages = (chat) => {
    const allMessages = [
      ...chat.self_chat_list.map(msg => ({ ...msg, sender: 'me' })),
      ...chat.pair_chat_list.map(msg => ({ ...msg, sender: 'them' }))
    ];
    
    return allMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  };

  
  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  return (
    <div className="flex h-screen w-full bg-gray-50">
      {}
      <div 
        className={`${isMobileView ? (showSidebar ? 'block' : 'hidden') : 'block'} 
                  w-full md:w-1/3 lg:w-1/4 bg-white border-r border-gray-200 flex flex-col h-full`}
      >
        {}
        <div className="p-4 border-b border-gray-200">
          <input
            type="text"
            className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search users..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        {}
        <div className="flex-1 overflow-y-auto">
          {searchTerm ? (
            <div className="p-2">
              <h3 className="font-semibold text-gray-500 text-sm px-2 py-1">Search Results</h3>
              <ul>
                {filteredUsers.map(user => (
                  <li key={user.user_id} 
                      onClick={() => startChat(user)}
                      className="flex items-center p-2 hover:bg-gray-100 rounded-lg cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white flex items-center justify-center font-medium">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="ml-3">
                      <div className="font-medium">{user.name}</div>
                    </div>
                  </li>
                ))}
                {filteredUsers.length === 0 && (
                  <li className="p-4 text-gray-500 text-center">No users found.</li>
                )}
              </ul>
            </div>
          ) : (
            <div className="p-2">
              <h3 className="font-semibold text-gray-500 text-sm px-2 py-1">Recent Chats</h3>
              <ul>
                {activeChats.length === 0 && (
                  <li className="p-4 text-gray-500 text-center">No recent chats. Search to start a conversation!</li>
                )}
                {activeChats
                  .sort((a, b) => {
                    const getLatestTimestamp = (chat) => {
                      const allMessages = [
                        ...chat.self_chat_list,
                        ...chat.pair_chat_list
                      ];
                      if (allMessages.length === 0) return new Date(0);
                      return new Date(
                        Math.max(...allMessages.map(msg => new Date(msg.timestamp).getTime()))
                      );
                    };
                    
                    return getLatestTimestamp(b) - getLatestTimestamp(a);
                  })
                  .map(chat => (
                    <li 
                      key={chat.pair_id} 
                      onClick={() => openChat(chat)}
                      className={`flex items-center p-3 hover:bg-gray-100 rounded-lg cursor-pointer ${currentChat && chat.pair_id === currentChat.pair_id ? 'bg-blue-50' : ''}`}
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white flex items-center justify-center font-medium">
                        {chat.pair_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="flex justify-between items-center">
                          <div className="font-medium">{chat.pair_name}</div>
                          <div className="text-xs text-gray-500">
                            {formatTime(
                              Math.max(
                                ...chat.self_chat_list.concat(chat.pair_chat_list)
                                  .map(msg => new Date(msg.timestamp).getTime())
                              )
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500 truncate">{getLastMessage(chat)}</div>
                      </div>
                      {unreadCounts[chat.pair_id] > 0 && (
                        <div className="ml-2 bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                          {unreadCounts[chat.pair_id]}
                        </div>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {}
      <div 
        className={`${isMobileView ? (showSidebar ? 'hidden' : 'block') : 'block'}
                   flex-1 flex flex-col h-full`}
      >
        {currentChat ? (
          <>
            {}
            <div className="p-4 bg-white border-b border-gray-200 flex items-center">
              {isMobileView && (
                <button 
                  onClick={toggleSidebar}
                  className="mr-3 text-gray-600"
                >
                  ←
                </button>
              )}
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white flex items-center justify-center font-medium">
                {currentChat.pair_name.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3 font-medium">{currentChat.pair_name}</div>
            </div>

            {}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50" id="chat-messages">
              {getSortedMessages(currentChat).map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`mb-4 flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-xs sm:max-w-md md:max-w-lg p-3 rounded-lg ${
                      msg.sender === 'me' 
                        ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-br-none' 
                        : 'bg-white text-gray-800 rounded-bl-none shadow'
                    }`}
                  >
                    <div>{msg.text}</div>
                    <div className={`text-xs mt-1 ${msg.sender === 'me' ? 'text-blue-100' : 'text-gray-500'}`}>
                      {formatTime(msg.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {}
            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex">
                <input
                  type="text"
                  className="flex-1 p-3 rounded-l-lg border border-gray-300 focus:outline-none"
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      sendMessage(message);
                      setMessage("");
                    }
                  }}
                />
                <button 
                  className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-4 rounded-r-lg hover:bg-blue-600 focus:outline-none"
                  onClick={() => {
                    sendMessage(message);
                    setMessage("");
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            {isMobileView && (
              <button
                onClick={toggleSidebar}
                className="absolute top-4 left-4 p-2 text-gray-600"
              >
                ☰
              </button>
            )}
            <div className="text-center p-8">
              <div className="text-5xl mb-4">💬</div>
              <h2 className="text-xl font-semibold text-gray-700">Welcome to Chat</h2>
              <p className="text-gray-500 mt-2">Select a conversation or start a new one</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}