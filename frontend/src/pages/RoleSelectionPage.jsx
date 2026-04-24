/**
 * RoleSelectionPage Component (M-4)
 * Allows users to select between Solver and Gamemaster roles
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useNotification } from '../hooks';
import { Button, Card } from '../components';
import './RoleSelectionPage.css';

const RoleSelectionPage = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const { updateUserRole } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  const roles = [
    {
      id: 'solver',
      title: '🧠 Solver',
      description: 'Solve riddles and progress through engaging educational stories. Test your problem-solving skills!',
      features: [
        'Engage with interactive stories',
        'Solve challenging riddles',
        'Earn achievements',
        'Track your progress'
      ]
    },
    {
      id: 'gamemaster',
      title: '🎮 Game Master',
      description: 'Create and manage stories with custom riddles. Invite solvers and track their progress.',
      features: [
        'Create custom stories',
        'Design unique riddles',
        'Invite solvers',
        'Monitor performance'
      ]
    }
  ];

  const handleSelectRole = async (roleId) => {
    setSelectedRole(roleId);
    setLoading(true);

    try {
      await updateUserRole(roleId);
      showSuccess(`Role set to ${roleId}`);
      
      // Redirect to appropriate dashboard
      setTimeout(() => {
        navigate(roleId === 'gamemaster' ? '/gamemaster' : '/solver');
      }, 500);
    } catch (error) {
      showError(error.message || 'Failed to set role');
      setSelectedRole(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="role-selection-page">
      <div className="role-selection-header">
        <h1>Choose Your Role</h1>
        <p className="role-selection-subtitle">
          Select how you want to experience Xplore and help us tailor your journey
        </p>
      </div>

      <div className="role-selection-container">
        {roles.map((role) => (
          <div
            key={role.id}
            className={`role-card-wrapper ${selectedRole === role.id ? 'selected' : ''}`}
          >
            <Card
              className="role-card"
              hoverable
              clickable
              onClick={() => handleSelectRole(role.id)}
            >
              <div className="role-card-content">
                <h2 className="role-card-title">{role.title}</h2>
                <p className="role-card-description">{role.description}</p>

                <div className="role-features">
                  <p className="role-features-label">Key Features:</p>
                  <ul className="role-features-list">
                    {role.features.map((feature, idx) => (
                      <li key={idx}>{feature}</li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={selectedRole === role.id ? 'primary' : 'secondary'}
                  fullWidth
                  loading={loading && selectedRole === role.id}
                  disabled={loading && selectedRole !== role.id}
                >
                  {selectedRole === role.id ? 'Selecting...' : 'Select Role'}
                </Button>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoleSelectionPage;
