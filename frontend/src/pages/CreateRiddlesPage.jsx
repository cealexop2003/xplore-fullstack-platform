/**
 * CreateRiddlesPage Component (M-18)
 * Gamemaster can create custom riddles
 */

import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotification, useAuth } from '../hooks';
import { Button, Card } from '../components';
import { riddleApi } from '../api';
import './CreateRiddlesPage.css';

const CreateRiddlesPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccess, showError } = useNotification();
  const { user } = useAuth();
  const storyId = location.state?.storyId;
  const story = location.state?.story;
  const currentRiddleNumber = location.state?.currentRiddleNumber || 1;
  const totalRiddles = story?.riddles?.length || 1;
  const createdRiddles = location.state?.createdRiddles || [];

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    riddleContent: '',
    correctAnswer: '',
    hints: [''],
    riddleType: 'custom',
    difficulty: 'medium'
  });
  const [errors, setErrors] = useState({});

  const difficulties = ['Easy', 'Medium', 'Hard'];

  const validate = () => {
    const newErrors = {};

    if (!formData.riddleContent.trim()) {
      newErrors.riddleContent = 'Riddle content is required';
    }

    if (!formData.correctAnswer.trim()) {
      newErrors.correctAnswer = 'Correct answer is required';
    }

    const validHints = formData.hints.filter(h => h.trim());
    if (validHints.length === 0) {
      newErrors.hints = 'At least one hint is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const riddleData = {
        riddle_type: formData.riddleType,
        riddle_content: formData.riddleContent,
        correct_answer: formData.correctAnswer,
        hints: formData.hints.filter(h => h.trim()),
        difficulty: formData.difficulty,
        answered: false
      };

      await riddleApi.createCustomRiddle(user.id, storyId, riddleData);

      const updatedCreatedRiddles = [...createdRiddles, riddleData];
      
      showSuccess(`Riddle ${currentRiddleNumber} of ${totalRiddles} created successfully!`);

      // Check if there are more riddles to create
      if (currentRiddleNumber < totalRiddles) {
        // Go to next riddle creation
        setTimeout(() => {
          navigate('/gamemaster/create-riddle', {
            state: {
              storyId,
              story,
              currentRiddleNumber: currentRiddleNumber + 1,
              totalRiddles,
              createdRiddles: updatedCreatedRiddles
            }
          });
        }, 500);
      } else {
        // All riddles created, go to story preview
        showSuccess('All riddles created! Redirecting to story preview...');
        setTimeout(() => {
          navigate(`/story/${storyId}`);
        }, 1000);
      }
    } catch (error) {
      showError(error.message || 'Failed to create riddle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-riddles-page">
      <div className="create-riddles-header">
        <Button
          variant="ghost"
          size="small"
          onClick={() => navigate(-1)}
        >
          ← Back
        </Button>
        <h1>Create a New Riddle</h1>
        {totalRiddles > 1 && (
          <p className="create-riddles-progress">
            Creating Riddle {currentRiddleNumber} of {totalRiddles}
          </p>
        )}
        <p className="create-riddles-subtitle">
          Design an engaging riddle for your story
        </p>
      </div>

      <div className="create-riddles-container">
        <Card className="create-riddles-card">
          <form onSubmit={handleSubmit} className="create-riddles-form">
            <div className="form-section">
              <h2 className="form-section-title">Riddle Details</h2>

              <div className="form-group">
                <label htmlFor="riddleContent" className="form-label">
                  Riddle Content *
                </label>
                <textarea
                  id="riddleContent"
                  name="riddleContent"
                  className="form-textarea"
                  placeholder="Write your riddle here. Be creative and engaging!"
                  value={formData.riddleContent}
                  onChange={handleInputChange}
                  rows="6"
                />
                {errors.riddleContent && (
                  <span className="form-error">{errors.riddleContent}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="correctAnswer" className="form-label">
                  Correct Answer *
                </label>
                <input
                  id="correctAnswer"
                  name="correctAnswer"
                  type="text"
                  className="form-input"
                  placeholder="What is the answer to this riddle?"
                  value={formData.correctAnswer}
                  onChange={handleInputChange}
                />
                {errors.correctAnswer && (
                  <span className="form-error">{errors.correctAnswer}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Hints *
                </label>
                {formData.hints.map((hint, index) => (
                  <div key={index} className="hint-input-group">
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Hint ${index + 1}`}
                      value={hint}
                      onChange={(e) => {
                        const newHints = [...formData.hints];
                        newHints[index] = e.target.value;
                        setFormData({ ...formData, hints: newHints });
                        // Clear hints error when typing
                        if (errors.hints) {
                          setErrors(prev => ({ ...prev, hints: '' }));
                        }
                      }}
                    />
                    {formData.hints.length > 1 && (
                      <button
                        type="button"
                        className="hint-remove-btn"
                        onClick={() => {
                          const newHints = formData.hints.filter((_, i) => i !== index);
                          setFormData({ ...formData, hints: newHints });
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                {errors.hints && (
                  <span className="form-error">{errors.hints}</span>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="small"
                  onClick={() => setFormData({ ...formData, hints: [...formData.hints, ''] })}
                >
                  + Add Hint
                </Button>
              </div>
            </div>

            <div className="form-section">
              <h2 className="form-section-title">Additional Settings</h2>

              <div className="form-group">
                <label htmlFor="difficulty" className="form-label">
                  Difficulty Level
                </label>
                <select
                  id="difficulty"
                  name="difficulty"
                  className="form-select"
                  value={formData.difficulty}
                  onChange={handleInputChange}
                >
                  {difficulties.map(d => (
                    <option key={d} value={d.toLowerCase()}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <Button
                type="submit"
                variant="primary"
                size="large"
                fullWidth
                loading={loading}
              >
                {loading ? 'Creating Riddle...' : (currentRiddleNumber < totalRiddles ? `Create Riddle ${currentRiddleNumber}/${totalRiddles}` : 'Create Final Riddle')}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="large"
                fullWidth
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CreateRiddlesPage;
