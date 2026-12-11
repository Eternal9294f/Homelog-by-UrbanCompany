import { handleHomelogAgentRequest } from '../../api/_agentHandler.js';

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method Not Allowed. Use POST /api/homelog-agent.' }),
    };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const result = await handleHomelogAgentRequest(body, process.env);
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    };
  } catch (err) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Invalid request payload for HomeLog Upkeep Agent.',
        detail: err?.message || 'Unknown error',
      }),
    };
  }
}
