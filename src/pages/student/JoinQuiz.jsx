import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function JoinQuiz() {
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);
  const { mockApi, dispatch, loadQuestions } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setPin(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleJoin = async () => {
    const pinCode = pin.join('');
    if (pinCode.length !== 6) {
      setError('Please enter a complete 6-digit PIN');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const test = await mockApi.getTestByPin(pinCode);
      if (!test) {
        setError('Invalid PIN or test is not active. Please check with your teacher.');
        setLoading(false);
        return;
      }
      const questions = await loadQuestions();
      dispatch({ type: 'SET_ACTIVE_TEST', payload: test });
      dispatch({
        type: 'SET_TEST_SESSION',
        payload: {
          testId: test.id,
          answers: {},
          currentQuestion: 0,
          startTime: Date.now(),
          duration: test.duration * 60,
        },
      });
      navigate('/student/quiz');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pin-page">
      <button
        onClick={() => navigate('/student')}
        style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.8 }}
      >
        <ArrowLeft size={20} /> Back
      </button>

      <div className="pin-container">
        <h1 className="pin-title">Enter Game PIN</h1>
        <p className="pin-subtitle">Join a quiz session — ask your teacher for the PIN</p>

        <div className="pin-input-group" onPaste={handlePaste}>
          {pin.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputRefs.current[i] = el)}
              className="pin-digit"
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
            />
          ))}
        </div>

        {error && (
          <p style={{ color: '#ff6b6b', marginBottom: '1rem', fontWeight: 500 }}>{error}</p>
        )}

        <button className="pin-join-btn" onClick={handleJoin} disabled={loading}>
          {loading ? 'Joining...' : 'Enter'}
        </button>

        <div style={{ marginTop: '3rem', color: 'rgba(255,255,255,0.5)', fontSize: '0.8125rem' }}>
          <p>Demo PINs: <strong style={{ color: 'white' }}>482917</strong> or <strong style={{ color: 'white' }}>739204</strong></p>
        </div>
      </div>
    </div>
  );
}
