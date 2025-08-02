import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/context/AuthContext';
import type { User, Message } from '@shared/schema';

interface Conversation {
  user: User;
  lastMessage: Message;
  unreadCount: number;
}

export default function ChatPage() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ['/api/conversations'],
  });

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ['/api/messages', selectedUser?.id],
    enabled: !!selectedUser,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { receiverId: string; content: string }) => {
      const response = await apiRequest('POST', '/api/messages', data);
      return await response.json();
    },
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/messages', selectedUser?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedUser) return;

    sendMessageMutation.mutate({
      receiverId: selectedUser.id,
      content: newMessage.trim(),
    });
  };

  const formatMessageTime = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (messageDate.getTime() === today.getTime()) {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (selectedUser) {
    return (
      <div className="fixed inset-0 bg-white z-30">
        <div className="flex flex-col h-full max-w-md mx-auto">
          {/* Chat Header */}
          <div className="flex items-center p-4 border-b border-unalon-300 bg-unalon-100">
            <button onClick={() => setSelectedUser(null)} className="mr-4">
              <span className="material-icons text-unalon-700">arrow_back</span>
            </button>
            <img 
              alt={`${selectedUser.name} avatar`}
              className="w-10 h-10 rounded-full object-cover mr-3" 
              src={selectedUser.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400"}
            />
            <div>
              <h3 className="text-base font-semibold text-unalon-900">{selectedUser.name}</h3>
              <p className="text-xs text-unalon-700">Online</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => {
              const isMe = message.senderId === currentUser?.id;
              return (
                <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    isMe 
                      ? 'bg-black text-white' 
                      : 'bg-unalon-200 text-unalon-900'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp ? formatMessageTime(message.timestamp) : 'Just now'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-unalon-300 bg-unalon-100">
            <div className="flex items-center space-x-2">
              <input 
                type="text" 
                placeholder="Type a message..." 
                className="flex-1 rounded-full px-4 py-2 bg-unalon-200 text-unalon-900 placeholder:text-unalon-400 focus:outline-none"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button 
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sendMessageMutation.isPending}
                className="bg-black text-white rounded-full p-2 hover:opacity-80 transition-opacity disabled:opacity-50"
              >
                <span className="material-icons text-sm">send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4 overflow-y-auto bg-unalon-100">
        <h1 className="text-xl font-bold text-unalon-900 mb-6">Messages</h1>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-unalon-50 rounded-2xl p-4 border border-unalon-300 animate-pulse">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-unalon-200 rounded-full mr-3"></div>
                <div className="flex-1">
                  <div className="h-4 bg-unalon-200 rounded mb-2"></div>
                  <div className="h-3 bg-unalon-200 rounded w-3/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 overflow-y-auto bg-unalon-100">
      <h1 className="text-xl font-bold text-unalon-900 mb-4">Messages</h1>
      
      {/* Stories Bar */}
      <div className="mb-6">
        <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2">
          {/* Your Story */}
          <div className="flex flex-col items-center min-w-16">
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-unalon-300 to-unalon-400 flex items-center justify-center border-2 border-unalon-300">
                <span className="material-icons text-white text-lg">add</span>
              </div>
            </div>
            <span className="text-xs text-unalon-600 mt-1 text-center">Your Story</span>
          </div>
          
          {/* Friend Stories */}
          {[
            { name: 'Sarah', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5ff?auto=format&fit=crop&w=150&h=150', hasStory: true },
            { name: 'Alex', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150', hasStory: true },
            { name: 'Emma', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150', hasStory: false },
            { name: 'Mike', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150', hasStory: true },
          ].map((friend, index) => (
            <div key={index} className="flex flex-col items-center min-w-16">
              <div className="relative">
                <img 
                  src={friend.avatar}
                  alt={friend.name}
                  className={`w-14 h-14 rounded-full object-cover border-2 ${
                    friend.hasStory 
                      ? 'border-unalon-accent-400 p-0.5' 
                      : 'border-unalon-300'
                  }`}
                />
                {friend.hasStory && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-unalon-accent-400 rounded-full border-2 border-white flex items-center justify-center">
                    <span className="material-icons text-white text-xs">circle</span>
                  </div>
                )}
              </div>
              <span className="text-xs text-unalon-600 mt-1 text-center truncate w-16">{friend.name}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="space-y-3">
        {conversations.map((conversation) => (
          <div 
            key={conversation.user.id}
            onClick={() => setSelectedUser(conversation.user)}
            className="bg-unalon-50 rounded-2xl shadow-sm p-4 border border-unalon-300 hover:shadow-md transition-shadow duration-200 cursor-pointer"
          >
            <div className="flex items-center">
              <img 
                alt={`${conversation.user.name} profile`}
                className="w-12 h-12 rounded-full object-cover mr-3" 
                src={conversation.user.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400"}
              />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-semibold text-unalon-900">{conversation.user.name}</h3>
                  <span className="text-xs text-unalon-700">
                    {conversation.lastMessage.timestamp ? formatMessageTime(conversation.lastMessage.timestamp) : 'Just now'}
                  </span>
                </div>
                <p className="text-sm text-unalon-700 mt-1">{conversation.lastMessage.content}</p>
              </div>
              {conversation.unreadCount > 0 && (
                <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
              )}
            </div>
          </div>
        ))}

        {conversations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-unalon-700 text-lg">No conversations yet</p>
            <p className="text-unalon-500 text-sm mt-1">Join activities to start chatting with other members!</p>
          </div>
        )}
      </div>
    </div>
  );
}
