'use client';

import { useEffect, useState } from 'react';
import { WebSocketClient } from '../lib/websocket';
import Card from './Card';
import PlayerHUD from './PlayerHUD';
import Chat from './Chat';

interface Card {
  rank: string;
  suit: string;
}

interface Player {
  id: string;
  nickname: string;
  seatIndex: number;
  stack: number;
  totalBet: number;
  isFolded: boolean;
  isAllIn: boolean;
  hasActed: boolean;
  stats?: {
    handsPlayed: number;
    vpip: number;
    pfr: number;
    threeBet?: number;
    aggressionFreq?: number;
  };
}

interface ChatMessage {
  id: string;
  userId: string;
  nickname: string;
  message: string;
  messageType: 'TEXT' | 'SYSTEM';
  createdAt: string;
}

interface PokerTableProps {
  roomCode: string;
  sessionToken?: string;
}

export default function PokerTable({ roomCode, sessionToken }: PokerTableProps) {
  const [ws, setWs] = useState<WebSocketClient | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [boardCards, setBoardCards] = useState<string[]>([]);
  const [pot, setPot] = useState(0);
  const [currentStreet, setCurrentStreet] = useState('PRE_FLOP');
  const [connected, setConnected] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [roomId, setRoomId] = useState<string>('');
  const [actionPrompt, setActionPrompt] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [holeCards, setHoleCards] = useState<string[]>([]);
  const [multiRunModal, setMultiRunModal] = useState<{
    isOpen: boolean;
    isRequest: boolean;
    requestedRunCount?: number;
    handId?: string;
  }>({ isOpen: false, isRequest: false });

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';
    const client = new WebSocketClient(wsUrl);

    client.on('room_snapshot', (data) => {
      console.log('Room snapshot:', data);
      setPlayers(data.players || []);
      setRoomId(data.room?.id || '');
      setIsHost(data.room?.hostUserId === data.userId);
      setConnected(true);
    });

    client.on('hand_snapshot', (data) => {
      console.log('Hand snapshot:', data);
      setBoardCards(data.boardCards || []);
      setHoleCards(data.holeCards || []);
      setPlayers(data.players || []);
      setPot(data.pots?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0);
      setCurrentStreet(data.currentStreet);
    });

    client.on('action_prompt', (data) => {
      console.log('Action prompt:', data);
      setActionPrompt(data);
    });

    client.on('chat_message_broadcast', (data) => {
      setChatMessages((prev) => [...prev, data]);
    });

    client.on('multi_run_offer', (data) => {
      setMultiRunModal({
        isOpen: true,
        isRequest: true,
        requestedRunCount: data.requestedRunCount,
        handId: data.handId,
      });
    });

    client.on('error', (data) => {
      console.error('WebSocket error:', data);
    });

    client.connect(sessionToken).then(() => {
      setWs(client);
      // 방 입장
      client.send('join_room', {
        sessionToken: sessionToken || '',
        roomCode,
      });
    }).catch((error) => {
      console.error('WebSocket connection failed:', error);
    });

    return () => {
      client.disconnect();
    };
  }, [roomCode, sessionToken]);

  const handleAction = (actionType: string, amount?: number) => {
    if (!ws || !actionPrompt) return;
    
    ws.send('player_action', {
      handId: actionPrompt.handId,
      actionType,
      amount,
    });
    setActionPrompt(null);
  };

  const handleStartGame = () => {
    if (!ws || !roomId) return;
    ws.send('start_game', { roomId });
  };

  const handleSendChat = (message: string) => {
    if (!ws || !roomId) return;
    ws.send('chat_message', { roomId, message });
  };

  const handleMultiRunRequest = (runCount: 2 | 3) => {
    if (!ws || !multiRunModal.handId) return;
    ws.send('request_multi_run', {
      handId: multiRunModal.handId,
      desiredRunCount: runCount,
    });
    setMultiRunModal({ isOpen: false, isRequest: false });
  };

  const handleMultiRunAccept = () => {
    if (!ws || !multiRunModal.handId) return;
    ws.send('respond_multi_run', {
      handId: multiRunModal.handId,
      accepted: true,
      runCount: multiRunModal.requestedRunCount,
    });
    setMultiRunModal({ isOpen: false, isRequest: false });
  };

  const handleMultiRunReject = () => {
    if (!ws || !multiRunModal.handId) return;
    if (multiRunModal.isRequest) {
      ws.send('respond_multi_run', {
        handId: multiRunModal.handId,
        accepted: false,
      });
    }
    setMultiRunModal({ isOpen: false, isRequest: false });
  };

  return (
    <div className="min-h-screen bg-poker-dark flex items-center justify-center p-2 md:p-4 overflow-x-hidden">
      <div className="w-full max-w-6xl">
        {/* 테이블 영역 */}
        <div className="relative bg-poker-felt rounded-xl md:rounded-3xl p-4 md:p-8 mb-4 md:mb-8 shadow-2xl" style={{ aspectRatio: '16/9', minHeight: '300px' }}>
          {/* 플레이어 좌석들 (타원형 배치) */}
          <div className="absolute inset-0 flex items-center justify-center">
            {players.map((player, index) => {
              const totalSeats = Math.max(players.length, 6);
              const angle = (index * 360) / totalSeats - 90; // -90도로 시작 (위쪽부터)
              const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 180 : 280;
              const x = Math.cos((angle * Math.PI) / 180) * radius;
              const y = Math.sin((angle * Math.PI) / 180) * radius;
              
              return (
                <div
                  key={player.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                  }}
                >
                  <PlayerHUD
                    nickname={player.nickname}
                    stack={player.stack}
                    totalBet={player.totalBet}
                    isFolded={player.isFolded}
                    isAllIn={player.isAllIn}
                    isActive={player.seatIndex === actionPrompt?.nextActionPlayerIndex}
                    stats={player.stats}
                  />
                </div>
              );
            })}
          </div>

          {/* 중앙 보드 카드 */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex gap-2">
            {[...Array(5)].map((_, i) => (
              <Card
                key={i}
                code={boardCards[i]}
                faceDown={!boardCards[i]}
                size="md"
              />
            ))}
          </div>

          {/* 팟 표시 */}
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-yellow-400 text-2xl font-bold">
            Pot: ${pot}
          </div>
        </div>

        {/* Hero 영역 (하단 중앙) */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-center mb-4 text-white font-bold text-lg">Hero</div>
            {/* 홀카드 */}
            <div className="flex gap-3 justify-center">
              {holeCards.map((card, i) => (
                <Card key={i} code={card} faceDown={!card} size="lg" />
              ))}
              {holeCards.length === 0 && (
                <>
                  <Card code="" faceDown size="lg" />
                  <Card code="" faceDown size="lg" />
                </>
              )}
            </div>
          </div>
        </div>

        {/* 게임 시작 버튼 (호스트만) */}
        {isHost && currentStreet === 'LOBBY' && (
          <div className="flex justify-center mb-4">
            <button
              onClick={handleStartGame}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 rounded-lg text-white font-bold text-lg"
            >
              게임 시작
            </button>
          </div>
        )}

        {/* 액션 버튼 */}
        {actionPrompt && (
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="text-white text-lg font-bold mb-2">당신의 차례입니다!</div>
            <div className="flex justify-center gap-2 md:gap-4 flex-wrap">
              <button
                onClick={() => handleAction('FOLD')}
                className="px-4 md:px-8 py-3 md:py-4 bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-lg text-white font-bold text-sm md:text-lg min-w-[100px] md:min-w-[120px] min-h-[48px]"
              >
                FOLD
              </button>
              {actionPrompt.canCheck ? (
                <button
                  onClick={() => handleAction('CHECK')}
                  className="px-4 md:px-8 py-3 md:py-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg text-white font-bold text-sm md:text-lg min-w-[100px] md:min-w-[120px] min-h-[48px]"
                >
                  CHECK
                </button>
              ) : (
                <button
                  onClick={() => handleAction('CALL')}
                  className="px-4 md:px-8 py-3 md:py-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg text-white font-bold text-sm md:text-lg min-w-[100px] md:min-w-[120px] min-h-[48px]"
                >
                  CALL ${actionPrompt.callAmount || 0}
                </button>
              )}
              <button
                onClick={() => handleAction('BET', actionPrompt.minBet || 20)}
                className="px-4 md:px-8 py-3 md:py-4 bg-green-600 hover:bg-green-700 active:bg-green-800 rounded-lg text-white font-bold text-sm md:text-lg min-w-[100px] md:min-w-[120px] min-h-[48px]"
              >
                BET
              </button>
            </div>
          </div>
        )}

        {/* 연결 상태 */}
        <div className="mt-4 text-center">
          {connected ? (
            <span className="text-green-400">● 연결됨</span>
          ) : (
            <span className="text-red-400">● 연결 중...</span>
          )}
        </div>
      </div>

      {/* 채팅 컴포넌트 */}
      {roomId && <Chat roomId={roomId} onSendMessage={handleSendChat} messages={chatMessages} />}

      {/* 멀티런 모달 */}
      <MultiRunModal
        isOpen={multiRunModal.isOpen}
        isRequest={multiRunModal.isRequest}
        requestedRunCount={multiRunModal.requestedRunCount}
        onAccept={handleMultiRunAccept}
        onReject={handleMultiRunReject}
        onRequest={handleMultiRunRequest}
      />
    </div>
  );
}

