/**
 * RiddleOptionsPage Component (M-15)
 * Gamemaster can choose riddle options or create custom riddles
 */

import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Card } from '../components';
import './RiddleOptionsPage.css';

const RiddleOptionsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedOption, setSelectedOption] = useState(null);

  const storyId = location.state?.storyId;
  const story = location.state?.story;

  const options = [
    {
      id: 'database',
      title: ' Use Database Riddles',
      description: 'Choose from our extensive library of curated educational riddles',
      icon: '📚',
      action: () => {
        navigate('/gamemaster/riddles/database', { state: { storyId } });
      }
    },
    {
      id: 'create',
      title: ' Create Custom Riddle',
      description: 'Create your own unique riddle tailored to your story',
      icon: '✏️',
      action: () => {
        navigate('/gamemaster/create-riddle', { 
          state: { 
            storyId, 
            story,
            currentRiddleNumber: 1,
            totalRiddles: story?.riddles?.length || 1,
            createdRiddles: []
          } 
        });
      }
    }, 
    {
      id: 'default',
      title: ' Choose Default Riddles',
      description: 'Proceed with the default riddles for the selected story',
      icon: '🎲',
      action: () => {
        if (storyId) {
          navigate(`/story/${storyId}`);
        } else {
          navigate('/stories');
        }
      }
    }
  ];

  return (
    <div className="riddle-options-page">
      <div className="riddle-options-header">
        <h1>Riddle Options</h1>
        <p className="riddle-options-subtitle">
          Choose how you want to add riddles to your story
        </p>
      </div>

      <div className="riddle-options-container">
        {options.map((option) => (
          <div
            key={option.id}
            className={`riddle-option-wrapper ${selectedOption === option.id ? 'selected' : ''}`}
          >
            <Card
              className="riddle-option-card"
              hoverable
              clickable
              onClick={() => {
                setSelectedOption(option.id);
                setTimeout(() => option.action(), 300);
              }}
            >
              <div className="riddle-option-icon">{option.icon}</div>
              <h2 className="riddle-option-title">{option.title}</h2>
              <p className="riddle-option-description">{option.description}</p>

              <Button
                variant={selectedOption === option.id ? 'primary' : 'secondary'}
                fullWidth
                className="riddle-option-button"
              >
                {selectedOption === option.id ? '→ Loading...' : 'Select'}
              </Button>
            </Card>
          </div>
        ))}
      </div>

      <div className="riddle-options-footer">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
        >
          ← Back
        </Button>
      </div>
    </div>
  );
};

export default RiddleOptionsPage;
