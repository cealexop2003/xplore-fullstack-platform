/**
 * Mock Data for Frontend Testing
 * Use this when backend is not available
 */

export const mockStories = [
  {
    id: 1,
    title: 'The Mystery of the Ancient Temple',
    description: 'Explore an ancient temple filled with riddles and secrets. Test your problem-solving skills as you uncover ancient mysteries!',
    difficulty: 'Medium',
    totalPanels: 5,
    totalRiddles: 3,
    panels: [
      {
        id: 1,
        story_id: 1,
        content: 'You stand before an ancient temple, its stone walls covered in mysterious symbols. The entrance beckons you forward.',
        order: 1
      },
      {
        id: 2,
        story_id: 1,
        content: 'As you enter, the door closes behind you. Torches light up, revealing a chamber with three doors.',
        order: 2
      }
    ],
    riddles: [
      {
        id: 1,
        riddle_content: 'I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?',
        correct_answer: 'echo',
        hint: 'Think about sound reflection'
      }
    ]
  },
  {
    id: 2,
    title: 'Adventures in Mathematics',
    description: 'A journey through the world of numbers, equations, and mathematical thinking. Perfect for math enthusiasts!',
    difficulty: 'Easy',
    totalPanels: 4,
    totalRiddles: 2,
    panels: [
      {
        id: 3,
        story_id: 2,
        content: 'Welcome to the land of numbers, where equations come to life and patterns reveal secrets.',
        order: 1
      }
    ],
    riddles: [
      {
        id: 2,
        riddle_content: 'What is 15 + 27?',
        correct_answer: '42',
        hint: 'Add the numbers together'
      }
    ]
  },
  {
    id: 3,
    title: 'The Science Quest',
    description: 'Discover the wonders of science through interactive experiments and challenges. Explore physics, chemistry, and biology!',
    difficulty: 'Hard',
    totalPanels: 6,
    totalRiddles: 4,
    panels: [
      {
        id: 4,
        story_id: 3,
        content: 'In the laboratory, beakers bubble and test tubes glow. Your scientific adventure begins now!',
        order: 1
      }
    ],
    riddles: [
      {
        id: 3,
        riddle_content: 'What is the chemical symbol for gold?',
        correct_answer: 'Au',
        hint: 'It comes from the Latin word Aurum'
      }
    ]
  }
];

export const mockUser = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  role: 'solver'
};

export const mockToken = 'mock_jwt_token_' + Date.now();
