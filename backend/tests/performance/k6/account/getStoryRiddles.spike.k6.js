// ---------------------------- Spike test ----------------------------
// Objective: Test the system's ability to handle sudden surges in workload

import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        // Baseline: normal traffic (~33% of sustained capacity)
        { duration: '20s', target: 400 },    // Ramp to baseline (normal traffic)
        { duration: '20s', target: 400 },    // Hold baseline
        
        // First spike: moderate surge (e.g., promotion starts)
        { duration: '10s', target: 1000 },   // Sudden spike (2.5x baseline, 83% capacity)
        { duration: '20s', target: 1000 },   // Hold spike
        { duration: '10s', target: 400 },    // Drop back to baseline
        { duration: '20s', target: 400 },    // Recover at baseline
        
        // Second spike: near/exceeding capacity (e.g., viral content)
        { duration: '10s', target: 3900 },   // Peak spike (10.3x baseline, 344% sustained capacity)
        { duration: '20s', target: 3900 },   // Hold at peak - testing brief overload
        { duration: '10s', target: 400 },    // Drop back to baseline
        { duration: '20s', target: 400 },    // Final recovery at baseline
        // Total duration: 2 minutes 40 seconds
    ],
    thresholds: {
        // Non-Functional Requirements thresholds
        http_req_failed: ['rate<0.01'], // Less than 1% error rate
        http_req_duration: ['p(95)<300'], // 95% of requests must complete within 300ms
    },
};

export default () => {
    // Use actual mock data IDs to distribute load
    // Mock accounts: 1-5, Mock stories: 1-3
    const accountIds = [1, 2, 3, 4, 5];
    const storyIds = [1, 2, 3];
    
    const accountId = accountIds[Math.floor(Math.random() * accountIds.length)];
    const storyId = storyIds[Math.floor(Math.random() * storyIds.length)];
    
    // Use environment variable for API URL (defaults to localhost for local testing)
    const API_URL = __ENV.API_URL || 'http://localhost:3000';
    
    // Get story riddles endpoint: GET /api/account/:id/story/:storyId/riddle
    const resp = http.get(`${API_URL}/api/account/${accountId}/story/${storyId}/riddle`);

    // Check responses
    check(resp, { 'Is status 200?': (r) => r.status === 200 }); // Check how many requests return 200
    check(resp, { 'Is status 2xx?': (r) => Math.floor(r.status/100) === 2 }); // Check how many requests return 2xx
    // Additional checks for response body (if 200 response)
    if (resp.status === 200) {
        check(resp, {
            'Response has riddles array': (r) => {
                try {
                    const body = JSON.parse(r.body);
                    return body.success === true && Array.isArray(body.data);
                } catch (e) {
                    return false;
                }
            }
        });
    }

    // Simulate realistic user behavior
    sleep(Math.random() * 5); // Delay between [0, 5] seconds after each request (applies for each VU independently)
}
