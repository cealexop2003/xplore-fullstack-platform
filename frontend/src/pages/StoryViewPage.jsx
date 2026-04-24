/**
 * StoryViewPage Component
 * Displays story information and preview before entering
 */
import { useAuth } from '../hooks';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Loader } from '../components';
import InvitationModal from '../components/InvitationModal';
import { storyApi } from '../api';
import './StoryViewPage.css';

const StoryViewPage = () => {
  const { storyId } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInvitation, setShowInvitation] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchStory = async () => {
      try {
        setLoading(true);
        const response = await storyApi.getStoryById(user.id, storyId);
        setStory(response.data);
      } catch (err) {
        console.error('Failed to load story:', err);
      } finally {
        setLoading(false);
      }
    };

    if (storyId) {
      fetchStory();
    }
  }, [storyId]);

  const handleStartStory = () => {
    navigate(`/story/${storyId}/panel`);
  };

  if (loading) {
    return (
      <div className="story-view-loading">
        <Loader size="large" />
      </div>
    );
  }

  if (!story) {
    return (
      <div className="story-view-error">
        <h2>Story Not Found</h2>
        <Button onClick={() => navigate('/stories')}>Back to Stories</Button>
      </div>
    );
  }

  return (
    <div className="story-view-page">
      <div className="story-view-header">
        <Button
          variant="ghost"
          size="small"
          onClick={() => navigate('/stories')}
        >
          ← Back to Stories
        </Button>
      </div>

      <div className="story-view-container">
        <div className="story-view-main">
          <Card className="story-view-card">
            <div className="story-view-hero">
              {story.image && (
                <img src={story.image} alt={story.title} className="story-view-image" />
              )}
            </div>

            <div className="story-view-content">
              <h1 className="story-view-title">{story.title}</h1>

              <p className="story-view-description">
                {story.description}
              </p>

              <div className="story-view-info">
                <div className="story-info-item">
                  <span className="story-info-label">Author:</span>
                  <span className="story-info-value">{story.author || 'Xplore Team'}</span>
                </div>

                <div className="story-info-item">
                  <span className="story-info-label">Difficulty:</span>
                  <span className={`story-difficulty ${story.difficulty?.toLowerCase() || 'medium'}`}>
                    {story.difficulty || 'Medium'}
                  </span>
                </div>

                {story.estimatedTime && (
                  <div className="story-info-item">
                    <span className="story-info-label">Estimated Time:</span>
                    <span className="story-info-value">~{story.estimatedTime} min</span>
                  </div>
                )}

                {story.riddleCount && (
                  <div className="story-info-item">
                    <span className="story-info-label">Riddles:</span>
                    <span className="story-info-value">{story.riddleCount}</span>
                  </div>
                )}
              </div>

              <div className="story-view-actions">
                <Button
                  variant="primary"
                  size="large"
                  fullWidth
                  onClick={handleStartStory}
                >
                  Start Story
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {story.content && (
          <div className="story-view-sidebar">
            <Card>
              <h3>Story Summary</h3>
              <div className="story-summary" dangerouslySetInnerHTML={{ __html: story.content }} />
            </Card>
          </div>
        )}
      </div>

      {showInvitation && (
        <InvitationModal
          storyId={storyId}
          storyTitle={story.title}
          onClose={() => setShowInvitation(false)}
        />
      )}
    </div>
  );
};

export default StoryViewPage;
