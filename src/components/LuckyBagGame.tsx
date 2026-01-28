import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import MathText from './MathText';
import soundService from '../services/soundService';

interface LuckyBagGameProps {
  questions: Question[];
  onGameEnd: (score: number, total: number) => void;
}

const BAG_IMAGES = [
  '🎁', '🎀', '🛍️', '📦', '🎊', '🎈', '🎉', '💝', '🎯', '⭐'
];

const BAG_COLORS = [
  'from-red-500 to-pink-500',
  'from-blue-500 to-purple-500',
  'from-green-500 to-teal-500',
  'from-yellow-500 to-orange-500',
  'from-indigo-500 to-purple-500',
  'from-pink-500 to-rose-500',
];

const LuckyBagGame: React.FC<LuckyBagGameProps> = ({ questions, onGameEnd }) => {
  const [openedBags, setOpenedBags] = useState<Set<number>>(new Set());
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [confetti, setConfetti] = useState<{ id: number; left: number; color: string }[]>([]);

  const totalAnswered = openedBags.size;
  const isGameOver = totalAnswered === questions.length;

  useEffect(() => {
    if (isGameOver) {
      if (score === questions.length) {
        soundService.playWin();
      } else {
        soundService.playGameOver();
      }
      onGameEnd(score, questions.length);
    }
  }, [isGameOver, score, questions.length, onGameEnd]);

  // Open a bag
  const openBag = (index: number) => {
    if (openedBags.has(index)) return;

    soundService.playSelect();
    setCurrentQuestion(questions[index]);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setShowModal(true);
  };

  // Submit answer
  const submitAnswer = () => {
    if (!selectedAnswer || !currentQuestion) return;

    const correct = currentQuestion.correctAnswer?.toUpperCase() === selectedAnswer.toUpperCase();
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      soundService.playCorrect();
      setScore(prev => prev + 1);
      createConfetti();
    } else {
      soundService.playIncorrect();
    }

    // Mark bag as opened
    const qIndex = questions.findIndex(q => q.number === currentQuestion.number);
    setOpenedBags(prev => new Set([...prev, qIndex]));
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
  };

  // Toggle mute
  const toggleMute = () => {
    const muted = soundService.toggleMute();
    setIsMuted(muted);
  };

  // Create confetti
  const createConfetti = () => {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffd700'];
    const newConfetti = Array.from({ length: 20 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setConfetti(newConfetti);
    setTimeout(() => setConfetti([]), 3000);
  };

  // Restart game
  const restartGame = () => {
    setOpenedBags(new Set());
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setScore(0);
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 relative overflow-hidden">
      {/* Confetti */}
      {confetti.map(c => (
        <div
          key={c.id}
          className="fixed w-3 h-3 rounded-full animate-confetti pointer-events-none z-50"
          style={{
            left: `${c.left}%`,
            top: '-20px',
            backgroundColor: c.color,
            animationDelay: `${Math.random() * 0.5}s`
          }}
        />
      ))}

      {/* Header */}
      <div className="bg-black/30 p-4 sticky top-0 z-40 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            🎁 Xé Túi Mù
          </h1>
          
          <div className="flex items-center gap-4">
            <div className="bg-white/20 px-4 py-2 rounded-full text-white">
              <span className="text-green-400 font-bold">{score}</span>
              <span className="text-white/70"> / {questions.length}</span>
            </div>
            
            <button
              onClick={toggleMute}
              className="p-2 bg-white/20 rounded-full text-white hover:bg-white/30 transition"
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="max-w-6xl mx-auto px-4 mt-4">
        <div className="h-3 bg-black/30 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all duration-500"
            style={{ width: `${(totalAnswered / questions.length) * 100}%` }}
          />
        </div>
        <div className="text-white/70 text-sm mt-1 text-center">
          Đã mở: {totalAnswered}/{questions.length} túi
        </div>
      </div>

      {/* Bags Grid */}
      <div className="max-w-6xl mx-auto p-4 mt-4">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {questions.map((_, index) => {
            const isOpened = openedBags.has(index);
            const bagEmoji = BAG_IMAGES[index % BAG_IMAGES.length];
            const bagColor = BAG_COLORS[index % BAG_COLORS.length];
            
            return (
              <div
                key={index}
                onClick={() => !isOpened && openBag(index)}
                className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${
                  isOpened 
                    ? 'bg-gray-700/50 cursor-not-allowed opacity-50' 
                    : `bg-gradient-to-br ${bagColor} cursor-pointer hover:scale-110 hover:rotate-3 shadow-lg hover:shadow-2xl`
                }`}
              >
                {/* Bag number */}
                <div className="absolute top-1 right-2 bg-black/30 text-white text-xs px-2 py-0.5 rounded-full">
                  {index + 1}
                </div>
                
                {/* Bag content */}
                <div className={`text-4xl md:text-5xl ${isOpened ? 'grayscale' : 'animate-bounce'}`}>
                  {bagEmoji}
                </div>
                
                {isOpened && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl opacity-80">✓</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Game Over */}
      {isGameOver && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-800 to-indigo-900 p-8 rounded-3xl border-2 border-purple-400 text-center max-w-md animate-bounce-in">
            <div className="text-7xl mb-4">
              {score === questions.length ? '🏆' : score >= questions.length / 2 ? '🎉' : '💪'}
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              {score === questions.length ? 'HOÀN HẢO!' : 'KẾT THÚC!'}
            </h2>
            <div className="text-purple-200 text-xl mb-2">
              Số câu đúng
            </div>
            <div className="text-5xl font-bold text-green-400 mb-6">
              {score}/{questions.length}
            </div>
            <div className="text-lg text-purple-200 mb-6">
              Tỷ lệ: {Math.round((score / questions.length) * 100)}%
            </div>
            <button
              onClick={restartGame}
              className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold rounded-full hover:scale-105 transition"
            >
              🔄 Chơi lại
            </button>
          </div>
        </div>
      )}

      {/* Question Modal */}
      {showModal && currentQuestion && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-bounce-in">
            {/* Question header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-t-3xl relative">
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 text-white/80 hover:text-white text-2xl"
              >
                ✕
              </button>
              <div className="text-white text-center">
                <span className="bg-white/20 px-4 py-1 rounded-full text-sm">
                  Câu {currentQuestion.number}
                </span>
              </div>
            </div>

            {/* Question content */}
            <div className="p-6">
              <div className="text-gray-800 text-lg mb-4 leading-relaxed">
                <MathText text={currentQuestion.text} />
              </div>
              
              {/* Question Images */}
              {currentQuestion.images && currentQuestion.images.length > 0 && (
                <div className="mb-6 flex flex-wrap justify-center gap-3">
                  {currentQuestion.images.map((img, idx) => (
                    <img
                      key={img.id || idx}
                      src={`data:${img.contentType};base64,${img.base64}`}
                      alt={`Hình ${idx + 1}`}
                      className="max-h-52 rounded-lg border-2 border-purple-300 shadow-md"
                      style={{ maxWidth: '90%' }}
                    />
                  ))}
                </div>
              )}

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map(option => {
                  const isSelected = selectedAnswer?.toUpperCase() === option.letter.toUpperCase();
                  const isCorrectAnswer = currentQuestion.correctAnswer?.toUpperCase() === option.letter.toUpperCase();
                  
                  let bgClass = 'bg-gray-100 hover:bg-purple-100 border-gray-200';
                  
                  if (showResult) {
                    if (isCorrectAnswer) {
                      bgClass = 'bg-green-100 border-green-500';
                    } else if (isSelected && !isCorrect) {
                      bgClass = 'bg-red-100 border-red-500';
                    }
                  } else if (isSelected) {
                    bgClass = 'bg-purple-100 border-purple-500';
                  }

                  return (
                    <button
                      key={option.letter}
                      onClick={() => !showResult && setSelectedAnswer(option.letter)}
                      disabled={showResult}
                      className={`w-full p-4 rounded-xl border-2 text-left flex items-center transition ${bgClass}`}
                    >
                      <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mr-4 flex-shrink-0 ${
                        showResult && isCorrectAnswer 
                          ? 'bg-green-500 text-white' 
                          : showResult && isSelected && !isCorrect
                            ? 'bg-red-500 text-white'
                            : isSelected
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-300 text-gray-700'
                      }`}>
                        {option.letter}
                      </span>
                      <span className="flex-1 text-gray-800">
                        <MathText text={option.text} />
                      </span>
                      {showResult && isCorrectAnswer && (
                        <span className="text-green-500 text-xl ml-2">✓</span>
                      )}
                      {showResult && isSelected && !isCorrect && (
                        <span className="text-red-500 text-xl ml-2">✗</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Result message */}
              {showResult && (
                <div className={`mt-6 p-4 rounded-xl text-center ${
                  isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {isCorrect ? (
                    <div>
                      <span className="text-2xl mr-2">🎉</span>
                      Chính xác! Bạn thật giỏi!
                    </div>
                  ) : (
                    <div>
                      <span className="text-2xl mr-2">😔</span>
                      Sai rồi! Đáp án đúng là: <strong>{currentQuestion.correctAnswer}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex gap-3">
                {!showResult ? (
                  <button
                    onClick={submitAnswer}
                    disabled={!selectedAnswer}
                    className={`flex-1 py-3 rounded-xl font-bold text-white transition ${
                      selectedAnswer
                        ? 'bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600'
                        : 'bg-gray-300 cursor-not-allowed'
                    }`}
                  >
                    ✓ Xác nhận
                  </button>
                ) : (
                  <button
                    onClick={closeModal}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 transition"
                  >
                    Tiếp tục →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LuckyBagGame;
