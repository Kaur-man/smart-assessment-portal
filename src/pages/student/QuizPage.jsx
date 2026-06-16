import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDuration } from '../../services/mockApi';

const OPTION_COLORS = ['#e21b3c', '#1368ce', '#ffa602', '#26890c'];
const OPTION_SHAPES = ['▲', '◆', '●', '■'];

export default function QuizPage() {
  const { activeTest, testSession, questions, user, dispatch, mockApi } = useApp();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(testSession?.duration || 0);
  const [showConfirm, setShowConfirm] = useState(false);

  const currentIndex = testSession?.currentQuestion || 0;
  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const selectedAnswer = testSession?.answers?.[currentQuestion?.id];

  useEffect(() => {
    if (!activeTest || !testSession) {
      navigate('/student/join');
    }
  }, [activeTest, testSession, navigate]);

  useEffect(() => {
    if (!testSession) return;
    const elapsed = Math.floor((Date.now() - testSession.startTime) / 1000);
    const remaining = Math.max(0, testSession.duration - elapsed);
    setTimeLeft(remaining);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [testSession]);

  const selectAnswer = (optionIndex) => {
    dispatch({
      type: 'SET_TEST_SESSION',
      payload: {
        ...testSession,
        answers: { ...testSession.answers, [currentQuestion.id]: optionIndex },
      },
    });
  };

  const goToQuestion = (index) => {
    if (index >= 0 && index < totalQuestions) {
      dispatch({
        type: 'SET_TEST_SESSION',
        payload: { ...testSession, currentQuestion: index },
      });
    }
  };

  const handleSubmit = useCallback(async (autoSubmit = false) => {
    if (!autoSubmit && !showConfirm) {
      setShowConfirm(true);
      return;
    }

    let score = 0;
    const detailedAnswers = {};

    questions.forEach((q) => {
      const studentAnswer = testSession.answers[q.id];
      const isCorrect = studentAnswer === q.correctAnswer;
      if (isCorrect) score++;
      detailedAnswers[q.id] = {
        question: q.question,
        options: q.options,
        selected: studentAnswer,
        correct: q.correctAnswer,
        isCorrect,
      };
    });

    const timeTaken = Math.floor((Date.now() - testSession.startTime) / 1000);
    const result = {
      testId: activeTest.id,
      studentId: user.id,
      studentName: user.name,
      score,
      totalQuestions,
      percentage: Math.round((score / totalQuestions) * 100),
      timeTaken,
      answers: detailedAnswers,
    };

    await mockApi.submitTestResult(result);
    dispatch({ type: 'CLEAR_TEST_SESSION' });
    navigate('/student/results', { state: { result, testTitle: activeTest.title } });
  }, [showConfirm, questions, testSession, activeTest, user, mockApi, dispatch, navigate, totalQuestions]);

  if (!currentQuestion) return <div className="loading-page"><div className="spinner" /></div>;

  const answeredCount = Object.keys(testSession?.answers || {}).length;

  return (
    <div className="quiz-page">
      <div className="quiz-header">
        <div className="quiz-progress">
          Question {currentIndex + 1} of {totalQuestions}
        </div>
        <div className={`quiz-timer ${timeLeft <= 60 ? 'warning' : ''}`}>
          <Clock size={18} />
          {formatDuration(timeLeft)}
        </div>
        <div style={{ color: 'white', fontSize: '0.875rem' }}>
          {answeredCount}/{totalQuestions} answered
        </div>
      </div>

      <div className="quiz-body">
        <div className="quiz-question">{currentQuestion.question}</div>

        <div className="quiz-options">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              className={`quiz-option ${selectedAnswer === idx ? 'selected' : ''}`}
              style={{ background: OPTION_COLORS[idx] }}
              onClick={() => selectAnswer(idx)}
            >
              <span className="quiz-option-shape" style={{ background: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem' }}>
                {OPTION_SHAPES[idx]}
              </span>
              {option}
            </button>
          ))}
        </div>

        <div className="quiz-nav">
          <button className="quiz-nav-btn" onClick={() => goToQuestion(currentIndex - 1)} disabled={currentIndex === 0}>
            Previous
          </button>
          {currentIndex < totalQuestions - 1 ? (
            <button className="quiz-nav-btn primary" onClick={() => goToQuestion(currentIndex + 1)}>
              Next
            </button>
          ) : (
            <button className="quiz-nav-btn primary" onClick={() => handleSubmit(false)}>
              Submit Quiz
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.375rem', marginTop: '1.5rem', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 500 }}>
          {questions.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => goToQuestion(idx)}
              style={{
                width: 32, height: 32, borderRadius: 6, fontSize: '0.75rem', fontWeight: 600,
                background: idx === currentIndex ? 'white' : testSession.answers[q.id] !== undefined ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.15)',
                color: idx === currentIndex ? '#46178f' : 'white',
              }}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header"><h2>Submit Quiz?</h2></div>
            <div className="modal-body">
              <p>You've answered {answeredCount} of {totalQuestions} questions.</p>
              {answeredCount < totalQuestions && (
                <p style={{ color: 'var(--warning)', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  {totalQuestions - answeredCount} questions are unanswered.
                </p>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Continue Quiz</button>
              <button className="btn btn-primary" onClick={() => handleSubmit(true)}>Submit Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
