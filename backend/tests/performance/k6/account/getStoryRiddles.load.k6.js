// ---------------------------- Load test targeting response time  ---------------------------
// Objective: Test system's behavior for an expected number of users
// Route: GET /api/account/:id/story/:storyId/riddle

import http from 'k6/http';
import { check, sleep } from 'k6';

// Non-Functional Requirements thresholds
export const options = {
    stages: [
        // Gradual ramp-up for load testing
        { duration: '1m', target: 4050 }, // Ramp up to 4050 users over 1 minute
        { duration: '3m', target: 4050 }, // Stay at 4050 users for 3 minutes
        { duration: '1m', target: 0 }    // Ramp down to 0 users over 1 minute        
    ],
    // To detect system degradation automatically we can set thresholds, that break the test the moment they are violated.
    // Thresholds are based on the system's non-Functional Requirements.
    thresholds: {
        // Non-Functional Requirements thresholds
        http_req_failed: ['rate<0.01'], // Less than 1% error rate
        http_req_duration: ['p(95)<300'], // 95% of requests must complete within 300ms
    }
};

export default () => {
    // Test data - using existing mock data IDs
    const accountId = Math.floor(Math.random() * 5) + 1; // Random account ID (1-5)
    const storyId = Math.floor(Math.random() * 2) + 1;   // Random story ID (1-2)
    
    // GET request to fetch riddles for a specific story
    const resp = http.get(`http://localhost:3000/api/account/${accountId}/story/${storyId}/riddle`);

    // Check responses
    check(resp, { 'Is status 200?': (r) => r.status === 200 }); // Check how many requests return 200
    check(resp, { 'Is status 2xx?': (r) => Math.floor(r.status/100) === 2 }); // Check how many requests return 2xx
    check(resp, { 'Is status 3xx?': (r) => Math.floor(r.status/100) === 3 }); // Check how many requests return 3xx
    check(resp, { 'Is status 4xx?': (r) => Math.floor(r.status/100) === 4 }); // Check how many requests return 4xx
    check(resp, { 'Is status 5xx?': (r) => Math.floor(r.status/100) === 5 }); // Check how many requests return 5xx
    
    // Additional check for successful data retrieval
    check(resp, { 'Has riddles data': (r) => r.json('data') !== undefined });

    // Simulate realistic user behavior
    sleep(Math.random() * 5); // Delay between [0, 5] seconds after each request (applies for each VU independently)
};