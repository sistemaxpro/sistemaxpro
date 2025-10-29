import OpenAI from 'openai';

/**
 * OpenAI client configuration for Sistemax Pro
 * Provides centralized AI capabilities for the SaaS platform
 */
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // Required for client-side usage in React
});

export default openai;