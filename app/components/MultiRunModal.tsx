'use client';

interface MultiRunModalProps {
  isOpen: boolean;
  isRequest: boolean; // 요청인지 응답인지
  requestedRunCount?: number;
  onAccept: () => void;
  onReject: () => void;
  onRequest: (runCount: 2 | 3) => void;
}

export default function MultiRunModal({
  isOpen,
  isRequest,
  requestedRunCount,
  onAccept,
  onReject,
  onRequest,
}: MultiRunModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-900 border-2 border-yellow-400 rounded-lg p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-yellow-400 mb-4 text-center">
          멀티런 {isRequest ? '요청' : '제안'}
        </h2>

        {isRequest ? (
          <>
            <p className="text-white mb-6 text-center">
              상대방이 <span className="text-yellow-400 font-bold">{requestedRunCount}회</span> 런을 요청했습니다.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={onAccept}
                className="px-8 py-3 bg-green-600 hover:bg-green-700 rounded-lg text-white font-bold"
              >
                수락
              </button>
              <button
                onClick={onReject}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white font-bold"
              >
                거절
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-white mb-6 text-center">
              몇 회 런을 하시겠습니까?
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => onRequest(2)}
                className="px-6 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-bold text-lg"
              >
                Run Twice (2회)
              </button>
              <button
                onClick={() => onRequest(3)}
                className="px-6 py-4 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-bold text-lg"
              >
                Run Thrice (3회)
              </button>
              <button
                onClick={onReject}
                className="px-6 py-4 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-bold text-lg"
              >
                취소 (1회만)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

