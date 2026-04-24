/**
 * DatabaseRiddlesPage Component (M-16/M-17 placeholder)
 * Placeholder page for database riddles with a continue button
 */

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components';

const DatabaseRiddlesPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const storyId = location.state?.storyId;

  const handleContinue = () => {
    if (storyId) {
      navigate(`/story/${storyId}`);
    } else {
      navigate('/stories');
    }
  };

  return (
    <div
      className="database-riddles-page"
      style={{
        minHeight: 'calc(100vh - 80px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>
          Database Riddles (To be implemented)
        </h2>

        <p style={{ color: '#666', marginBottom: '24px' }}>
          This page is a placeholder for choosing database riddles.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Button
            variant="secondary"
            onClick={() => navigate('/gamemaster/riddles')}
          >
            Back
          </Button>

          <Button
            variant="primary"
            onClick={handleContinue}
          >
            Next: Story Preview
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DatabaseRiddlesPage;
