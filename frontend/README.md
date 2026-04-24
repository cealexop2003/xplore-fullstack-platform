# 🚀 Xplore Frontend

**Educational Storytelling & Riddle-Solving Web Application**

## About

Xplore is an interactive educational platform where users can read stories, solve riddles, and create their own content. The platform supports two main user roles:

- **Solvers**: Read stories and solve integrated riddles
- **Gamemasters**: Create stories, riddles, and manage content

## Tech Stack

- **Frontend**: React 18.2 with React Router 6
- **Styling**: Modern CSS with CSS Variables
- **HTTP Client**: Axios
- **Testing**: Cypress (E2E)
- **Build Tool**: React Scripts 5
- **CI/CD**: GitHub Actions
- **Deployment**: Render

## 🚀 Quick Start

### Prerequisites
- Node.js 22+ and npm
- Backend API server running at `http://localhost:3000` or configured via environment variables

### Installation

```bash
# Clone the repository
git clone https://github.com/mileoudi/XploreFrontend.git
cd XploreFrontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your backend URL

# Start development server
npm start
```

The app will be available at `http://localhost:3001`

## Features

### Core Functionality
- **User Authentication**: Login/Register system
- **Role-based Access**: Solver and Gamemaster dashboards
- **Story Management**: Browse, read, and complete stories
- **Riddle System**: Solve riddles with hints and attempts tracking
- **Content Creation**: Create custom riddles and stories
- **Responsive Design**: Works on desktop, tablet, and mobile

### Key Pages
- **Homepage**: Landing page with authentication
- **Role Selection**: Choose between Solver/Gamemaster roles
- **Dashboards**: Role-specific interfaces
- **Story Panel**: Read stories with integrated riddles
- **Answer Riddle**: Interactive riddle-solving interface
- **Create Content**: Forms for creating riddles and stories

## 📁 Project Structure

```
XploreFrontend/
├── .github/
│   └── workflows/
│       └── ci.yaml          # CI/CD pipeline
├── cypress/
│   ├── e2e/                 # E2E test specs
│   └── support/             # Cypress support files
├── public/                  # Static assets
├── src/
│   ├── api/                 # API service modules
## 🌐 API Integration

The frontend communicates with the backend API server. Configure via environment variables:

```bash
REACT_APP_API_BASE_URL=http://localhost:3000/api
```

### API Endpoints
- **Authentication**: `/api/auth/*`
- **Accounts**: `/api/account/{id}/*`
- **Stories**: `/api/account/{id}/story/*`
- **Riddles**: `/api/account/{id}/riddle/*`
- **Panels**: `/api/account/{id}/story/{storyId}/panel/*`
- **Answers**: `/api/account/{id}/story/{storyId}/riddle/{riddleId}/answer`
- **Hints**: `/api/hint/*`
- **Invitations**: `/api/invitation/*`

See `src/api/` directory for detailed API service implementations.

## 🧪 Testing

### E2E Tests with Cypress

```bash
# Open Cypress Test Runner
npm run cypress:open

# Run tests headlessly
npm run cypress:run

# Run tests in specific browser
npm run test:e2e:chrome
```

### Test Coverage
- User authentication flow
- Role selection (Solver/Gamemaster)
- Story browsing and selection
- Riddle solving with hints
- Answer validation
- Custom riddle creation
- Complete story flow

## 🚀 Deployment

The application is deployed on Render with automatic deployments from the `main` branch.

**Live App**: [xplorefrontend.onrender.com](https://xplorefrontend.onrender.com)

### Environment Variables (Production)
```bash
REACT_APP_API_BASE_URL=https://xplorebackend-8p3l.onrender.com/api
```

## 🛠️ Available Scripts

```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run lint       # Run ESLint
npm run format     # Format code with Prettier
npm run cypress:open   # Open Cypress Test Runner
npm run cypress:run    # Run Cypress tests headlessly
```
## 👥 Team

Developed by the Xplore Team at ECE Auth.

**Check out Xplore design**: [github.com/mileoudi/Software-Engineering-Project](https://github.com/mileoudi/Software-Engineering-Project)