import React, { useState, useRef } from 'react';
import { Question, GameMode } from './types';
import { parseWordToExam, validateExamData } from './services/simpleWordParser';
import MillionaireGame from './components/MillionaireGame';
import LuckyBagGame from './components/LuckyBagGame';

function App() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [examTitle, setExamTitle] = useState<string>('');
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.docx')) {
      setError('Vui lòng chọn file Word (.docx)');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const examData = await parseWordToExam(file);
      const validation = validateExamData(examData);

      if (!validation.valid && examData.questions.length === 0) {
        setError('File không hợp lệ:\n' + validation.errors.join('\n'));
        setIsLoading(false);
        return;
      }

      if (validation.errors.length > 0) {
        console.warn('Cảnh báo:', validation.errors);
      }

      // Shuffle questions for randomness
      const shuffledQuestions = [...examData.questions].sort(() => Math.random() - 0.5);
      
      setQuestions(shuffledQuestions);
      setExamTitle(examData.title);
      setGameMode(null);
    } catch (err) {
      console.error('Parse error:', err);
      setError('Lỗi khi đọc file: ' + (err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle game end
  const handleGameEnd = (_score: number, _total: number) => {
    // Game đã kết thúc, người chơi có thể chọn chơi lại
  };

  // Reset to game selection
  const resetToSelection = () => {
    setGameMode(null);
  };

  // Reset everything
  const resetAll = () => {
    setQuestions([]);
    setExamTitle('');
    setGameMode(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // If no questions loaded, show upload screen
  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-900 via-teal-800 to-cyan-900 flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          {/* Logo */}
          <div className="text-center mb-10">
            <div className="text-8xl mb-4">🎮</div>
            <h1 className="text-4xl font-bold text-white mb-2">Exam Game</h1>
            <p className="text-teal-200 text-lg">Học mà chơi - Chơi mà học</p>
          </div>

          {/* Upload Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">
              📤 Tải đề thi
            </h2>
            <p className="text-teal-200 text-center mb-6">
              Chọn file Word (.docx) chứa câu hỏi trắc nghiệm
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".docx"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            
            <label
              htmlFor="file-upload"
              className={`block w-full py-4 rounded-xl text-center font-bold text-lg cursor-pointer transition ${
                isLoading
                  ? 'bg-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Đang xử lý...
                </span>
              ) : (
                '📂 Chọn file Word'
              )}
            </label>

            {error && (
              <div className="mt-4 p-4 bg-red-500/20 border border-red-500 rounded-xl text-red-200 text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Format guide */}
            <div className="mt-6 p-4 bg-white/5 rounded-xl text-teal-200 text-sm">
              <p className="font-bold mb-2">📝 Định dạng file:</p>
              <ul className="space-y-1 ml-4 list-disc">
                <li>Câu hỏi: Câu 1. [nội dung]</li>
                <li>Phương án: A. [nội dung], B. [nội dung]...</li>
                <li>Đáp án đúng: <span className="underline">Gạch chân chữ cái</span></li>
                <li>Hỗ trợ LaTeX: $công thức$</li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-teal-300 mt-8 text-sm">
            Powered by React + Vite • Made with ❤️
          </p>
        </div>
      </div>
    );
  }

  // If game mode selected, show the game
  if (gameMode) {
    return (
      <div className="min-h-screen">
        {/* Back button */}
        <button
          onClick={resetToSelection}
          className="fixed top-4 left-4 z-50 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition"
        >
          ← Quay lại
        </button>

        {gameMode === 'millionaire' ? (
          <MillionaireGame questions={questions} onGameEnd={handleGameEnd} />
        ) : (
          <LuckyBagGame questions={questions} onGameEnd={handleGameEnd} />
        )}
      </div>
    );
  }

  // Show game selection
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-900 via-teal-800 to-cyan-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">🎮 Chọn trò chơi</h1>
          <p className="text-teal-200">
            {examTitle} • {questions.length} câu hỏi
          </p>
        </div>

        {/* Game selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Millionaire */}
          <button
            onClick={() => setGameMode('millionaire')}
            className="bg-gradient-to-br from-blue-900 to-blue-950 p-6 rounded-2xl border-2 border-blue-500 text-left hover:scale-105 transition group"
          >
            <div className="text-6xl mb-4 group-hover:animate-bounce">💰</div>
            <h2 className="text-2xl font-bold text-white mb-2">Ai Là Triệu Phú</h2>
            <p className="text-blue-200 text-sm">
              Trả lời từng câu để leo lên đỉnh vinh quang!
              Timer 30 giây, trợ giúp 50:50.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-blue-800 rounded text-xs text-blue-200">⏱️ Timer</span>
              <span className="px-2 py-1 bg-blue-800 rounded text-xs text-blue-200">🎯 50:50</span>
              <span className="px-2 py-1 bg-blue-800 rounded text-xs text-blue-200">🔊 Âm thanh</span>
            </div>
          </button>

          {/* Lucky Bag */}
          <button
            onClick={() => setGameMode('luckybag')}
            className="bg-gradient-to-br from-orange-700 to-amber-900 p-6 rounded-2xl border-2 border-orange-400 text-left hover:scale-105 transition group"
          >
            <div className="text-6xl mb-4 group-hover:animate-bounce">🎁</div>
            <h2 className="text-2xl font-bold text-white mb-2">Xé Túi Mù</h2>
            <p className="text-orange-200 text-sm">
              Chọn túi bất kỳ để mở câu hỏi ngẫu nhiên.
              Không giới hạn thời gian, chơi thoải mái!
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-orange-800 rounded text-xs text-orange-200">🎲 Ngẫu nhiên</span>
              <span className="px-2 py-1 bg-orange-800 rounded text-xs text-orange-200">♾️ Không timer</span>
              <span className="px-2 py-1 bg-orange-800 rounded text-xs text-orange-200">🔊 Âm thanh</span>
            </div>
          </button>
        </div>

        {/* Actions */}
        <div className="mt-8 text-center">
          <button
            onClick={resetAll}
            className="px-6 py-2 text-teal-300 hover:text-white transition"
          >
            ⬅️ Tải file khác
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
