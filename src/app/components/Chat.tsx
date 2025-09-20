'use client';

import { useState, useEffect } from 'react';
import socket from '../lib/socket';

export default function Chat() {
  const [messages, setMessages] = useState<{ id: string; text: string; timestamp: string }[]>([]);
  const [input, setInput] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');

  useEffect(() => {
    // Connect to socket
    socket.connect();

    // Connection status handlers
    socket.on('connect', () => {
      console.log('Connected to server:', socket.id);
      setConnectionStatus('Connected');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnectionStatus('Disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnectionStatus('Error');
    });

    // Listen for incoming messages
    socket.on('message', (msg) => {
      console.log('Received message:', msg);
      setMessages((prev) => [...prev, msg]);
    });

    // Cleanup on unmount
    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('message');
      socket.disconnect();
    };
  }, []);

  const sendMessage = () => {
    if (input.trim()) {
      console.log('Sending message:', input);
      
      // Add the message immediately to our local state for instant feedback
      const newMessage = {
        id: socket.id || 'You',
        text: input,
        timestamp: new Date().toISOString(),
      };
      
      // Emit to server
      socket.emit('chatMessage', { text: input });
      
      // Clear input
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-32 right-8 w-12 h-12 bg-blue-300 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute bottom-40 left-8 w-16 h-16 bg-pink-300 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 right-12 w-8 h-8 bg-yellow-300 rounded-full animate-bounce" style={{ animationDelay: '1.5s' }}></div>
      </div>

      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 p-4 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full animate-pulse ${
              connectionStatus === 'Connected' ? 'bg-green-400' : 
              connectionStatus === 'Error' ? 'bg-red-400' : 'bg-yellow-400'
            }`}></div>
            <h1 className="text-white font-bold text-lg bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Live Chat
            </h1>
          </div>
          <span className="text-white/60 text-xs">{connectionStatus}</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        {messages.length === 0 ? (
          <div className="text-center text-white/60 mt-20">
            <div className="text-4xl mb-4">💬</div>
            <p className="text-lg">Start a conversation</p>
            <p className="text-sm">Your messages will appear here</p>
            <p className="text-xs mt-4">Status: {connectionStatus}</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className="group animate-fade-in">
              <div className="bg-black/20 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl hover:bg-black/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {msg.id.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-blue-300 text-sm font-medium">{msg.id}</span>
                  <span className="text-white/40 text-xs">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-white/90 leading-relaxed pl-10">{msg.text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input area */}
      <div className="p-6 bg-black/20 backdrop-blur-sm border-t border-white/10">
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              className="w-full px-6 py-4 bg-black/30 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all duration-300 text-lg shadow-lg hover:bg-black/40"
              placeholder="Type your message..."
              disabled={connectionStatus !== 'Connected'}
            />
            {/* Subtle glow effect */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 -z-10 blur-xl"></div>
          </div>
          <button 
            onClick={sendMessage}
            disabled={connectionStatus !== 'Connected' || !input.trim()}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center space-x-2 min-w-fit disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span>Send</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        
        .scrollbar-thumb-white\/20::-webkit-scrollbar-thumb {
          background-color: rgba(255, 255, 255, 0.2);
          border-radius: 2px;
        }
        
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background: transparent;
        }
      `}</style>
    </div>
  );
}