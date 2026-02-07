const { GoogleGenerativeAI } = require('@google/generative-ai');

// Get API key from environment
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('GEMINI_API_KEY environment variable is not set');
}

const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Save chatbot responses - store them for future reference
 */
exports.saveChatResponse = async (req, res) => {
  try {
    const { ctc, location, experience, joinImmediate } = req.body;

    if (!ctc || !location || !experience || !joinImmediate) {
      return res.status(400).json({
        error: 'Missing required fields: ctc, location, experience, joinImmediate',
      });
    }

    // Save to a data structure (in production, this would be a database)
    const response = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ctc,
      location,
      experience,
      joinImmediate,
      status: 'saved',
    };

    // Log for verification
    console.log('📋 Chat Response Saved:', response);

    res.json({
      success: true,
      message: 'Your profile information has been saved successfully!',
      data: response,
    });
  } catch (error) {
    console.error('Error saving chat response:', error);
    res.status(500).json({
      error: 'Failed to save chat response',
      details: error.message,
    });
  }
};

/**
 * Generate AI recommendations based on chat data and analysis results
 */
exports.generateRecommendations = async (req, res) => {
  try {
    const { ctc, location, experience, joinImmediate, score, jobTitle } = req.body;

    if (!ctc || !location || !experience || !joinImmediate || score === undefined) {
      return res.status(400).json({
        error: 'Missing required fields for recommendation generation',
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `Based on the following candidate profile and ATS analysis, provide personalized career recommendations:

Candidate Profile:
- Current CTC: ${ctc}
- Preferred Location: ${location}
- Years of Experience: ${experience}
- Can Join Immediately: ${joinImmediate}
- Position Applied: ${jobTitle || 'Not specified'}
- ATS Match Score: ${score}%

Please provide:
1. 2-3 brief recommendations for improving their candidacy
2. Salary expectation guidance based on their CTC and experience
3. One key next step to take

Keep the response concise and actionable.`;

    const result = await model.generateContent(prompt);
    const recommendations = result.response.text();

    res.json({
      success: true,
      recommendations,
      metadata: {
        score,
        experience,
        location,
        joinImmediate,
      },
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({
      error: 'Failed to generate recommendations',
      details: error.message,
    });
  }
};
