/**
 * SolverDashboard Component
 * Dashboard for solvers to view and select stories
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useApi, useNotification } from '../hooks';
import { invitationApi } from '../api';
import { Button, Card, Modal } from '../components';
import './SolverDashboard.css';

const SolverDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { execute } = useApi();
  const { showSuccess, showError } = useNotification();
  
  const [showInvitationsModal, setShowInvitationsModal] = useState(false);
  const [invitations, setInvitations] = useState([]);

  const loadInvitations = async () => {
    try {
      console.log('🔍 Loading invitations for user:', user.id);
      const data = await execute(() => invitationApi.getInvitations(user.id));
      console.log('📨 Invitations received from backend:', data);
      const pendingInvitations = (data || []).filter(inv => inv.status === 'PENDING');
      console.log('⏳ Pending invitations:', pendingInvitations);
      setInvitations(pendingInvitations);
    } catch (error) {
      console.error('❌ Failed to load invitations:', error);
      
      // Fallback mock data for testing until backend GET endpoint is ready
      console.log('⚠️ Using mock data as fallback');
      const mockInvitations = [
        {
          id: 1,
          status: 'PENDING',
          message: 'Join me in this exciting mystery story!',
          from: {
            id: 2,
            name: 'Alex Gamemaster',
            email: 'alex@example.com'
          },
          story: {
            id: 5,
            title: 'The Mystery of the Ancient Temple'
          }
        },
        {
          id: 2,
          status: 'PENDING',
          message: 'Let\'s solve riddles together!',
          from: {
            id: 3,
            name: 'Maria Teacher',
            email: 'maria@example.com'
          },
          story: {
            id: 7,
            title: 'Adventures in Mathematics'
          }
        }
      ];
      setInvitations(mockInvitations);
      showError('Could not load invitations from server. Showing sample data.');
    }
  };

  const handleViewInvitations = async () => {
    await loadInvitations();
    setShowInvitationsModal(true);
  };

  const handleAcceptInvitation = async (invitationId) => {
    try {
      await execute(() => invitationApi.acceptInvitation(user.id, invitationId));
      showSuccess('Invitation accepted!');
      loadInvitations();
    } catch (error) {
      showError('Failed to accept invitation');
    }
  };

  const handleRejectInvitation = async (invitationId) => {
    try {
      await execute(() => invitationApi.rejectInvitation(user.id, invitationId));
      showSuccess('Invitation declined');
      loadInvitations();
    } catch (error) {
      showError('Failed to decline invitation');
    }
  };

  return (
    <div className="solver-dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name || 'Solver'}! 🎓</h1>
        <p>Ready to embark on your learning adventure?</p>
      </div>

      <div className="dashboard-content">
        {/* Top Row: Stories and Invitations */}
        <div className="dashboard-row">
          {/* Stories Section */}
          <section className="dashboard-section stories-section">
            <div className="section-header">
              <div className="section-icon">📚</div>
              <div className="section-info">
                <h2>Choose a Story</h2>
                <p>Browse and select from our collection of interactive educational stories</p>
              </div>
            </div>
            <Card className="section-card">
              <div className="section-content">
                <p>Embark on exciting learning adventures through interactive storytelling. Each story is designed to challenge your knowledge and critical thinking skills.</p>
                <Button variant="primary" size="large" onClick={() => navigate('/stories')}>
                  Browse Stories →
                </Button>
              </div>
            </Card>
          </section>

          {/* Invitations Section */}
          <section className="dashboard-section invitations-section">
            <div className="section-header">
              <div className="section-icon">💌</div>
              <div className="section-info">
                <h2>Story Invitations</h2>
                <p>Join exciting stories shared by gamemasters</p>
              </div>
            </div>
            <Card className="section-card">
              <div className="section-content">
                <p>Gamemasters can invite you to participate in custom stories. Check your invitations and join collaborative learning experiences.</p>
                <Button variant="secondary" size="large" onClick={handleViewInvitations}>
                  View Invitations ({invitations.length})
                </Button>
              </div>
            </Card>
          </section>
        </div>

        {/* Bottom Row: Progress Section (Full Width) */}
        <section className="dashboard-section progress-section">
          <div className="section-header">
            <div className="section-icon">🎯</div>
            <div className="section-info">
              <h2>Your Progress</h2>
              <p>Track your learning journey and achievements</p>
            </div>
          </div>
          <Card className="section-card">
            <div className="progress-grid">
              <div className="progress-item">
                <div className="progress-value">0</div>
                <div className="progress-label">📖 Stories Started</div>
              </div>
              <div className="progress-item">
                <div className="progress-value">0</div>
                <div className="progress-label">✅ Stories Completed</div>
              </div>
              <div className="progress-item">
                <div className="progress-value">0</div>
                <div className="progress-label">🧩 Riddles Solved</div>
              </div>
              <div className="progress-item">
                <div className="progress-value">0</div>
                <div className="progress-label">💡 Hints Used</div>
              </div>
            </div>
          </Card>
        </section>
      </div>

      {/* Invitations Modal */}
      <Modal
        isOpen={showInvitationsModal}
        onClose={() => setShowInvitationsModal(false)}
        title="📨 Your Invitations"
      >
        {invitations.length > 0 ? (
          <div className="invitations-list">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="invitation-item">
                <div className="invitation-header">
                  <h4>Story Invitation</h4>
                  <span className="invitation-status">{invitation.status}</span>
                </div>
                <p><strong>From:</strong> {invitation.from?.name || invitation.from?.email || 'Gamemaster'}</p>
                <p><strong>Story:</strong> {invitation.story?.title || 'Educational Story'}</p>
                {invitation.message && <p><strong>Message:</strong> {invitation.message}</p>}
                <div className="invitation-actions">
                  <Button 
                    variant="primary" 
                    size="small"
                    onClick={() => handleAcceptInvitation(invitation.id)}
                  >
                    ✓ Accept
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="small"
                    onClick={() => handleRejectInvitation(invitation.id)}
                  >
                    ✗ Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-invitations">
            <p>📭 No pending invitations at the moment.</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SolverDashboard;

