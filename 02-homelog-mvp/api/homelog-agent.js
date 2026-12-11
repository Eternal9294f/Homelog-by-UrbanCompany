import { handleHomelogAgentRequest } from './_agentHandler.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed. Use POST /api/homelog-agent.' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const result = await handleHomelogAgentRequest(body, process.env);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({
      error: 'Invalid request payload for HomeLog Upkeep Agent.',
      detail: err?.message || 'Unknown error',
    });
  }
}
