/**
 * StoryCompletionPage Component
 * Displays congratulations message and grade after completing a story
 */

import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStorySession } from '../context/StorySessionContext';
import { Button, Card } from '../components';
import './StoryCompletionPage.css';

const StoryCompletionPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get story name from location state
  const storyName = location.state?.storyName || 'the story';
  
  // Get session riddle data from context
  const { solvedRiddles, failedRiddles } = useStorySession();
  
  // Calculate grade
  const gradeData = useMemo(() => {
    const totalRiddles = solvedRiddles.size + failedRiddles.size;
    const solvedCount = solvedRiddles.size;
    
    let percentage = 0;
    let grade = 'N/A';
    let gradeColor = '#999';
    
    if (totalRiddles > 0) {
      percentage = Math.round((solvedCount / totalRiddles) * 100);
      
      if (percentage === 100) {
        grade = 'A+';
        gradeColor = '#4CAF50'; // Green
      } else if (percentage >= 90) {
        grade = 'A';
        gradeColor = '#4CAF50';
      } else if (percentage >= 80) {
        grade = 'B';
        gradeColor = '#8BC34A';
      } else if (percentage >= 70) {
        grade = 'C';
        gradeColor = '#FFC107';
      } else if (percentage >= 60) {
        grade = 'D';
        gradeColor = '#FF9800';
      } else {
        grade = 'F';
        gradeColor = '#F44336'; // Red
      }
    }
    
    return {
      percentage,
      grade,
      gradeColor,
      solvedCount,
      totalRiddles,
      failedCount: failedRiddles.size
    };
  }, [solvedRiddles, failedRiddles]);

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="story-completion-page">
      <div className="completion-container">
        <Card className="completion-card">
          <div className="completion-content">
            {/* Success Icon */}
            <div className="completion-icon">
              🎉
            </div>

            {/* Title */}
            <h1 className="completion-title">Congratulations!</h1>

            {/* Message */}
            <p className="completion-message">
              You have successfully completed
            </p>
            <h2 className="story-name">"{storyName}"</h2>

            {/* Decorative elements */}
            <div className="completion-decoration">
              <span className="star">⭐</span>
              <span className="star">⭐</span>
              <span className="star">⭐</span>
            </div>

            {/* Grade Section */}
            <div className="grade-section">
              <div className="grade-card">
                <div className="grade-display" style={{ color: gradeData.gradeColor }}>
                  <div className="grade-letter">{gradeData.grade}</div>
                  <div className="grade-percentage">{gradeData.percentage}%</div>
                </div>
                <div className="grade-details">
                  <p className="grade-title">Your Performance</p>
                  <div className="grade-stats">
                    <div className="stat">
                      <span className="stat-label">Riddles Solved:</span>
                      <span className="stat-value">{gradeData.solvedCount}/{gradeData.totalRiddles}</span>
                    </div>
                    {gradeData.failedCount > 0 && (
                      <div className="stat">
                        <span className="stat-label">Riddles Failed:</span>
                        <span className="stat-value">{gradeData.failedCount}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <p className="completion-subtitle">
              This is the end of the story. Thank you for playing!
            </p>

            {/* Action Button */}
            <div className="completion-actions">
              <Button
                variant="primary"
                size="large"
                onClick={handleGoHome}
                fullWidth
              >
                Back to Homepage
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StoryCompletionPage;
