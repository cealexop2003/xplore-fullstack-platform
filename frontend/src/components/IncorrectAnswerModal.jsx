/**
 * IncorrectAnswerModal Component (M-11)
 * Displays message when riddle answer is incorrect
 */

import React from 'react';
import { Button } from './index';
import './IncorrectAnswerModal.css';

const IncorrectAnswerModal = ({ onRetry, onGoBack, attemptsRemaining }) => {
  return (
    <div className="modal-overlay" onClick={onRetry}>
      <div className="modal-content incorrect-answer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body incorrect">
          <div className="incorrect-icon">❌</div>
          <h2>Not Quite Right</h2>
          <p className="incorrect-message">
            That's not the correct answer. Try again!
          </p>
          {attemptsRemaining > 0 && (
            <p className="attempts-remaining">
              You have <strong>{attemptsRemaining}</strong> {attemptsRemaining === 1 ? 'attempt' : 'attempts'} remaining.
            </p>
          )}
          {attemptsRemaining === 0 && (
            <p className="no-attempts-message">
              No more attempts available. Try again later!
            </p>
          )}
        </div>

        <div className="modal-footer">
          {attemptsRemaining > 0 ? (
            <>
              <Button 
                variant="primary" 
                fullWidth 
                size="large" 
                onClick={onRetry}
              >
                Try Again
              </Button>
              <Button 
                variant="ghost" 
                fullWidth 
                size="large" 
                onClick={onGoBack}
              >
                Go Back
              </Button>
            </>
          ) : (
            <Button 
              variant="secondary" 
              fullWidth 
              size="large" 
              onClick={onGoBack}
            >
              Go Back
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncorrectAnswerModal;
