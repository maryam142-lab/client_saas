const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.generateProposal = async (req, res) => {
  const { projectTitle, description, budget, timeline } = req.body;

  if (!projectTitle || !description || !budget || !timeline) {
    return res.status(400).json({ message: 'All fields are required: projectTitle, description, budget, timeline' });
  }

  try {
    const prompt = `
You are a professional freelance proposal writer.
Return ONLY valid JSON. Do not include markdown, code fences, or extra text.

Project Title: ${projectTitle}
Description: ${description}
Budget: ${budget}
Timeline: ${timeline}

JSON schema:
{
  "proposal": "A professional proposal text (2-3 paragraphs)",
  "milestones": [
    {
      "name": "Milestone name",
      "description": "Brief description",
      "duration": "Time estimate",
      "deliverables": ["Deliverable 1", "Deliverable 2"]
    }
  ],
  "pricing": {
    "total": "${budget}",
    "breakdown": [
      {
        "item": "Service/Item name",
        "amount": "Price",
        "description": "Brief description"
      }
    ],
    "paymentTerms": "Payment terms description"
  }
}

Make the proposal professional, persuasive, and tailored to the project details. Ensure milestones are realistic for the timeline and budget.
`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const generatedContent = result.response.text();

    // Parse the JSON response (handle stray text/code fences defensively)
    let proposalData;
    try {
      proposalData = JSON.parse(generatedContent);
    } catch (parseError) {
      const jsonMatch = generatedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          proposalData = JSON.parse(jsonMatch[0]);
        } catch (nestedError) {
          return res.status(500).json({ message: 'Failed to parse AI response', error: nestedError.message });
        }
      } else {
        return res.status(500).json({ message: 'Failed to parse AI response', error: parseError.message });
      }
    }

    res.json(proposalData);
  } catch (error) {
    console.error('Gemini API error:', error);

    const status = error.status || error.response?.status || 500;
    const message = error.message || 'Failed to generate proposal';

    if (status === 429) {
      return res.status(429).json({
        message,
        error: error.response?.data || error,
      });
    }

    res.status(status).json({
      message,
      error: error.response?.data || error,
    });
  }
};
