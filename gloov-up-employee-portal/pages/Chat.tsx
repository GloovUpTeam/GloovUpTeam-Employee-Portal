
import React, { useState, useRef } from 'react';
import { Send, Phone, Video, Paperclip, MoreVertical, Search, File as FileIcon, X, Image } from 'lucide-react';
import { TEAM_MEMBERS, MOCK_CHAT, CURRENT_USER } from '../services/mockData';
import { ChatMessage, ChatAttachment } from '../types';

const Chat: React.FC = () => {
  const [activeChat, setActiveChat] = useState<string>('general');
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHAT);
  const [inputText, setInputText] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newAttachments: ChatAttachment[] = (Array.from(e.target.files) as File[]).map(file => ({
        id: Math.random().toString(36).slice(2, 11),
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        url: URL.createObjectURL(file) // Create temporary local URL
      }));
      setPendingAttachments(prev => [...prev, ...newAttachments]);
    }
    // Clear input so selecting same file again works
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePendingAttachment = (id: string) => {
    setPendingAttachments(prev => prev.filter(att => att.id !== id));
  };

  const handleSendMessage = () => {
    if (!inputText.trim() && pendingAttachments.length === 0) return;
    
    const newMsg: ChatMessage = {
      id: Math.random().toString(36).slice(2),
      senderId: CURRENT_USER.id,
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachments: pendingAttachments.length > 0 ? pendingAttachments : undefined
    };
    
    setMessages([...messages, newMsg]);
    setInputText('');
    setPendingAttachments([]);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-[#222] border border-gray-800 rounded-xl overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-800 bg-[#1a1a1a] flex flex-col hidden md:flex">
        <div className="p-4 border-b border-gray-800">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search team..." 
              className="w-full bg-[#111] border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-[#1DCD9C] outline-none"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Channels</h3>
            <button 
              onClick={() => setActiveChat('general')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 ${activeChat === 'general' ? 'bg-[#1DCD9C]/10 text-[#1DCD9C]' : 'text-gray-300 hover:bg-white/5'}`}
            >
              # general
            </button>
             <button 
              onClick={() => setActiveChat('dev-team')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 ${activeChat === 'dev-team' ? 'bg-[#1DCD9C]/10 text-[#1DCD9C]' : 'text-gray-300 hover:bg-white/5'}`}
            >
              # dev-team
            </button>
             <button 
              onClick={() => setActiveChat('projects')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 ${activeChat === 'projects' ? 'bg-[#1DCD9C]/10 text-[#1DCD9C]' : 'text-gray-300 hover:bg-white/5'}`}
            >
              # projects
            </button>
          </div>

          <div className="px-4 py-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Direct Messages</h3>
            {TEAM_MEMBERS.map(user => (
              <button 
                key={user.id}
                onClick={() => setActiveChat(user.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-1 ${activeChat === user.id ? 'bg-[#1DCD9C]/10' : 'hover:bg-white/5'}`}
              >
                <div className="relative">
                  <img src={user.avatar} alt="" className="w-8 h-8 rounded-full" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#1a1a1a] rounded-full"></span>
                </div>
                <div className="text-left">
                  <p className={`font-medium ${activeChat === user.id ? 'text-[#1DCD9C]' : 'text-gray-200'}`}>{user.name}</p>
                  <p className="text-xs text-gray-500 truncate w-32">{user.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-[#222]">
        {/* Header */}
        <div className="h-16 border-b border-gray-800 flex items-center justify-between px-6 bg-[#222]">
          <div className="flex items-center gap-3">
            <span className="font-bold text-white text-lg">
              {activeChat.startsWith('u') ? TEAM_MEMBERS.find(u => u.id === activeChat)?.name : `# ${activeChat}`}
            </span>
            {!activeChat.startsWith('u') && <span className="text-xs text-gray-500 border border-gray-700 px-2 py-0.5 rounded-full">12 members</span>}
          </div>
          <div className="flex items-center gap-4 text-gray-400">
            <button className="hover:text-white"><Phone size={20} /></button>
            <button className="hover:text-white"><Video size={20} /></button>
            <button className="hover:text-white"><MoreVertical size={20} /></button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => {
            const isMe = msg.senderId === CURRENT_USER.id;
            const sender = isMe ? CURRENT_USER : TEAM_MEMBERS.find(u => u.id === msg.senderId);
            return (
              <div key={idx} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                 <img src={sender?.avatar} alt="" className="w-8 h-8 rounded-full self-end" />
                 <div className={`max-w-[70%]`}>
                    <div className="flex items-center gap-2 mb-1 px-1">
                      <span className={`text-xs font-bold ${isMe ? 'text-right w-full text-[#1DCD9C]' : 'text-gray-300'}`}>
                        {sender?.name}
                      </span>
                      <span className="text-[10px] text-gray-500">{msg.timestamp}</span>
                    </div>
                    
                    <div className={`p-3 rounded-2xl text-sm ${
                      isMe 
                      ? 'bg-[#1DCD9C] text-black rounded-br-none' 
                      : 'bg-[#333] text-gray-200 rounded-bl-none'
                    }`}>
                      {msg.text}

                      {/* Render Attachments */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className={`mt-2 space-y-1 ${isMe ? 'border-t border-black/10 pt-2' : 'border-t border-white/10 pt-2'}`}>
                          {msg.attachments.map(att => (
                            <a 
                              key={att.id}
                              href={att.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                                isMe 
                                ? 'bg-black/10 hover:bg-black/20' 
                                : 'bg-black/20 hover:bg-black/30'
                              }`}
                            >
                              <div className={`p-1.5 rounded ${isMe ? 'bg-black/10 text-black' : 'bg-white/10 text-white'}`}>
                                <FileIcon size={16} />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className={`text-xs font-medium truncate ${isMe ? 'text-black' : 'text-gray-200'}`}>
                                  {att.fileName}
                                </span>
                                <span className={`text-[10px] ${isMe ? 'text-black/60' : 'text-gray-500'}`}>
                                  {(att.fileSize / 1024).toFixed(1)} KB
                                </span>
                              </div>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                 </div>
              </div>
            );
          })}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#222] border-t border-gray-800">
          
          {/* Pending Attachments */}
          {pendingAttachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3 px-1">
              {pendingAttachments.map(att => (
                <div key={att.id} className="bg-[#1a1a1a] border border-gray-700 rounded-lg p-2 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="p-1.5 bg-[#222] rounded text-gray-400">
                    <FileIcon size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-200 font-medium max-w-[150px] truncate">{att.fileName}</span>
                    <span className="text-[10px] text-gray-500">{(att.fileSize / 1024).toFixed(1)} KB</span>
                  </div>
                  <button 
                    onClick={() => removePendingAttachment(att.id)}
                    className="p-1 hover:bg-red-500/20 hover:text-red-400 rounded transition-colors text-gray-500 ml-1"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#111] border border-gray-700 rounded-lg flex items-center px-4 py-2 gap-3 focus-within:border-[#1DCD9C] transition-colors">
            
            {/* Hidden File Input */}
            <input 
              type="file" 
              multiple 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
            />
            
            <button 
              onClick={handleAttachmentClick}
              className={`transition-colors ${pendingAttachments.length > 0 ? 'text-[#1DCD9C]' : 'text-gray-500 hover:text-white'}`}
              title="Attach files"
            >
              <Paperclip size={20} />
            </button>
            
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={pendingAttachments.length > 0 ? "Add a message..." : "Message team..."}
              className="flex-1 bg-transparent text-white placeholder-gray-600 outline-none"
            />
            
            <button 
              onClick={handleSendMessage}
              disabled={!inputText.trim() && pendingAttachments.length === 0}
              className={`p-2 rounded-lg transition-colors ${
                inputText.trim() || pendingAttachments.length > 0
                ? 'bg-[#1DCD9C] text-black hover:bg-[#1abe90]' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
