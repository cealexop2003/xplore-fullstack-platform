/**
 * Story Context
 * Provides story state and progress tracking
 */

import React, { createContext, useState, useContext, useEffect } from 'react';
import { saveCurrentStory, getCurrentStory, saveCurrentPanel, getCurrentPanel } from '../utils/storage';

// Create context
const StoryContext = createContext(null);

/**
 * Story Provider Component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
export const StoryProvider = ({ children }) => {
  const [currentStory, setCurrentStory] = useState(null);
  const [currentPanel, setCurrentPanel] = useState(null);
  const [currentRiddle, setCurrentRiddle] = useState(null);
  const [storyProgress, setStoryProgress] = useState({
    panelsViewed: [],
    riddlesSolved: [],
    hintsUsed: [],
    attemptCount: 0
  });

  /**
   * Initialize story state from storage
   */
  useEffect(() => {
    const storedStory = getCurrentStory();
    const storedPanel = getCurrentPanel();

    if (storedStory) {
      setCurrentStory(storedStory);
    }

    if (storedPanel) {
      setCurrentPanel(storedPanel);
    }
  }, []);

  /**
   * Start a story
   * @param {Object} story - Story object
   */
  const startStory = (story) => {
    setCurrentStory(story);
    setCurrentPanel(null);
    setCurrentRiddle(null);
    setStoryProgress({
      panelsViewed: [],
      riddlesSolved: [],
      hintsUsed: [],
      attemptCount: 0
    });

    saveCurrentStory(story);
  };

  /**
   * Navigate to panel
   * @param {Object} panel - Panel object
   */
  const goToPanel = (panel) => {
    setCurrentPanel(panel);
    saveCurrentPanel(panel?.id);

    // Track panel view
    if (panel && !storyProgress.panelsViewed.includes(panel.id)) {
      setStoryProgress((prev) => ({
        ...prev,
        panelsViewed: [...prev.panelsViewed, panel.id]
      }));
    }
  };

  /**
   * Set current riddle
   * @param {Object} riddle - Riddle object
   */
  const setRiddle = (riddle) => {
    setCurrentRiddle(riddle);
  };

  /**
   * Mark riddle as solved
   * @param {number} riddleId - Riddle ID
   */
  const solveRiddle = (riddleId) => {
    if (!storyProgress.riddlesSolved.includes(riddleId)) {
      setStoryProgress((prev) => ({
        ...prev,
        riddlesSolved: [...prev.riddlesSolved, riddleId]
      }));
    }
  };

  /**
   * Track hint usage
   * @param {number} hintId - Hint ID
   */
  const useHint = (hintId) => {
    if (!storyProgress.hintsUsed.includes(hintId)) {
      setStoryProgress((prev) => ({
        ...prev,
        hintsUsed: [...prev.hintsUsed, hintId]
      }));
    }
  };

  /**
   * Increment attempt count
   */
  const incrementAttempts = () => {
    setStoryProgress((prev) => ({
      ...prev,
      attemptCount: prev.attemptCount + 1
    }));
  };

  /**
   * Reset story progress
   */
  const resetProgress = () => {
    setCurrentStory(null);
    setCurrentPanel(null);
    setCurrentRiddle(null);
    setStoryProgress({
      panelsViewed: [],
      riddlesSolved: [],
      hintsUsed: [],
      attemptCount: 0
    });

    saveCurrentStory(null);
    saveCurrentPanel(null);
  };

  /**
   * Check if story is completed
   * @returns {boolean}
   */
  const isStoryComplete = () => {
    if (!currentStory || !currentStory.riddles) return false;
    return storyProgress.riddlesSolved.length === currentStory.riddles.length;
  };

  const value = {
    currentStory,
    currentPanel,
    currentRiddle,
    storyProgress,
    startStory,
    goToPanel,
    setRiddle,
    solveRiddle,
    useHint,
    incrementAttempts,
    resetProgress,
    isStoryComplete
  };

  return <StoryContext.Provider value={value}>{children}</StoryContext.Provider>;
};

StoryProvider.propTypes = {
  children: React.isValidElement.isRequired
};

/**
 * Custom hook to use story context
 * @returns {Object} Story context value
 */
export const useStory = () => {
  const context = useContext(StoryContext);

  if (!context) {
    throw new Error('useStory must be used within StoryProvider');
  }

  return context;
};

export default StoryContext;
