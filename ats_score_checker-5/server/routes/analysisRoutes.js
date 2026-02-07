const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');

/**
 * POST /api/analysis/check-missing
 * Check which TIER 1 parameters are missing from the resume
 */
router.post('/check-missing', analysisController.checkMissingParameters);

/**
 * POST /api/analysis/low-overlap
 * Detect parameters with low overlap and extract JD suggestions
 */
router.post('/low-overlap', analysisController.getLowOverlapParameters);

/**
 * POST /api/analysis/enhance-low-overlap
 * Enhance analysis with user-selected low overlap data and recalculate score
 */
router.post('/enhance-low-overlap', analysisController.enhanceWithLowOverlapData);

/**
 * POST /api/analysis/enhance
 * Enhance analysis with manually provided missing data and recalculate score
 */
router.post('/enhance', analysisController.enhanceAnalysisWithMissingData);

module.exports = router;
