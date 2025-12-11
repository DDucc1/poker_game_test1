'use client';

import { useState, useEffect, useRef } from 'react';

interface ChatMessage {
  id: string;
  userId: string;
  nickname: string;
  message: string;
  messageType: 'TEXT' | 'SYSTEM';
  createdAt: string;
}

interface ChatProps {
  roomId: string;
  onSendMessage?: (message: string) => void;
  messages?: ChatMessage[];
}

export default function Chat({ roomId, onSendMessage, messages = [] }: ChatProps) {
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (input.trim() && onSendMessage) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="fixed bottom-2 left-2 md:bottom-4 md:left-4 z-50">
      {/* 채팅 버튼 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg shadow-lg mb-2"
      >
        💬 채팅 {messages.length > 0 && `(${messages.length})`}
      </button>

      {/* 채팅 창 */}
      {isOpen && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl w-72 md:w-80 h-64 md:h-96 flex flex-col">
          {/* 헤더 */}
          <div className="bg-gray-800 px-4 py-2 rounded-t-lg flex justify-between items-center">
            <span className="text-white font-bold">채팅</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* 메시지 영역 */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {messages.length === 0 ? (
              <div className="text-gray-500 text-center text-sm">메시지가 없습니다.</div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-2 rounded ${
                    msg.messageType === 'SYSTEM'
                      ? 'bg-yellow-900 text-yellow-200 text-xs'
                      : 'bg-gray-800 text-white'
                  }`}
                >
                  {msg.messageType === 'TEXT' && (
                    <div className="font-bold text-blue-400 text-xs mb-1">{msg.nickname}</div>
                  )}
                  <div className="text-sm">{msg.message}</div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 입력 영역 */}
          <div className="border-t border-gray-700 p-2 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="메시지 입력..."
              className="flex-1 bg-gray-800 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              maxLength={200}
            />
            <button
              onClick={handleSend}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
            >
              전송
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

