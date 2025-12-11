'use client';

interface HUDStats {
  handsPlayed: number;
  vpip: number;
  pfr: number;
  threeBet?: number;
  aggressionFreq?: number;
}

interface PlayerHUDProps {
  nickname: string;
  stack: number;
  totalBet: number;
  isFolded: boolean;
  isAllIn: boolean;
  isActive: boolean;
  stats?: HUDStats;
  className?: string;
}

export default function PlayerHUD({
  nickname,
  stack,
  totalBet,
  isFolded,
  isAllIn,
  isActive,
  stats,
  className = '',
}: PlayerHUDProps) {
  // VPIP에 따른 색상 (HOT/COLD)
  const getVpipColor = (vpip: number) => {
    if (vpip > 30) return 'bg-red-500'; // HOT (타이트)
    if (vpip < 20) return 'bg-blue-500'; // COLD (루즈)
    return 'bg-yellow-500'; // 중간
  };

  const vpipColor = stats ? getVpipColor(stats.vpip) : 'bg-gray-500';

  return (
    <div className={`relative ${className}`}>
      {/* 플레이어 아바타 */}
      <div
        className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${
          isActive ? 'border-yellow-400 ring-4 ring-yellow-400 ring-opacity-50' : 'border-gray-600'
        } ${isFolded ? 'opacity-50' : ''} ${isAllIn ? 'border-red-400' : ''}`}
        style={{
          background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
        }}
      >
        {/* HUD 링 (VPIP 표시) */}
        {stats && (
          <div
            className={`absolute -inset-2 rounded-full ${vpipColor} opacity-30 ${
              isActive ? 'animate-pulse' : ''
            }`}
          />
        )}
        <div className="text-white font-bold text-lg z-10">
          {nickname[0].toUpperCase()}
        </div>
      </div>

      {/* 플레이어 정보 */}
      <div className="absolute top-24 left-1/2 transform -translate-x-1/2 text-center whitespace-nowrap">
        <div className="text-white font-bold text-sm">{nickname}</div>
        <div className="text-yellow-400 text-xs">${stack.toLocaleString()}</div>
        {totalBet > 0 && (
          <div className="text-red-400 text-xs">Bet: ${totalBet}</div>
        )}
        {isFolded && (
          <div className="text-gray-400 text-xs mt-1">FOLDED</div>
        )}
        {isAllIn && (
          <div className="text-red-400 text-xs font-bold mt-1">ALL-IN</div>
        )}

        {/* HUD 통계 */}
        {stats && stats.handsPlayed > 0 && (
          <div className="mt-2 bg-black bg-opacity-70 rounded p-2 text-xs">
            <div className="text-gray-300">
              VPIP: <span className="text-white">{stats.vpip.toFixed(0)}%</span>
            </div>
            <div className="text-gray-300">
              PFR: <span className="text-white">{stats.pfr.toFixed(0)}%</span>
            </div>
            {stats.threeBet !== undefined && (
              <div className="text-gray-300">
                3B: <span className="text-white">{stats.threeBet.toFixed(0)}%</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

