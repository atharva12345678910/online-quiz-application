import { useState, useEffect, useCallback } from 'react';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Question, UserProfile } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, CheckCircle2, XCircle, ChevronRight, Trophy, RotateCcw, Home } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizProps {
  category: string;
  user: UserProfile;
  onFinish: () => void;
  onExit: () => void;
}

export default function Quiz({ category, user, onFinish, onExit }: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userAnswers, setUserAnswers] = useState<{ question: string, selected: string, correct: string, isCorrect: boolean }[]>([]);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'questions'), where('category', '==', category));
      const querySnapshot = await getDocs(q);
      const fetchedQuestions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Question[];
      
      // Randomize and pick 10
      const shuffled = fetchedQuestions.sort(() => 0.5 - Math.random()).slice(0, 10);
      setQuestions(shuffled);
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(15);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (loading || showResult || isAnswered) return;

    if (timeLeft === 0) {
      handleAnswer(''); // Auto-submit empty answer on timeout
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading, showResult, isAnswered, handleNext]);

  const handleAnswer = (option: string) => {
    if (isAnswered) return;

    const currentQuestion = questions[currentIndex];
    const isCorrect = option === currentQuestion.correctAnswer;
    
    if (isCorrect) setScore(prev => prev + 1);
    
    setSelectedOption(option);
    setIsAnswered(true);
    setUserAnswers(prev => [...prev, {
      question: currentQuestion.question,
      selected: option,
      correct: currentQuestion.correctAnswer,
      isCorrect
    }]);

    // Auto-advance after 2 seconds if it was a timeout or user selected
    setTimeout(() => {
      handleNext();
    }, 2500);
  };

  const finishQuiz = async () => {
    setShowResult(true);
    const finalScore = (score / questions.length) * 100;
    
    if (finalScore >= 80) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    try {
      await addDoc(collection(db, 'leaderboard'), {
        username: user.username,
        score: Math.round(finalScore),
        category,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
        <p className="text-slate-500">Loading questions...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-20 glass rounded-3xl">
        <h3 className="text-xl font-bold mb-4">No questions found for this category.</h3>
        <button onClick={onExit} className="btn-primary">Go Back</button>
      </div>
    );
  }

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="space-y-8">
        <div className="glass rounded-3xl p-10 text-center space-y-6">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="w-12 h-12 text-primary" />
          </div>
          <div>
            <h2 className="text-3xl font-black mb-2">Quiz Completed!</h2>
            <p className="text-slate-500">You scored {score} out of {questions.length}</p>
          </div>
          <div className="text-6xl font-black text-primary">{percentage}%</div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button onClick={onExit} className="btn-primary flex items-center justify-center gap-2">
              <Home className="w-5 h-5" /> Home
            </button>
            <button onClick={onFinish} className="btn-primary bg-slate-900 dark:bg-slate-800 flex items-center justify-center gap-2">
              <Trophy className="w-5 h-5" /> Leaderboard
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold px-2">Review Answers</h3>
          {userAnswers.map((ans, idx) => (
            <div key={idx} className={`glass rounded-2xl p-5 border-l-4 ${ans.isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
              <p className="font-medium mb-2">{idx + 1}. {ans.question}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500">Your answer:</span>
                  <span className={ans.isCorrect ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                    {ans.selected || 'Timed out'}
                  </span>
                </div>
                {!ans.isCorrect && (
                  <div className="flex items-center gap-1">
                    <span className="text-slate-500">Correct:</span>
                    <span className="text-green-600 font-bold">{ans.correct}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Quiz Header */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {category}
          </span>
          <span className="text-slate-400 text-sm font-medium">
            Question {currentIndex + 1} of {questions.length}
          </span>
        </div>
        <div className={`flex items-center gap-2 font-mono font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-slate-600 dark:text-slate-400'}`}>
          <Timer className="w-5 h-5" />
          {timeLeft}s
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-primary" 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass rounded-3xl p-8 space-y-8"
        >
          <h3 className="text-2xl font-bold leading-tight">
            {currentQuestion.question}
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentQuestion.correctAnswer;
              const showCorrect = isAnswered && isCorrect;
              const showWrong = isAnswered && isSelected && !isCorrect;

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={isAnswered}
                  className={`
                    w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between group
                    ${!isAnswered ? 'border-slate-100 dark:border-slate-800 hover:border-primary hover:bg-primary/5' : ''}
                    ${showCorrect ? 'border-green-500 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400' : ''}
                    ${showWrong ? 'border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400' : ''}
                    ${isAnswered && !isSelected && !isCorrect ? 'opacity-50 border-slate-100 dark:border-slate-800' : ''}
                  `}
                >
                  <span className="font-medium">{option}</span>
                  {showCorrect && <CheckCircle2 className="w-6 h-6" />}
                  {showWrong && <XCircle className="w-6 h-6" />}
                </button>
              );
            })}
          </div>

          {isAnswered && currentQuestion.explanation && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-sm text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
            >
              <p className="font-bold text-slate-900 dark:text-slate-200 mb-1">Explanation:</p>
              {currentQuestion.explanation}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
