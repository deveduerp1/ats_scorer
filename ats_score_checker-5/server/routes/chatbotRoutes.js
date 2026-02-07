const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

/**
 * POST /api/chatbot/save
 * Save user responses from chatbot
 */
router.post('/save', chatbotController.saveChatResponse);

/**
 * POST /api/chatbot/recommendations
 * Generate AI-powered recommendations based on profile and analysis
 */
router.post('/recommendations', chatbotController.generateRecommendations);

module.exports = router;
