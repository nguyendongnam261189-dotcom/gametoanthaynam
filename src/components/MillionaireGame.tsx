import React, { useState, useEffect, useCallback } from 'react';
import { Question } from '../types';
import MathText from './MathText';
import soundService from '../services/soundService';

interface MillionaireGameProps {
  questions: Question[];
  onGameEnd: (score: number, total: number) => void;
}

const PRIZE_LEVELS = [
  '100', '200', '300', '500', '1.000',
  '2.000', '4.000', '8.000', '16.000', '32.000',
  '64.000', '125.000', '250.000', '500.000', '1.000.000'
];

const MillionaireGame: React.FC<MillionaireGameProps> = ({ questions, onGameEnd }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canAnswer, setCanAnswer] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [usedFiftyFifty, setUsedFiftyFifty] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState<string[]>([]);
  const [confetti, setConfetti] = useState<{ id: number; left: number; color: string }[]>([]);

  const currentQuestion = questions[currentIndex];
  const prizeIndex = Math.min(currentIndex, PRIZE_LEVELS.length - 1);

  // Timer
  useEffect(() => {
    if (gameOver || showResult || !canAnswer) return;

    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameOver, showResult, canAnswer]);

  // Handle timeout
  const handleTimeout = useCallback(() => {
    setCanAnswer(false);
    setShowResult(true);
    setIsCorrect(false);
    soundService.playIncorrect();
    
    setTimeout(() => {
      setGameOver(true);
      onGameEnd(score, questions.length);
    }, 2000);
  }, [score, questions.length, onGameEnd]);

  // Select answer
  const handleSelectAnswer = (letter: string) => {
    if (!canAnswer || showResult) return;

    soundService.playSelect();
    setSelectedAnswer(letter);
    setCanAnswer(false);

    // Wait 1 second then show result
    setTimeout(() => {
      const correct = currentQuestion.correctAnswer?.toUpperCase() === letter.toUpperCase();
      setIsCorrect(correct);
      setShowResult(true);

      if (correct) {
        soundService.playCorrect();
        setScore(prev => prev + 1);
        createConfetti();

        // Next question after delay
        setTimeout(() => {
          if (currentIndex < questions.length - 1) {
            nextQuestion();
          } else {
            // Game won!
            soundService.playWin();
            setGameOver(true);
            onGameEnd(score + 1, questions.length);
          }
        }, 2000);
      } else {
        soundService.playIncorrect();
        
        setTimeout(() => {
          setGameOver(true);
          onGameEnd(score, questions.length);
        }, 2000);
      }
    }, 1000);
  };

  // Next question
  const nextQuestion = () => {
    setCurrentIndex(prev => prev + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setTimeLeft(30);
    setCanAnswer(true);
    setHiddenOptions([]);
  };

  // 50:50 lifeline
  const useFiftyFifty = () => {
    if (usedFiftyFifty || !canAnswer) return;

    setUsedFiftyFifty(true);
    const correctAnswer = currentQuestion.correctAnswer?.toUpperCase();
    const wrongOptions = currentQuestion.options
      .filter(opt => opt.letter.toUpperCase() !== correctAnswer)
      .map(opt => opt.letter);

    // Hide 2 wrong options randomly
    const shuffled = wrongOptions.sort(() => Math.random() - 0.5);
    setHiddenOptions(shuffled.slice(0, 2));
  };

  // Toggle mute
  const toggleMute = () => {
    const muted = soundService.toggleMute();
    setIsMuted(muted);
  };

  // Create confetti effect
  const createConfetti = () => {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffd700'];
    const newConfetti = Array.from({ length: 30 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setConfetti(newConfetti);
    setTimeout(() => setConfetti([]), 3000);
  };

  // Restart game
  const restartGame = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setScore(0);
    setGameOver(false);
    setTimeLeft(30);
    setCanAnswer(true);
    setUsedFiftyFifty(false);
    setHiddenOptions([]);
  };

  if (gameOver) {
    return (
      <div className="millionaire-bg min-h-screen flex items-center justify-center">
        <div className="bg-gradient-to-b from-blue-900 to-blue-950 p-8 rounded-2xl border-2 border-blue-500 text-center max-w-md">
          <div className="text-6xl mb-4">
            {score === questions.length ? '🏆' : score >= questions.length / 2 ? '🎉' : '😢'}
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            {score === questions.length ? 'CHIẾN THẮNG!' : 'KẾT THÚC!'}
          </h2>
          <div className="text-yellow-400 text-xl mb-2">
            Bạn đã trả lời đúng
          </div>
          <div className="text-5xl font-bold text-green-400 mb-4">
            {score}/{questions.length}
          </div>
          <div className="text-yellow-300 text-lg mb-6">
            Giải thưởng: {PRIZE_LEVELS[Math.max(0, score - 1)] || '0'} điểm
          </div>
          <button
            onClick={restartGame}
            className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-full hover:scale-105 transition"
          >
            🔄 Chơi lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="millionaire-bg min-h-screen relative overflow-hidden">
      {/* Confetti */}
      {confetti.map(c => (
        <div
          key={c.id}
          className="fixed w-3 h-3 rounded-full animate-confetti pointer-events-none"
          style={{
            left: `${c.left}%`,
            top: '-20px',
            backgroundColor: c.color,
            animationDelay: `${Math.random() * 0.5}s`
          }}
        />
      ))}

      {/* Header */}
      <div className="flex justify-between items-center p-4">
        {/* Timer */}
        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold
          ${timeLeft <= 5 ? 'bg-red-600 animate-pulse' : 'bg-blue-800'} border-4 border-blue-400 text-white`}>
          {timeLeft}
        </div>

        {/* Tools */}
        <div className="flex gap-3">
          <button
            onClick={useFiftyFifty}
            disabled={usedFiftyFifty}
            className={`px-4 py-2 rounded-lg font-bold transition ${
              usedFiftyFifty 
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-blue-700 text-white hover:bg-blue-600 border-2 border-blue-400'
            }`}
          >
            50:50
          </button>
          <button
            onClick={toggleMute}
            className="px-4 py-2 bg-blue-700 rounded-lg text-white hover:bg-blue-600 border-2 border-blue-400"
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>

        {/* Score */}
        <div className="bg-gradient-to-r from-yellow-600 to-yellow-500 px-6 py-2 rounded-full text-black font-bold">
          💰 {PRIZE_LEVELS[prizeIndex]} điểm
        </div>
      </div>

      {/* Question counter */}
      <div className="text-center text-blue-300 mb-4">
        Câu {currentIndex + 1}/{questions.length}
      </div>

      {/* Question */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 border-2 border-blue-500 rounded-2xl p-6 mb-8 shadow-2xl">
          <div className="text-white text-xl md:text-2xl text-center leading-relaxed">
            <MathText text={currentQuestion.text} className="text-white" />
          </div>
          
          {/* Question Images */}
          {currentQuestion.images && currentQuestion.images.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {currentQuestion.images.map((img, idx) => (
                <img
                  key={img.id || idx}
                  src={`data:${img.contentType};base64,${img.base64}`}
                  alt={`Hình ${idx + 1}`}
                  className="max-h-60 rounded-lg border-2 border-blue-400 shadow-lg"
                  style={{ maxWidth: '90%' }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQuestion.options.map((option) => {
            const isHidden = hiddenOptions.includes(option.letter);
            const isSelected = selectedAnswer?.toUpperCase() === option.letter.toUpperCase();
            const isCorrectAnswer = currentQuestion.correctAnswer?.toUpperCase() === option.letter.toUpperCase();
            
            let bgClass = 'option-hexagon';
            if (showResult) {
              if (isCorrectAnswer) {
                bgClass = 'option-hexagon correct';
              } else if (isSelected && !isCorrect) {
                bgClass = 'option-hexagon incorrect';
              }
            } else if (isSelected) {
              bgClass = 'option-hexagon selected';
            }

            if (isHidden) {
              return (
                <div key={option.letter} className="h-16 md:h-20 opacity-0" />
              );
            }

            return (
              <button
                key={option.letter}
                onClick={() => handleSelectAnswer(option.letter)}
                disabled={!canAnswer || showResult}
                className={`${bgClass} px-6 py-4 min-h-[60px] md:min-h-[80px] flex items-center text-white text-left relative`}
              >
                <span className="text-yellow-400 font-bold text-xl mr-4 flex-shrink-0">
                  {option.letter}:
                </span>
                <span className="flex-1">
                  <MathText text={option.text} className="text-white" />
                </span>
                
                {showResult && isCorrectAnswer && (
                  <span className="absolute right-4 text-2xl">✓</span>
                )}
                {showResult && isSelected && !isCorrect && (
                  <span className="absolute right-4 text-2xl">✗</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Prize ladder (mobile hidden) */}
      <div className="hidden lg:block fixed right-4 top-1/2 -translate-y-1/2 bg-blue-900/90 p-3 rounded-xl border border-blue-500">
        <div className="text-yellow-400 text-center mb-2 text-sm font-bold">GIẢI THƯỞNG</div>
        {[...PRIZE_LEVELS].reverse().slice(0, 10).map((prize, idx) => {
          const actualIdx = PRIZE_LEVELS.length - 1 - idx;
          const isCurrent = actualIdx === prizeIndex;
          const isPassed = actualIdx < prizeIndex;
          
          return (
            <div
              key={prize}
              className={`px-3 py-1 text-xs text-right rounded ${
                isCurrent 
                  ? 'bg-yellow-500 text-black font-bold' 
                  : isPassed 
                    ? 'text-green-400' 
                    : 'text-blue-300'
              }`}
            >
              {prize}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MillionaireGame;
