const Anthropic = require('@anthropic-ai/sdk');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Methode non autorisee.' }) };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Jeton manquant.' }) };
  }

  // Verifie le jeton aupres de Supabase avant d'appeler Claude.
  let userRes;
  try {
    userRes = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SUPABASE_ANON_KEY, authorization: 'Bearer ' + token }
    });
  } catch (e) {
    return { statusCode: 502, body: JSON.stringify({ error: 'Impossible de joindre Supabase.' }) };
  }
  if (!userRes.ok) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Session invalide, reconnecte-toi.' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Corps de requete invalide.' }) };
  }

  const { system, messages } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Aucun message fourni.' }) };
  }

  try {
    const response = await anthropic.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 1024,
      system,
      messages,
    });
    return { statusCode: 200, body: JSON.stringify(response) };
  } catch (err) {
    return { statusCode: 502, body: JSON.stringify({ error: "Erreur lors de l'appel a Claude : " + err.message }) };
  }
};
