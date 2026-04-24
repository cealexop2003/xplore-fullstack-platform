/**
 * App Component - Main application entry point
 * Handles routing and theme setup
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { StoryProvider } from './context/StoryContext.jsx';
import { StorySessionProvider } from './context/StorySessionContext.jsx';
import { Navbar } from './components/index.js';
import {
  HomePage,
  LoginPage,
  RoleSelectionPage,
  StorySelectionPage,
  StoryViewPage,
  StoryPanelPage,
  AnswerRiddlePage,
  RiddleOptionsPage,
  CreateRiddlesPage,
  DatabaseRiddlesPage,
  GamemasterDashboard,    
  SolverDashboard,
  StoryCompletionPage
} from './pages/index.js';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <StoryProvider>
        <StorySessionProvider>
          <Router>
            <div className="app">
              <Navbar />
              <main className="app-main">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<LoginPage isRegister={true} />} />
                  <Route path="/role-selection" element={<RoleSelectionPage />} />

                  {/* Solver Routes */}
                  <Route path="/solver" element={<SolverDashboard />} />
                  <Route path="/stories" element={<StorySelectionPage />} />
                  <Route path="/story/:storyId" element={<StoryViewPage />} />
                  <Route path="/story/:storyId/panel" element={<StoryPanelPage />} />
                  <Route path="/riddle/:riddleId/answer" element={<AnswerRiddlePage />} />
                  <Route path="/story-completion" element={<StoryCompletionPage />} />

                  {/* Gamemaster Routes */}
                  <Route path="/gamemaster" element={<GamemasterDashboard />} />
                  <Route path="/gamemaster/riddles" element={<RiddleOptionsPage />} />
                  <Route path="/gamemaster/riddles/database" element={<DatabaseRiddlesPage />} />
                  <Route path="/gamemaster/create-riddle" element={<CreateRiddlesPage />} />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </Router>
        </StorySessionProvider>
      </StoryProvider>
    </AuthProvider>
  );
}

export default App;
