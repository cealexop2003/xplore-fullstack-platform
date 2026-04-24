/**
 * StorySelectionPage Component
 * Choose and start a story
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useApi, useStory } from '../hooks';
import { storyApi } from '../api';
import { Button, Card, Loader } from '../components';
import { mockStories } from '../utils/mockData.js';
import './StorySelectionPage.css';

const StorySelectionPage = () => {
  const [stories, setStories] = useState([]);
  const { user, isGamemaster } = useAuth();
  const { loading, execute } = useApi();
  const { startStory } = useStory();
  const navigate = useNavigate();

  const loadStories = async () => {
    try {
      // Check if user exists before making API call
      if (!user || !user.id) {
        console.log('No user found, loading mock stories');
        setStories(mockStories);
        return;
      }

      console.log('Loading stories for user:', user.id);
      const data = await execute(() => storyApi.getAllStories(user.id));
      console.log('Stories loaded:', data);
      setStories(data || mockStories);
    } catch (error) {
      console.error('Failed to load stories:', error);
      console.log('Using mock stories as fallback');
      setStories(mockStories);
    }
  };

  useEffect(() => {
    loadStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSelectStory = (story) => {
    console.log('Selected story:', story);
    startStory(story);
    if (isGamemaster()) {
      navigate('/gamemaster/riddles', { state: { storyId: story.id, story } });
    } else {
      navigate(`/story/${story.id}`);
    }
  };

  if (loading) {
    return <Loader fullScreen text="Loading stories..." />;
  }

  return (
    <div className="story-selection-page">
      <div className="page-header">
        <h1>Choose Your Story</h1>
        <p>Select a story to begin your learning adventure</p>
        {isGamemaster() && (
          <div className="riddle-button-header">
            <Button variant="primary" onClick={() => navigate('/gamemaster/riddles')}>
              + Riddle Options
            </Button>
          </div>
        )}
      </div>

      <div className="stories-grid">
        {stories.length > 0 ? (
          stories.map((story) => (
            <Card
              key={story.id}
              hoverable
              clickable
              onClick={() => handleSelectStory(story)}
              footer={
                <Button variant="primary" fullWidth>
                  Start Story
                </Button>
              }
            >
              <h3 className="story-title">{story.title}</h3>
              <p className="story-description">{story.description || 'An exciting educational adventure awaits!'}</p>
              <div className="story-difficulty">Difficulty: {story.difficulty || 'Medium'}</div>
              <div className="story-meta">
                <span>📖 {story.panels?.length || story.totalPanels || 0} Panels</span>
                <span>🧩 {story.riddles?.length || story.totalRiddles || 0} Riddles</span>
              </div>
            </Card>
          ))
        ) : (
          <div className="no-stories">
            <p>No stories available at the moment.</p>
            <Button onClick={loadStories}>Refresh</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StorySelectionPage;