/**
 * GamemasterDashboard Component
 * Dashboard for gamemasters to manage stories and riddles
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useApi, useNotification } from '../hooks';
import { riddleApi, invitationApi, storyApi, accountApi } from '../api';
import { Button, Card, Modal, Input } from '../components';
import './GamemasterDashboard.css';

const GamemasterDashboard = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { execute } = useApi();
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [riddles, setRiddles] = useState([]);
  const [showRiddleModal, setShowRiddleModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedRiddle, setSelectedRiddle] = useState(null);
  const [showRiddleDetailModal, setShowRiddleDetailModal] = useState(false);
  const [newRiddle, setNewRiddle] = useState({
    riddle_content: '',
    correct_answer: '',
    hints: ['']
  });
  const [solverUsername, setSolverUsername] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storiesData, riddlesData] = await Promise.all([
        execute(() => storyApi.getAllStories(user.id)),
        execute(() => riddleApi.getAllRiddles(user.id))
      ]);
      setStories(storiesData || []);
      // Filter to only show custom riddles created by the gamemaster
      const customRiddles = (riddlesData || []).filter(r => r.riddle_type === 'custom');
      setRiddles(customRiddles);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleCreateRiddle = async () => {
    try {
      await execute(() =>
        riddleApi.createCustomRiddle(user.id, 1, {
          riddle_type: 'custom',
          riddle_content: newRiddle.riddle_content,
          correct_answer: newRiddle.correct_answer,
          answered: false,
          hints: newRiddle.hints.filter((h) => h.trim())
        })
      );

      showSuccess('Custom riddle created!');
      setShowRiddleModal(false);
      setNewRiddle({ riddle_content: '', correct_answer: '', hints: [''] });
      loadData();
    } catch (error) {
      showError('Failed to create riddle');
    }
  };

  const handleSendInvitation = async (username) => {
    if (!username || !username.trim()) {
      showError('Please enter a solver username');
      return;
    }

    try {
      // Lookup solver by username
      const account = await execute(() => accountApi.searchAccountByUsername(username.trim()));
      const solverId = account?.id || account?._id || account?.accountId;

      if (!solverId) {
        showError('Solver not found');
        return;
      }

      await execute(() =>
        invitationApi.createInvitation(user.id, {
          to: solverId,
          storyId: 1,
          status: 'PENDING',
          message: 'Join me in this story!'
        })
      );

      showSuccess('Invitation sent!');
      setShowInviteModal(false);
      setSolverUsername('');
    } catch (error) {
      showError(error.message || 'Failed to send invitation');
    }
  };

  return (
    <div className="gamemaster-dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name || 'Game Master'}! 🎮</h1>
        <p>Create engaging stories and manage your learning adventures</p>
      </div>

      <div className="dashboard-content">
        {/* Top Row: Quick Actions */}
        <div className="dashboard-row">
          {/* Choose Story Section */}
          <section className="dashboard-section create-story-section">
            <div className="section-header">
              <div className="section-icon">📚</div>
              <div className="section-info">
                <h2>Choose a Story</h2>
                <p>Select or create an interactive story adventure</p>
              </div>
            </div>
            <Card className="section-card">
              <div className="section-content">
                <p>Start your gamemaster journey by choosing a story template or creating your own. Design engaging narratives with riddles and challenges for your solvers.</p>
                <Button variant="primary" size="large" onClick={() => navigate('/stories')}>
                  Browse Stories →
                </Button>
              </div>
            </Card>
          </section>

          {/* Invite Solver Section */}
          <section className="dashboard-section invite-section">
            <div className="section-header">
              <div className="section-icon">📨</div>
              <div className="section-info">
                <h2>Invite Solvers</h2>
                <p>Share your stories with students and learners</p>
              </div>
            </div>
            <Card className="section-card">
              <div className="section-content">
                <p>Send invitations to solvers so they can participate in your custom stories. Track their progress and help them learn through interactive challenges.</p>
                <Button variant="secondary" size="large" onClick={() => setShowInviteModal(true)}>
                  Send Invitation →
                </Button>
              </div>
            </Card>
          </section>
        </div>

        {/* Middle Row: Your Stories */}
        <section className="dashboard-section stories-overview-section">
          <div className="section-header">
            <div className="section-icon">📖</div>
            <div className="section-info">
              <h2>Your Stories</h2>
              <p>Manage and track your created stories</p>
            </div>
          </div>
          <Card className="section-card">
            <div className="cards-grid stories-grid">
              {stories.length > 0 ? (
                stories.map((story, index) => {
                  const emojis = ['🎭', '🏰', '🔮', '📖', '🌟', '🎨', '🎪', '🎯', '🎲', '🎬', '🎤', '🎧', '🎸', '🎺', '🎻'];
                  const emoji = emojis[index % emojis.length];
                  return (
                    <Card key={story.id} hoverable>
                      <div className="story-card-content">
                        <span className="story-emoji">{emoji}</span>
                        <h3>{story.title}</h3>
                      </div>
                    </Card>
                  );
                })
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">📚</span>
                  <p>No stories yet. Choose a story to get started!</p>
                </div>
              )}
            </div>
          </Card>
        </section>

        {/* Bottom Row: Custom Riddles */}
        <section className="dashboard-section riddles-section">
          <div className="section-header">
            <div className="section-icon">🧩</div>
            <div className="section-info">
              <h2>Your Custom Riddles</h2>
              <p>Create and manage your personalized riddles</p>
            </div>
          </div>
          <Card className="section-card">
            <div className="cards-grid riddles-grid">
              {riddles.length > 0 ? (
                riddles.map((riddle, index) => (
                  <Card 
                    key={riddle.id || index} 
                    hoverable 
                    clickable
                    onClick={() => {
                      setSelectedRiddle(riddle);
                      setShowRiddleDetailModal(true);
                    }}
                  >
                    <div className="riddle-card-content">
                      <h3>Riddle {index + 1}</h3>
                      <p className="riddle-preview">
                        {riddle.riddle_content?.substring(0, 60)}{riddle.riddle_content?.length > 60 ? '...' : ''}
                      </p>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">🧩</span>
                  <p>No custom riddles yet. Create your first riddle!</p>
                </div>
              )}
            </div>
          </Card>
        </section>
      </div>

      {/* Create Riddle Modal */}
      <Modal
        isOpen={showRiddleModal}
        onClose={() => setShowRiddleModal(false)}
        title="Create Custom Riddle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowRiddleModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateRiddle}>
              Create
            </Button>
          </>
        }
      >
        <Input
          label="Riddle Content"
          name="riddle_content"
          value={newRiddle.riddle_content}
          onChange={(e) => setNewRiddle({ ...newRiddle, riddle_content: e.target.value })}
          placeholder="Enter your riddle..."
        />
        <Input
          label="Correct Answer"
          name="correct_answer"
          value={newRiddle.correct_answer}
          onChange={(e) => setNewRiddle({ ...newRiddle, correct_answer: e.target.value })}
          placeholder="Enter the correct answer..."
        />
        <Input
          label="Hint (optional)"
          name="hint"
          value={newRiddle.hints[0]}
          onChange={(e) => setNewRiddle({ ...newRiddle, hints: [e.target.value] })}
          placeholder="Enter a hint..."
        />
      </Modal>

      {/* Send Invitation Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="Send Invitation"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowInviteModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => handleSendInvitation(solverUsername)}>
              Send
            </Button>
          </>
        }
      >
        <p>Invite a solver to join your story!</p>
        <Input
          label="Solver Username"
          name="solver_username"
          placeholder="Enter solver username..."
          value={solverUsername}
          onChange={(e) => setSolverUsername(e.target.value)}
        />
      </Modal>

      {/* View Riddle Detail Modal */}
      <Modal
        isOpen={showRiddleDetailModal}
        onClose={() => {
          setShowRiddleDetailModal(false);
          setSelectedRiddle(null);
        }}
        title="Riddle Details"
      >
        {selectedRiddle && (
          <div className="riddle-detail-content">
            <div className="riddle-detail-section">
              <h3>Riddle Content</h3>
              <p className="riddle-content">{selectedRiddle.riddle_content}</p>
            </div>
            
            <div className="riddle-detail-section">
              <h3>Correct Answer</h3>
              <p className="riddle-answer">{selectedRiddle.correct_answer}</p>
            </div>
            
            {selectedRiddle.hints && selectedRiddle.hints.length > 0 && selectedRiddle.hints.some(h => h.trim()) && (
              <div className="riddle-detail-section">
                <h3>Hints</h3>
                <ul className="riddle-hints-list">
                  {selectedRiddle.hints.filter(h => h.trim()).map((hint, index) => (
                    <li key={index}>{hint}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                setShowRiddleDetailModal(false);
                setSelectedRiddle(null);
              }}
            >
              Close
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GamemasterDashboard;
