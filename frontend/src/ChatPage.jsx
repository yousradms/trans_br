
import React, { useEffect, useState, useCallback } from "react";
import Logo from './Assets/images/logo.svg'
import { MdArrowBack } from 'react-icons/md';
import { MdBlock } from 'react-icons/md';
import { MdSend } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import { 
  getConversations, 
  getMessages, 
  sendMessage, 
  blockUser, 
  unblockUser, 
  getBlockedUsers 
} from "./api/chatApi";
import { socket } from "./socket";
import { useLocation } from 'react-router-dom';

const ChatPage = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [sidebarView, setSidebarView] = useState("friends"); // "friends" or "blocked"

  const location = useLocation();
  const user = JSON.parse(atob(localStorage.getItem("token").split('.')[1]));
  const otherUser = selectedConv && (
    selectedConv.user1.id === user.id ? selectedConv.user2 : selectedConv.user1
  );

  const isBlocked = otherUser && blockedUsers.some(b => b.blockedUser.id === otherUser.id);

  const fetchBlockedUsers = async () => {
    try {
      const data = await getBlockedUsers();
      setBlockedUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch blocked users:", err);
    }
  };

  const selectChat = useCallback(async (conv) => {
    setSelectedConv(conv);
    try {
      const msgs = await getMessages(conv.id);
      setMessages(msgs);
      socket.emit("join_chat", conv.id);
    } catch (err) {
      console.error("Failed to load messages:", err);
    }
  }, []);

  const handleBlockAction = async (targetId, action) => {
    try {
      if (action === "block") {
        await blockUser(targetId);
      } else {
        await unblockUser(targetId);
      }
      await fetchBlockedUsers();
    } catch (err) {
      console.error(`Failed to ${action} user:`, err);
      alert(`Cannot ${action} user at this time.`);
    }
  };
useEffect(() => {
    socket.connect();
    const initialize = async () => {
      const data = await getConversations();
      setConversations(data);
      await fetchBlockedUsers();
      const params = new URLSearchParams(location.search);
      const convIdFromUrl = params.get('conv');
      if (convIdFromUrl) {
        const target = data.find(c => c.id === parseInt(convIdFromUrl));
        if (target) {
          selectChat(target);
        }
      }
    };
    initialize();
    return () => {
      socket.disconnect();
    };
  }, [location.search]);

  useEffect(() => {
    const handleNewMessage = (msg) => {
      if (selectedConv && msg.conversationId === selectedConv.id) {
        setMessages((prev) => {
          const isDuplicate = prev.some(m => m.id === msg.id);
          if (isDuplicate) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on("message:new", handleNewMessage);
    return () => socket.off("message:new");
  }, [selectedConv]);

  const handleSend = async () => {
    if (!input.trim() || !selectedConv || isBlocked) return;

    const currentInput = input;
    setInput("");

    try {
      const msg = await sendMessage(selectedConv.id, currentInput);
      setMessages((prev) => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    } catch (err) {
      console.error("Failed to send message:", err);
      setInput(currentInput);
      alert(err.response?.data?.error || "Message failed. You might be blocked.");
    }
  };

  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-[linear-gradient(to_bottom,#162D2A,#2F3A32,#3E2411)]">
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b border-[#FFFFFF1A] bg-[#1F2623]">
        
        {/* Left - Back Button */}
        <button onClick={() => navigate(-1)}>
          <MdArrowBack size={24} color="#FFFFFF" />
        </button>

        {/* Center - Logo */}
        <img 
          src={Logo} 
          alt="Logo" 
          className="h-[40px]"
          onClick={() => navigate("/")}
        />

        {/* Right - Empty space */}
        <div className="w-[24px]"></div>

      </div>

      {/* MAIN CHAT CONTAINER */}
      <div className="flex flex-col md:flex-row flex-1">
      
      {/* SIDEBAR - Conversations & Blocked Users */}
      <div className="hidden md:flex md:w-[30%] flex-col border-r border-[#FFFFFF1A] bg-[#1F2623] overflow-y-auto p-4">
        
        {/* Tab Buttons */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSidebarView("friends")}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold text-[14px] transition-all ${
              sidebarView === "friends"
                ? "bg-[#2F3A32] text-white border border-[#FFFFFF4D]"
                : "bg-[#1F2623] text-[#B0B0B0] border border-[#FFFFFF1A] hover:border-[#FFFFFF26]"
            }`}
          >
            Friends
          </button>
          <button
            onClick={() => setSidebarView("blocked")}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold text-[14px] transition-all ${
              sidebarView === "blocked"
                ? "bg-[#2F3A32] text-white border border-[#FFFFFF4D]"
                : "bg-[#1F2623] text-[#B0B0B0] border border-[#FFFFFF1A] hover:border-[#FFFFFF26]"
            }`}
          >
            Blocked
          </button>
        </div>

        {/* FRIENDS LIST */}
        {sidebarView === "friends" && (
          <div className="flex flex-col gap-3">
            {conversations.length === 0 ? (
              <p className="text-[#B0B0B0] text-[14px]">No conversations yet</p>
            ) : (
              conversations.map(conv => {
                const friend = conv.user1.id === user.id ? conv.user2 : conv.user1;
                const isSelected = selectedConv?.id === conv.id;
                
                return (
                  <div
                    key={conv.id}
                    onClick={() => selectChat(conv)}
                    className={`flex items-center gap-3 p-2 rounded ${
                      isSelected 
                        ? 'bg-[#2F3A32]' 
                        : 'bg-[#1F2623]'
                    }`}
                  >
                    {/* Left - Avatar */}
                    <img
                      src="https://via.placeholder.com/40?text=Avatar"
                      alt={friend.username}
                      className="w-[40px] h-[40px] rounded-full object-cover"
                    />

                    {/* Middle - Username */}
                    <div className="flex-1">
                      <div className="text-white text-[14px]">
                        {friend.username}
                      </div>
                    </div>

                    {/* Right - Block Icon */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBlockAction(friend.id, "block");
                      }}
                    >
                      <MdBlock size={18} color="#B0B0B0" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* BLOCKED USERS LIST */}
        {sidebarView === "blocked" && (
          <div className="flex flex-col gap-2">
            {blockedUsers.length === 0 ? (
              <p className="text-[#B0B0B0] text-[14px]">No blocked users</p>
            ) : (
              blockedUsers.map(b => (
                <div key={b.blockedUser.id} className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#1F2623] border border-[#FFFFFF1A] hover:border-[#FFFFFF26] transition-colors">
                  <span className="text-white text-[13px] font-semibold">{b.blockedUser.username}</span>
                  <button 
                    onClick={() => handleBlockAction(b.blockedUser.id, "unblock")}
                    className="px-2 py-1 text-[11px] bg-green-600/20 text-green-500 border border-green-500/30 rounded hover:bg-green-600/40 transition-colors"
                  >
                    Unblock
                  </button>
                </div>
              ))
            )}
          </div>
        )}

      </div>

      {/* CHAT AREA */}
      <div className="w-full md:w-[70%] flex flex-col">
        
        {/* HEADER */}
        <div className="sticky top-0 z-10 border-b border-[#FFFFFF1A] bg-[#1F2623]">
          {/* Header content will go here */}
        </div>

        {/* MESSAGES AREA */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'} px-2`}>
              <div className={`px-4 py-2 rounded-lg break-words whitespace-pre-wrap ${
                msg.senderId === user.id 
                  ? 'bg-blue-600 text-white max-w-sm md:max-w-md lg:max-w-lg' 
                  : 'bg-[#2F3A32] text-white max-w-sm md:max-w-md lg:max-w-lg'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        {/* INPUT AREA */}
        <div className="sticky bottom-0 z-10 border-t border-[#FFFFFF1A] bg-[#1F2623] p-4">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => {
                if (e.target.value.length <= 150) {
                  setInput(e.target.value);
                }
              }}
              placeholder="Type a message..."
              maxLength="150"
              className="flex-1 bg-[#2F3A32] text-white px-4 py-2 rounded border border-[#FFFFFF1A] focus:outline-none"
            />
            <div className="text-[#B0B0B0] text-[12px] w-[40px] text-right">
              {input.length}/150
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={`p-2 rounded transition ${
                input.trim() 
                  ? 'hover:bg-[#FFFFFF0A] cursor-pointer' 
                  : 'opacity-50 cursor-not-allowed'
              }`}
            >
              <MdSend size={20} color="#FFFFFF" />
            </button>
          </div>
        </div>

      </div>

      </div>

    </div>
  //   <div className="container" style={{ display: 'flex', height: '80vh', border: '1px solid #ccc' }}>
  //     <div className="sidebar" style={{ width: '30%', borderRight: '1px solid #ccc', padding: '10px', overflowY: 'auto' }}>
  //       <h2>Chats</h2>
  //       {conversations.map(c => (
  //         <div 
  //           key={c.id} 
  //           onClick={() => selectChat(c)}
  //           style={{ 
  //             padding: '10px', 
  //             cursor: 'pointer', 
  //             backgroundColor: selectedConv?.id === c.id ? '#e0e0e0' : 'transparent',
  //             borderRadius: '5px',
  //             marginBottom: '5px'
  //           }}
  //         >
  //           <strong>{c.user1.id === user.id ? c.user2.username : c.user1.username}</strong>
  //         </div>
  //       ))}

  //       <hr style={{ margin: '20px 0' }} />
        
  //       <h3>Blocked Users</h3>
  //       {blockedUsers.length === 0 && <p style={{ fontSize: '12px', color: '#666' }}>No blocked users</p>}
  //       {blockedUsers.map(b => (
  //         <div key={b.blockedUser.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
  //           <span style={{ fontSize: '14px' }}>{b.blockedUser.username}</span>
  //           <button 
  //             onClick={() => handleBlockAction(b.blockedUser.id, "unblock")}
  //             style={{ padding: '2px 8px', fontSize: '12px', cursor: 'pointer' }}
  //           >
  //             Unblock
  //           </button>
  //         </div>
  //       ))}
  //     </div>
  //     <div className="chat-area" style={{ width: '70%', display: 'flex', flexDirection: 'column', padding: '10px' }}>
  //       {selectedConv ? (
  //         <>
  //           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
  //             <h3 style={{ margin: 0 }}>{otherUser?.username}</h3>
  //             <button 
  //               onClick={() => handleBlockAction(otherUser.id, isBlocked ? "unblock" : "block")}
  //               style={{ 
  //                 backgroundColor: isBlocked ? '#28a745' : '#dc3545', 
  //                 color: 'white', 
  //                 border: 'none', 
  //                 padding: '5px 12px', 
  //                 borderRadius: '4px', 
  //                 cursor: 'pointer' 
  //               }}
  //             >
  //               {isBlocked ? "Unblock User" : "Block User"}
  //             </button>
  //           </div>
  //           <div className="messages" style={{ flex: 1, overflowY: 'auto', margin: '10px 0' }}>
  //             {messages.map(m => (
  //               <div 
  //                 key={m.id} 
  //                 style={{ textAlign: m.senderId === user.id ? 'right' : 'left', margin: '10px 0' }}
  //               >
  //                 <div style={{ 
  //                   display: 'inline-block', 
  //                   padding: '8px 12px', 
  //                   borderRadius: '15px',
  //                   backgroundColor: m.senderId === user.id ? '#007bff' : '#f1f0f0',
  //                   color: m.senderId === user.id ? 'white' : 'black',
  //                   maxWidth: '70%',
  //                   wordBreak: 'break-word'
  //                 }}>
  //                   {m.content}
  //                 </div>
  //               </div>
  //             ))}
  //           </div>
  //           <div className="input-area" style={{ display: 'flex', gap: '10px' }}>
  //             <input 
  //               value={input} 
  //               onChange={(e) => setInput(e.target.value)} 
  //               onKeyPress={(e) => e.key === 'Enter' && handleSend()}
  //               disabled={isBlocked}
  //               placeholder={isBlocked ? "You have blocked this user" : "Type a message..."} 
  //               style={{ flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
  //             />
  //             <button 
  //               onClick={handleSend} 
  //               disabled={isBlocked}
  //               style={{ padding: '10px 20px', cursor: isBlocked ? 'not-allowed' : 'pointer' }}
  //             >
  //               Send
  //             </button>
  //           </div>
  //         </>
  //       ) : (
  //         <div style={{ margin: 'auto', color: '#888' }}>Select a friend to start chatting</div>
  //       )}
  //     </div>
  //   </div>
  // );
  );
};

export default ChatPage;