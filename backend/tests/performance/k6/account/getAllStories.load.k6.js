// Route: GET /api/account/:id/story

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = 'http://localhost:3000/api/account';
const LOAD_VUS = 4200;
const RAMP_DURATION = '1m';
const LOAD_DURATION = '3m';

export const options = {
    stages: [
        // Gradual ramp-up for load testing
        { duration: RAMP_DURATION, target: LOAD_VUS }, 
        { duration: LOAD_DURATION, target: LOAD_VUS },
        { duration: RAMP_DURATION, target: 0 }      
    ],
    thresholds: {
        // Non-Functional Requirements thresholds:
        http_req_failed: ['rate<0.01'], // Less than 1% error rate
        http_req_duration: ['p(95)<300'], // 95% of requests must complete within 300ms
    }
};

export default () => {
    // Test data - using existing mock data IDs
    const accountId = Math.floor(Math.random() * 5) + 1;
    
    // GET request to fetch all stories for the account
    const resp = http.get(`${BASE_URL}/${accountId}/story`);

    // Check responses
    check(resp, { 'Is status 200?': (r) => r.status === 200 }); // Check how many requests return 200
    check(resp, { 'Is status 2xx?': (r) => Math.floor(r.status/100) === 2 });
    check(resp, { 'Is status 3xx?': (r) => Math.floor(r.status/100) === 3 });
    check(resp, { 'Is status 4xx?': (r) => Math.floor(r.status/100) === 4 });
    check(resp, { 'Is status 5xx?': (r) => Math.floor(r.status/100) === 5 });
    
    check(resp, { 'Has stories data': (r) => r.json('data') !== undefined && Array.isArray(r.json('data')) });

    // Simulate realistic user behavior
    sleep(Math.random() * 5);
};
