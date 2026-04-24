/**
 * StorySessionContext
 * Maintains session-level riddle locking state across panel navigation
 * State persists while user is inside a story, resets when changing stories
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

const StorySessionContext = createContext(null);

export const StorySessionProvider = ({ children }) => {
  const [solvedRiddles, setSolvedRiddles] = useState(new Set());
  const [failedRiddles, setFailedRiddles] = useState(new Set());
  const [currentSessionStoryId, setCurrentSessionStoryId] = useState(null);

  // Initialize session for a new story
  const initializeSession = useCallback((storyId) => {
    if (currentSessionStoryId !== storyId) {
      setCurrentSessionStoryId(storyId);
      setSolvedRiddles(new Set());
      setFailedRiddles(new Set());
    }
  }, [currentSessionStoryId]);

  // Mark a riddle as solved
  const markRiddleSolved = useCallback((riddleId) => {
    setSolvedRiddles(prev => new Set([...prev, String(riddleId)]));
  }, []);

  // Mark a riddle as failed (exhausted attempts)
  const markRiddleFailed = useCallback((riddleId) => {
    setFailedRiddles(prev => new Set([...prev, String(riddleId)]));
  }, []);

  // Check if a riddle is locked (solved or failed)
  const isRiddleLocked = useCallback((riddleId) => {
    return solvedRiddles.has(String(riddleId)) || failedRiddles.has(String(riddleId));
  }, [solvedRiddles, failedRiddles]);

  // Check if a riddle is solved
  const isRiddleSolved = useCallback((riddleId) => {
    return solvedRiddles.has(String(riddleId));
  }, [solvedRiddles]);

  // Check if a riddle failed (exhausted attempts)
  const isRiddleFailed = useCallback((riddleId) => {
    return failedRiddles.has(String(riddleId));
  }, [failedRiddles]);

  const value = {
    solvedRiddles,
    failedRiddles,
    initializeSession,
    markRiddleSolved,
    markRiddleFailed,
    isRiddleLocked,
    isRiddleSolved,
    isRiddleFailed
  };

  return (
    <StorySessionContext.Provider value={value}>
      {children}
    </StorySessionContext.Provider>
  );
};

// Hook to use story session context
export const useStorySession = () => {
  const context = useContext(StorySessionContext);
  if (!context) {
    throw new Error('useStorySession must be used within StorySessionProvider');
  }
  return context;
};
