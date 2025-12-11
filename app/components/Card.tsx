'use client';

interface CardProps {
  code: string; // 예: "AS", "KH", "2C"
  faceDown?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-10 h-14 text-xs',
  md: 'w-16 h-24 text-base',
  lg: 'w-20 h-28 text-lg',
};

export default function Card({ code, faceDown = false, size = 'md', className = '' }: CardProps) {
  if (faceDown || !code) {
    return (
      <div
        className={`${sizeClasses[size]} bg-blue-900 border-2 border-blue-700 rounded flex items-center justify-center ${className}`}
      >
        <div className="text-blue-300 text-center">
          <div className="font-bold">?</div>
        </div>
      </div>
    );
  }

  const rank = code[0];
  const suit = code[1];

  const suitSymbols: Record<string, string> = {
    S: '♠', // 스페이드 (검정)
    H: '♥', // 하트 (빨강)
    D: '♦', // 다이아몬드 (빨강)
    C: '♣', // 클럽 (검정)
  };

  const suitColors: Record<string, string> = {
    S: 'text-black',
    H: 'text-red-600',
    D: 'text-red-600',
    C: 'text-black',
  };

  const suitSymbol = suitSymbols[suit] || suit;
  const suitColor = suitColors[suit] || 'text-gray-700';

  return (
    <div
      className={`${sizeClasses[size]} bg-white border-2 border-gray-800 rounded flex flex-col items-center justify-center shadow-lg ${className}`}
    >
      <div className={`font-bold ${rank === 'T' ? 'text-sm' : ''} ${suitColor}`}>
        {rank === 'T' ? '10' : rank}
      </div>
      <div className={`text-2xl ${suitColor}`}>{suitSymbol}</div>
    </div>
  );
}

