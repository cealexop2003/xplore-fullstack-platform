/**
 * CorrectAnswerModal Component (M-10)
 * Displays congratulations message when riddle is answered correctly
 * Session state is managed via StorySessionContext
 */

import React from 'react';
import { Button } from './index';
import './CorrectAnswerModal.css';

const CorrectAnswerModal = ({ riddleTitle, onClose, storyId, nextPanelIndex, navigate }) => {
  const handleContinue = () => {
    // Call onClose first to trigger session locking in AnswerRiddlePage
    onClose();
    // Then navigate to the next panel
    navigate(`/story/${storyId}/panel`, {
      state: { 
        currentPanelIndex: nextPanelIndex
      }
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content correct-answer-modal">
        <div className="modal-body congratulations">
          <div className="congratulations-icon">🎉</div>
          <h2>Congratulations!</h2>
          <p className="congratulations-message">
            You've successfully solved the riddle!
          </p>
          {riddleTitle && (
            <p className="riddle-name">"{riddleTitle}"</p>
          )}
          <p className="success-text">Great job! Keep solving to complete the story.</p>
        </div>

        <div className="modal-footer">
          <Button variant="primary" fullWidth size="large" onClick={handleContinue}>
            Continue →
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CorrectAnswerModal;
