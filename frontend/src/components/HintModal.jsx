/**
 * HintModal Component (M-12)
 * Displays a hint for the current riddle
 */

import React from 'react';
import { Button } from './index';
import './HintModal.css';

const HintModal = ({ hint, onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content hint-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>💡 Hint</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <p className="hint-text">{hint}</p>
        </div>

        <div className="modal-footer">
          <Button variant="primary" fullWidth onClick={onClose}>
            Got it, thanks!
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HintModal;
