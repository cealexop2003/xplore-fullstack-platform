# Xplore Backend API

> Educational storytelling Web Application - Backend API inspired by 'Ποιός σκότωσε τον κ. Χ;'

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)

A RESTful API built with Node.js and Express for an interactive educational storytelling platform. The application enables students to engage with narrative-driven riddles and puzzles in an immersive learning environment.

## 🌐 Live Application

**Backend API**: `https://xplorebackend-8p3l.onrender.com`

**Frontend Application**: `https://xplorefrontend.onrender.com/`

Use the backend URL to access the API endpoints directly, or visit the frontend to interact with the full application.

## ✨ Features

- **Story Management**: Create and manage interactive educational stories
- **Panel System**: Organize story content into sequential panels
- **Interactive Riddles**: Engage learners with challenging riddles and puzzles
- **Answer Validation**: Automated answer checking with feedback
- **Hint System**: Progressive hint system to guide learners
- **Invitation System**: Manage student access and participation
- **RESTful API**: Clean and intuitive API endpoints
- **Error Handling**: Centralized error handling with detailed error messages
- **Security**: Helmet.js for security headers, CORS configuration
- **Test Coverage**: Comprehensive unit tests with AVA and c8

## 🛠 Tech Stack

- **Runtime**: Node.js (≥18.0.0)
- **Framework**: Express.js
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: Helmet.js, CORS, express-rate-limit
- **Testing**: AVA, c8 (code coverage)

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)

## Installation

```bash
# Clone the repository
git clone https://github.com/mileoudi/XploreBackend.git
cd XploreBackend

npm install # Install dependencies
```
 **Set up environment variables**

Create a `.env` file in the root directory (see `.env.example`)
## API Documentation

### Base URL

```
http://localhost:3000/api
```

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Main Endpoints

#### Accounts
- `POST /api/accounts/register` - Register a new account
- `POST /api/accounts/login` - Login and receive JWT token
- `GET /api/accounts/profile` - Get user profile (authenticated)
- `PUT /api/accounts/profile` - Update user profile (authenticated)

#### Answers
- `POST /api/answers` - Submit an answer to a riddle
- `GET /api/answers/:id` - Get answer details
- `GET /api/answers/riddle/:riddleId` - Get answers for a specific riddle

For detailed API documentation, check the `api-tests.http` file in the project root.

## 🧪 Testing

### Run all tests & Generate coverage report

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```
## 👥 Team

Developed by the Xplore Team at ECE Auth.

**Check out Xplore design**: [XploreDesign](https://github.com/mileoudi/Software-Engineering-Project)

**Check out our Xplore Frontend Project**: [XploreFrontend](https://github.com/mileoudi/XploreFrontend)

## 🔗 Links

- **Backend Repository**: [XploreBackend](https://github.com/mileoudi/XploreBackend)
- **Frontend Repository**: [XploreFrontend](https://github.com/mileoudi/XploreFrontend)
- **Design Documentation**: [Software Engineering Project](https://github.com/mileoudi/Software-Engineering-Project)
- **Deploy on Render**: [render.com](https://render.com)

---

Made with ❤️ by the Xplore Team



