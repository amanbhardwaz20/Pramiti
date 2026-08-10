import { Groq } from 'groq-sdk';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Helper function to generate or update chat title based on conversation context
 * @param {Array} messages - Array of message objects [{ role, content }]
 * @param {string} currentTitle - Existing chat title (default "New Chat")
 * @returns {Promise<string>} Updated or current chat title
 */
export async function generateChatTitle(messages = [], currentTitle = "New Chat") {
  if (!Array.isArray(messages) || messages.length === 0) {
    return currentTitle;
  }

  const userMessages = messages.filter(m => m.role === 'user');
  const isFirstQuery = userMessages.length <= 2;
  const recentMessages = messages.slice(-10).map(m => `${m.role}: ${m.content}`).join('\n');

  const prompt = isFirstQuery
    ? `Generate a 3-4 word title summarizing this message. Return ONLY the 3-4 word title, no quotes or punctuation.\n\nUser Message: ${userMessages[0]?.content || messages[0]?.content}`
    : `Current Title: "${currentTitle}"\n\nRecent 10 Messages:\n${recentMessages}\n\nTask: Analyze if the conversation topic has significantly shifted away from "${currentTitle}". If it has shifted, generate a new 3-4 word title describing the new topic. If the topic is still the same or closely related, return EXACTLY the text: NO_CHANGE. Return ONLY the title or NO_CHANGE, nothing else.`;

  // 1. Try Groq SDK
  const groqApiKey = process.env.GROQ_API_KEY;
  if (groqApiKey && !groqApiKey.includes('your_groq_api_key')) {
    try {
      const groq = new Groq({ apiKey: groqApiKey });
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 15,
        temperature: 0.3
      });

      const result = response.choices[0]?.message?.content?.trim().replace(/^["']|["']$/g, '');
      if (result && result !== 'NO_CHANGE') {
        return result;
      }
      return currentTitle;
    } catch (error) {
      console.warn("[TitleService] Groq generation notice:", error.message);
    }
  }

  // 2. Fallback to Gemini SDK
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (geminiApiKey && !geminiApiKey.includes('your_gemini_api_key')) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      const res = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });
      const result = res.text?.trim().replace(/^["']|["']$/g, '');
      if (result && result !== 'NO_CHANGE') {
        return result;
      }
      return currentTitle;
    } catch (gErr) {
      console.warn("[TitleService] Gemini generation notice:", gErr.message);
    }
  }

  // 3. Fallback title slicing if API calls failed
  const firstText = (userMessages[0]?.content || '').trim();
  if (firstText && (currentTitle === 'New Chat' || isFirstQuery)) {
    return firstText.length > 25 ? firstText.slice(0, 25).trim() + '...' : firstText;
  }

  return currentTitle;
}
