/**
 * AnswerRiddlePage Component (M-9)
 * Displays a riddle and allows user to submit an answer
 * Uses StorySessionContext to maintain session-level riddle locking
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, useNotification } from '../hooks';
import { useStorySession } from '../context/StorySessionContext';
import { Button, Input, Card, Loader } from '../components';
import HintModal from '../components/HintModal';
import CorrectAnswerModal from '../components/CorrectAnswerModal';
import IncorrectAnswerModal from '../components/IncorrectAnswerModal';
import { answerApi } from '../api';
import { VALIDATION_RULES } from '../utils/constants';
import { validateAnswer } from '../utils/validators';
import './AnswerRiddlePage.css';

const AnswerRiddlePage = () => {
  const { riddleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { showError } = useNotification();

  // Get session-level riddle locking from context
  const { markRiddleSolved, markRiddleFailed } = useStorySession();

  // Get riddle data from location state or Cypress test data (for E2E testing)
  const cypressTestData = typeof window !== 'undefined' ? window.__CYPRESS_RIDDLE_STATE__ : null;
  const stateData = location.state || cypressTestData;
  
  const [riddle] = useState(stateData?.riddle || null);
  const [storyId] = useState(stateData?.storyId);
  const [currentPanelIndex] = useState(stateData?.currentPanelIndex !== undefined ? stateData.currentPanelIndex : 0);
  const [returnPath] = useState(stateData?.returnPath);
  const [loading, setLoading] = useState(!stateData?.riddle);
  const [submitting, setSubmitting] = useState(false);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [maxAttempts] = useState(3);
  const [isExhausted, setIsExhausted] = useState(false);

  const [showHint, setShowHint] = useState(false);
  const [showCorrect, setShowCorrect] = useState(false);
  const [showIncorrect, setShowIncorrect] = useState(false);
  const [showMaxLengthWarning, setShowMaxLengthWarning] = useState(false);

  useEffect(() => {
    // If no riddle data was passed, redirect back
    if (!riddle || !storyId) {
      showError('No riddle data found. Redirecting...');
      navigate(-1);
    } else {
      setLoading(false);
    }
  }, [riddle, storyId, riddleId, navigate, showError]);

  const handleRequestHint = async () => {
    setShowHint(true);
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();

    if (!answer.trim()) {
      setError('Please enter an answer');
      return;
    }

    // Validate answer length
    const validation = validateAnswer(answer);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Use the existing answer API endpoint
      const response = await answerApi.submitAnswer(user.id, storyId, riddleId, {
        answerText: answer.trim(),
        attemptNumber: attempts + 1
      });

      // Backend returns success even for wrong answers
      // Check the response to determine if correct
      if (response.isCorrect || answer.trim().toLowerCase() === riddle.correctAnswer?.toLowerCase()) {
        setShowCorrect(true);
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        if (newAttempts >= maxAttempts) {
          setIsExhausted(true);
          showError('Maximum attempts reached. Try again later.');
        }
        setShowIncorrect(true);
        setAnswer('');
      }
    } catch (err) {
      // If the API throws an error, it might mean incorrect answer
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= maxAttempts) {
        setIsExhausted(true);
        showError('Maximum attempts reached.');
      }
      setShowIncorrect(true);
      setAnswer('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCorrectAnswerClose = () => {
    setShowCorrect(false);
    // Mark this riddle as solved in session context
    markRiddleSolved(riddleId);
    
    if (returnPath) {
      navigate(returnPath, { 
        state: { 
          currentPanelIndex
        }
      });
    } else {
      navigate(-1);
    }
  };

  const handleRetry = () => {
    setShowIncorrect(false);
  };

  const handleGoBack = () => {
    setShowIncorrect(false);
    
    // Check if we've exhausted all attempts
    const exhaustedAttempts = isExhausted || attempts >= maxAttempts;
    
    // Mark riddle as failed in session context if attempts exhausted
    if (exhaustedAttempts) {
      markRiddleFailed(riddleId);
    }
    
    if (returnPath) {
      navigate(returnPath, { 
        state: { 
          currentPanelIndex
        }
      });
    } else {
      navigate(-1);
    }
  };

  if (loading) {
    return (
      <div className="answer-riddle-loading">
        <Loader size="large" />
      </div>
    );
  }

  if (!riddle) {
    return (
      <div className="answer-riddle-error">
        <h2>Riddle Not Found</h2>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const canAttemptMore = attempts < maxAttempts;

  return (
    <div className="answer-riddle-page">
      <div className="answer-riddle-container">
        {/* Left Side - Riddle Description */}
        <div className="riddle-description-section">
          <Card className="riddle-card">
            <h1 className="riddle-title">Riddle #{riddle.id}</h1>

            <div className="riddle-content">
              <p className="riddle-text">{riddle.riddleContent || riddle.riddle_content}</p>

              {riddle.hints && riddle.hints.length > 0 && (
                <div className="riddle-hint-box">
                  <p><strong>💡 Hint:</strong> Click the Hint button below for guidance</p>
                </div>
              )}
            </div>

            <div className="riddle-progress">
              <div className="progress-label">
                Attempts: <strong>{attempts} / {maxAttempts}</strong>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${(attempts / maxAttempts) * 100}%` }}
                />
              </div>
            </div>

            <div className="riddle-actions">
              <Button
                variant="secondary"
                size="large"
                fullWidth
                onClick={handleRequestHint}
                disabled={!riddle.hints || riddle.hints.length === 0}
              >
                💡 Get Hint
              </Button>
              <Button
                variant="ghost"
                size="large"
                fullWidth
                onClick={() => navigate(-1)}
              >
                ← Go Back
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Side - Image and Answer Form */}
        <div className="riddle-answer-section">
          {riddle.image_url && (
            <Card className="riddle-image-card">
              <img src={riddle.image_url} alt={`Riddle ${riddle.id}`} className="riddle-image" />
            </Card>
          )}

          <Card className="riddle-form-card">
            <h2 className="form-title">Submit Your Answer</h2>

            <form onSubmit={handleSubmitAnswer} className="answer-form">
              <Input
                label="Your Answer"
                name="answer"
                type="text"
                placeholder="Type your answer here..."
                value={answer}
                onChange={(e) => {
                  const newValue = e.target.value;
                  setAnswer(newValue);
                  // Show warning if trying to type at max length
                  if (newValue.length >= VALIDATION_RULES.ANSWER.MAX_LENGTH) {
                    setShowMaxLengthWarning(true);
                    setTimeout(() => setShowMaxLengthWarning(false), 3000);
                  } else {
                    setShowMaxLengthWarning(false);
                  }
                }}
                error={error}
                disabled={!canAttemptMore}
                maxLength={VALIDATION_RULES.ANSWER.MAX_LENGTH}
                required
              />
              <div className="character-counter">
                {answer.length} / {VALIDATION_RULES.ANSWER.MAX_LENGTH} characters
              </div>

              {showMaxLengthWarning && (
                <div className="max-length-warning">
                  ⚠️ You cannot enter more than {VALIDATION_RULES.ANSWER.MAX_LENGTH} characters!
                </div>
              )}

              {!canAttemptMore && (
                <div className="max-attempts-message">
                  <p>You've reached the maximum number of attempts. Try again later!</p>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="large"
                fullWidth
                loading={submitting}
                disabled={!canAttemptMore || submitting}
              >
                {submitting ? 'Checking...' : 'Submit Answer'}
              </Button>
            </form>
          </Card>
        </div>
      </div>

      {/* Modals */}
      {showHint && riddle.hints && riddle.hints.length > 0 && (
        <HintModal
          hint={riddle.hints[Math.min(attempts, riddle.hints.length - 1)]}
          onClose={() => setShowHint(false)}
        />
      )}

      {showCorrect && (
        <CorrectAnswerModal
          riddleTitle={riddle.title}
          onClose={handleCorrectAnswerClose}
          storyId={storyId}
          nextPanelIndex={currentPanelIndex + 1}
          navigate={navigate}
          riddleId={riddleId}
        />
      )}

      {showIncorrect && (
        <IncorrectAnswerModal
          onRetry={handleRetry}
          onGoBack={handleGoBack}
          attemptsRemaining={maxAttempts - attempts}
        />
      )}
    </div>
  );
};

export default AnswerRiddlePage;
