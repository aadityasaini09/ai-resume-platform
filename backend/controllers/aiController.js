const Groq = require('groq-sdk');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const User = require('../models/User');
const ChatSession = require('../models/ChatSession');
const Notification = require('../models/Notification');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const callGroq = async (messages, systemPrompt = '') => {
  const msgs = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: msgs,
    temperature: 0.7,
    max_tokens: 2048,
  });
  return completion.choices[0].message.content;
};

// @desc Analyze resume with AI
exports.analyzeResume = async (req, res) => {
  try {
    let resumeText = '';
    if (req.file) {
      const dataBuffer = fs.readFileSync(req.file.path);
      const parsed = await pdfParse(dataBuffer);
      resumeText = parsed.text;
      fs.unlinkSync(req.file.path);
    } else if (req.body.text) {
      resumeText = req.body.text;
    } else {
      return res.status(400).json({ success: false, message: 'No resume content provided' });
    }

    const targetRole = req.body.targetRole || 'Software Developer';
    const systemPrompt = `You are an expert resume analyzer and career coach. Analyze resumes and provide detailed, actionable feedback in JSON format only.`;
    const userMessage = `Analyze this resume for a ${targetRole} position and respond ONLY with valid JSON in this exact structure:
{
  "atsScore": <number 0-100>,
  "overallRating": <number 1-10>,
  "summary": "<brief overall assessment>",
  "grammarIssues": ["<issue1>", "<issue2>"],
  "weakSentences": ["<weak sentence>"],
  "missingKeywords": ["<keyword1>", "<keyword2>"],
  "strengths": ["<strength1>", "<strength2>"],
  "improvements": [
    {"section": "<section name>", "issue": "<problem>", "suggestion": "<fix>"}
  ],
  "suggestedSummary": "<improved professional summary>",
  "recommendedSkills": ["<skill1>", "<skill2>"],
  "betterBulletPoints": [
    {"original": "<original>", "improved": "<improved>"}
  ]
}

Resume:
${resumeText.substring(0, 3000)}`;

    const response = await callGroq([{ role: 'user', content: userMessage }], systemPrompt);
    let analysis;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      analysis = JSON.parse(jsonMatch ? jsonMatch[0] : response);
    } catch {
      return res.status(500).json({ success: false, message: 'AI response parsing failed' });
    }

    await User.findByIdAndUpdate(req.user._id, { $inc: { aiUsageCount: 1 } });
    await Notification.create({
      user: req.user._id,
      title: 'Resume Analysis Complete',
      message: `Your resume scored ${analysis.atsScore}/100 ATS score.`,
      type: 'success',
      link: '/dashboard'
    });

    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Generate resume content
exports.generateContent = async (req, res) => {
  try {
    const { type, role, context } = req.body;
    const prompts = {
      summary: `Generate a professional resume summary for a ${role}. ${context || ''}. Make it ATS-friendly, 3-4 sentences, highlighting key skills and value proposition. Return only the summary text.`,
      experience: `Generate 4-5 strong bullet points for a ${role} experience at a company. ${context || ''}. Start each with an action verb, include metrics where possible. Return as JSON array: ["bullet1", "bullet2"]`,
      project: `Generate a professional project description for a ${role}. Project context: ${context || ''}. Include technologies, impact, and key features in 2-3 sentences. Return only the description.`,
    };
    const prompt = prompts[type] || prompts.summary;
    const content = await callGroq([{ role: 'user', content: prompt }]);
    await User.findByIdAndUpdate(req.user._id, { $inc: { aiUsageCount: 1 } });
    res.json({ success: true, content: content.trim() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Generate interview questions
exports.generateInterviewQuestions = async (req, res) => {
  try {
    const { type, difficulty, count = 5 } = req.body;
    const prompt = `Generate ${count} ${difficulty} level ${type} interview questions with detailed answers. Return ONLY valid JSON array:
[
  {
    "question": "<question text>",
    "answer": "<detailed answer>",
    "tips": "<interview tip>"
  }
]`;
    const response = await callGroq([{ role: 'user', content: prompt }]);
    let questions;
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      questions = JSON.parse(jsonMatch ? jsonMatch[0] : response);
    } catch {
      return res.status(500).json({ success: false, message: 'Failed to parse questions' });
    }
    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Evaluate interview answer
exports.evaluateAnswer = async (req, res) => {
  try {
    const { question, answer, type } = req.body;
    const prompt = `You are a ${type} technical interviewer. Evaluate this answer and respond ONLY with JSON:
{
  "score": <number 1-10>,
  "correctness": "<assessment of correctness>",
  "strengths": ["<strength1>"],
  "improvements": ["<improvement1>"],
  "betterAnswer": "<improved answer>",
  "confidenceScore": <1-10>,
  "communicationScore": <1-10>
}

Question: ${question}
Candidate Answer: ${answer}`;

    const response = await callGroq([{ role: 'user', content: prompt }]);
    let evaluation;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      evaluation = JSON.parse(jsonMatch ? jsonMatch[0] : response);
    } catch {
      return res.status(500).json({ success: false, message: 'Evaluation parsing failed' });
    }
    res.json({ success: true, evaluation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Chat with AI assistant
exports.chat = async (req, res) => {
  try {
    const { message, sessionId, history = [] } = req.body;
    const systemPrompt = `You are an expert career coach and technical interview assistant specializing in software development. 
Help users with: resume tips, interview preparation, technical questions (MERN stack, React, Node.js, JavaScript, etc.), career advice.
Be concise, practical, and encouraging. Format code with markdown if needed.`;

    const messages = [
      ...history.slice(-10).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message }
    ];

    const response = await callGroq(messages, systemPrompt);

    // Save to session if sessionId provided
    if (sessionId) {
      await ChatSession.findByIdAndUpdate(sessionId, {
        $push: {
          messages: [
            { role: 'user', content: message },
            { role: 'assistant', content: response }
          ]
        }
      });
    }

    await User.findByIdAndUpdate(req.user._id, { $inc: { aiUsageCount: 1 } });
    res.json({ success: true, response, sessionId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create new chat session
exports.createChatSession = async (req, res) => {
  try {
    const session = await ChatSession.create({ user: req.user._id, title: req.body.title || 'New Chat' });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get chat sessions
exports.getChatSessions = async (req, res) => {
  try {
    const sessions = await ChatSession.find({ user: req.user._id }).sort('-updatedAt').select('-messages');
    res.json({ success: true, sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single chat session
exports.getChatSession = async (req, res) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
