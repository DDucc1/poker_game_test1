'use client';

import { useState } from 'react';
import PokerTable from './components/PokerTable';

export default function Home() {
  const [roomCode, setRoomCode] = useState('');
  const [inRoom, setInRoom] = useState(false);

  const handleJoinRoom = () => {
    if (roomCode.trim()) {
      setInRoom(true);
    }
  };

  if (inRoom) {
    return <PokerTable roomCode={roomCode} />;
  }

  return (
    <main className="min-h-screen bg-poker-dark flex items-center justify-center">
      <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-white mb-6 text-center">
          텍사스 홀덤 게임
        </h1>
        <div className="space-y-4">
          <div>
            <label className="block text-white mb-2">방 코드</label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="ABC123"
              className="w-full px-4 py-2 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-500"
              maxLength={6}
            />
          </div>
          <button
            onClick={handleJoinRoom}
            className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-white font-bold"
          >
            방 입장
          </button>
        </div>
      </div>
    </main>
  );
}

