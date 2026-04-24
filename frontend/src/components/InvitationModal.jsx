/**
 * InvitationModal Component (M-14)
 * Displays invitation from gamemaster to solver
 */

import React, { useState } from 'react';
import { useNotification } from '../hooks';
import { Button, Input } from './index';
import { invitationApi } from '../api';
import './InvitationModal.css';

const InvitationModal = ({ storyId, storyTitle, onClose }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { showSuccess, showError } = useNotification();

  const handleSendInvitation = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await invitationApi.sendInvitation(storyId, email);

      showSuccess(`Invitation sent to ${email}!`);
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      const errorMsg = err.message || 'Failed to send invitation';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content invitation-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Invite a Solver</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="invitation-content">
            <p className="invitation-intro">
              Invite a friend to solve your story:
            </p>
            <p className="story-title-highlight">"{storyTitle}"</p>

            <form onSubmit={handleSendInvitation} className="invitation-form">
              <Input
                label="Solver's Email"
                name="email"
                type="email"
                placeholder="friend@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                error={error}
                required
              />
            </form>

            <div className="invitation-info">
              <p>
                The solver will receive an email invitation to join your story and start solving riddles.
              </p>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <Button
            variant="primary"
            fullWidth
            onClick={handleSendInvitation}
            loading={loading}
          >
            {loading ? 'Sending...' : 'Send Invitation'}
          </Button>
          <Button
            variant="ghost"
            fullWidth
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InvitationModal;
