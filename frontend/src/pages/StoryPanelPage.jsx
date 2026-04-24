/**
 * StoryPanelPage Component (M-8)
 * View story panels and solve riddles
 * Maintains session-level riddle locking state that persists across panel navigation
 */

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, useApi, useStory, useNotification } from '../hooks';
import { useStorySession } from '../context/StorySessionContext';
import { panelApi, riddleApi } from '../api';
import { Button, Card, Modal, Loader } from '../components';
import './StoryPanelPage.css';

const StoryPanelPage = () => {
  const { storyId } = useParams();
  const { user } = useAuth();
  const { currentStory, goToPanel } = useStory();
  const { showError } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const hasRestoredState = useRef(false);
  
  // Get session-level riddle locking state from context
  const { solvedRiddles, failedRiddles, initializeSession } = useStorySession();

  // Panels and riddles data
  const [panels, setPanels] = useState([]);
  const [riddles, setRiddles] = useState([]);
  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
  const [storyTitle, setStoryTitle] = useState('');
  
  // UI state
  const [showHintModal, setShowHintModal] = useState(false);
  const [currentHint] = useState(null);

  const { loading, execute } = useApi();

  // Initialize session when story changes - but only load data if user exists
  useEffect(() => {
    if (!user) {
      return;
    }
    
    initializeSession(storyId);
    loadPanels();
    loadRiddles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId, user]);

  // Restore panel index from location state if returning from answer page (only once)
  useEffect(() => {
    if (!hasRestoredState.current && location.state?.currentPanelIndex !== undefined && panels.length > 0) {
      const index = Math.max(0, Math.min(location.state.currentPanelIndex, panels.length - 1));
      setCurrentPanelIndex(index);
      if (panels[index]) {
        goToPanel(panels[index]);
      }
      hasRestoredState.current = true;
    }
  }, [location.state?.currentPanelIndex, panels, goToPanel]);

  const loadPanels = async () => {
    try {
      const data = await execute(() => panelApi.getAllPanels(user.id, storyId));
      setPanels(data || []);
      if (data && data.length > 0) {
        goToPanel(data[0]);
        // Get story title from first panel or currentStory
        setStoryTitle(data[0]?.story_title || currentStory?.title || currentStory?.name || 'the story');
      }
    } catch (error) {
      console.error('Failed to load panels:', error);
    }
  };

  const loadRiddles = async () => {
    try {
      const data = await execute(() => riddleApi.getStoryRiddles(user.id, storyId));
      
      // Filter to show only custom riddles if any exist
      // This ensures custom riddles take priority over default ones
      const customRiddles = (data || []).filter(r => r.riddle_type === 'custom');
      
      if (customRiddles.length > 0) {
        // Show only custom riddles
        setRiddles(customRiddles);
      } else {
        // No custom riddles, show default riddles
        setRiddles(data || []);
      }
    } catch (error) {
      console.error('Failed to load riddles:', error);
    }
  };

  // Navigate to answer page
  const goToAnswerPage = (riddle) => {
    if (solvedRiddles.has(String(riddle.id))) {
      showError('You already solved this riddle! Keep doing amazing! 🎉');
      return;
    }
    if (failedRiddles.has(String(riddle.id))) {
      showError('You have exhausted all attempts for this riddle.');
      return;
    }
    
    navigate(`/riddle/${riddle.id}/answer`, { 
      state: { 
        riddle: riddle, 
        storyId: storyId,
        currentPanelIndex: currentPanelIndex,
        returnPath: `/story/${storyId}/panel`
      }
    });
  };

  // Randomly assign riddles to panels
  const getPanelRiddles = (panelIndex) => {
    if (!riddles.length || !panels.length) return [];
    
    // Only assign one riddle per panel, and only to the first N panels
    // where N is the number of riddles available
    if (panelIndex < riddles.length) {
      // This panel gets exactly one riddle
      return [riddles[panelIndex]];
    }
    
    // This panel has no riddles (story-only panel)
    return [];
  };

  const handleNextPanel = () => {
    if (currentPanelIndex < panels.length - 1) {
      const nextIndex = currentPanelIndex + 1;
      setCurrentPanelIndex(nextIndex);
      goToPanel(panels[nextIndex]);
    }
  };

  const handlePreviousPanel = () => {
    if (currentPanelIndex > 0) {
      const prevIndex = currentPanelIndex - 1;
      setCurrentPanelIndex(prevIndex);
      goToPanel(panels[prevIndex]);
    }
  };

  if (loading && panels.length === 0) {
    return <Loader fullScreen text="Loading story..." />;
  }

  const panel = panels[currentPanelIndex];
  const panelRiddles = getPanelRiddles(currentPanelIndex);

  return (
    <div className="story-panel-page">
      <div className="story-header">
        <Button variant="ghost" onClick={() => navigate(`/story/${storyId}`)}>
          ← Back to Story Info
        </Button>
        <span className="panel-indicator">
          Panel {currentPanelIndex + 1} of {panels.length}
        </span>
      </div>

      {panel && (
        <Card className="story-panel">
          <h2>{panel.title || `Panel ${panel.order}`}</h2>
          <div className="panel-with-riddle">
            <div className="panel-content">
              {/* Panel Image Area - Always visible */}
              <div className="panel-image">
                {panel.image_url ? (
                  <img src={panel.image_url} alt={panel.title || `Panel ${panel.order}`} />
                ) : (
                  <div className="panel-image-placeholder">
                    <div className="placeholder-icon">🖼️</div>
                    <span className="placeholder-text">Panel Image Area</span>
                    <span className="placeholder-subtext">Image will appear here when available</span>
                  </div>
                )}
              </div>
              
              {/* Panel Text Content */}
              <div className="panel-text-content">
                <p>{panel.content}</p>
              </div>
            </div>

            {/* Riddles Section */}
            {panelRiddles.length > 0 && (
              <div className="riddles-section">
              {panelRiddles.map((riddle, index) => (
                <div key={`${riddle.id}-${index}`} className="riddle-card-compact">
                  <div className="riddle-header-compact">
                    <div className="riddle-info">
                      <span className="riddle-icon-compact">🎯</span>
                      <div className="riddle-meta-compact">
                        <span className="riddle-badge">{riddle.riddle_type}</span>
                        <h4 className="riddle-id">Riddle #{riddle.id}</h4>
                      </div>
                    </div>
                    {(solvedRiddles.has(String(riddle.id)) || failedRiddles.has(String(riddle.id))) && (
                      <div className="riddle-status-compact">
                        {solvedRiddles.has(String(riddle.id)) && (
                          <span className="status-solved">✓ Solved</span>
                        )}
                        {failedRiddles.has(String(riddle.id)) && (
                          <span className="status-failed">✕ Failed</span>
                        )}

                        <div className="riddle-answer-section">
                          <Button 
                            variant="primary" 
                            onClick={(e) => {
                              e.stopPropagation();
                              goToAnswerPage(riddle);
                            }}
                            disabled={failedRiddles.has(String(riddle.id)) || solvedRiddles.has(String(riddle.id))}
                            title={
                              failedRiddles.has(String(riddle.id)) 
                                ? 'You have exhausted all attempts for this riddle'
                                : solvedRiddles.has(String(riddle.id))
                                ? 'You have already solved this riddle'
                                : ''
                            }
                            fullWidth
                            className="answer-riddle-btn"
                          >
                            {failedRiddles.has(String(riddle.id)) 
                              ? '❌ No More Attempts' 
                              : solvedRiddles.has(String(riddle.id))
                              ? '✅ Already Solved'
                              : '🎯 Go to Answer Page'}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="riddle-content-compact">
                    <p>{riddle.riddle_content}</p>
                  </div>
                  
                  {riddle.image_url && (
                    <div className="riddle-image-compact">
                      <img src={riddle.image_url} alt="Riddle" />
                    </div>
                  )}

                  <div className="riddle-action-compact">
                    <Button 
                      variant="primary" 
                      onClick={() => {
                        if (solvedRiddles.has(String(riddle.id))) {
                          showError('You already solved this riddle! Keep doing amazing! 🎉');
                          return;
                        }
                        navigate(`/riddle/${riddle.id}/answer`, { 
                          state: { 
                            riddle: riddle, 
                            storyId: storyId,
                            currentPanelIndex: currentPanelIndex,
                            returnPath: `/story/${storyId}/panel`,
                            solvedRiddles: Array.from(solvedRiddles)
                          }
                        });
                      }}
                      disabled={failedRiddles.has(String(riddle.id)) || solvedRiddles.has(String(riddle.id))}
                      className="solve-riddle-btn"
                    >
                      {failedRiddles.has(String(riddle.id)) 
                        ? 'No More Attempts' 
                        : solvedRiddles.has(String(riddle.id))
                        ? 'Already Solved'
                        : 'Solve This Riddle'}
                    </Button>
                  </div>
                </div>
              ))}
              </div>
            )}
            
            {panelRiddles.length === 0 && (
              <div className="riddles-section">
                <div className="no-riddles-card">
                  <div className="no-riddles-icon">📖</div>
                  <p>This panel is part of the narrative. Enjoy the story and continue to the next panel!</p>
                </div>
              </div>
            )}
          </div>

          <div className="panel-navigation">
            <Button
              variant="ghost"
              onClick={handlePreviousPanel}
              disabled={currentPanelIndex === 0}
            >
              ← Previous
            </Button>
            {currentPanelIndex === panels.length - 1 ? (
              <Button
                variant="primary"
                onClick={() => navigate('/story-completion', {
                  state: { storyName: storyTitle || currentStory?.title || currentStory?.name || 'the story' }
                })}
              >
                🎉 Complete Story
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleNextPanel}
              >
                Next →
              </Button>
            )}
          </div>
        </Card>
      )}

      <Modal
        isOpen={showHintModal}
        onClose={() => setShowHintModal(false)}
        title="💡 Hint"
      >
        <p>{currentHint?.hintContent || 'Here\'s a hint to help you...'}</p>
        <Button variant="primary" onClick={() => setShowHintModal(false)} fullWidth>
          Got it!
        </Button>
      </Modal>
    </div>
  );
};

export default StoryPanelPage;
