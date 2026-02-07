const { extractStructuredFeaturesPair } = require('../services/geminiExtractor');
const { computeScore } = require('../services/scoreEngine');
const { explain } = require('../services/geminiExplainer');

// TIER 1 parameters that are critical
const TIER1_PARAMETERS = [
  'coreSkills',
  'tools',
  'relevantExperience',
  'totalExperience',
  'responsibilities',
  'title',
  'industry',
  'projectRelevance',
  'skillRecency'
];

/**
 * Check which TIER 1 parameters are missing from the analysis
 */
exports.checkMissingParameters = async (req, res) => {
  try {
    const { resumeFeatures, jobFeatures } = req.body;

    if (!resumeFeatures) {
      return res.status(400).json({ error: 'resumeFeatures are required' });
    }

    const missingParameters = [];

    // Check each TIER 1 parameter
    for (const param of TIER1_PARAMETERS) {
      const value = resumeFeatures[param];

      // Determine if parameter is missing or empty
      const isEmpty = 
        value === null ||
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0) ||
        (typeof value === 'number' && value === 0);

      if (isEmpty) {
        missingParameters.push(param);
      }
    }

    res.json({
      success: true,
      missingCount: missingParameters.length,
      missingParameters: missingParameters,
      hasGaps: missingParameters.length > 0
    });
  } catch (error) {
    console.error('Error checking missing parameters:', error);
    res.status(500).json({
      error: 'Failed to check missing parameters',
      details: error.message
    });
  }
};

/**
 * Detect low overlap parameters and extract JD suggestions for smart chatbot
 */
exports.getLowOverlapParameters = async (req, res) => {
  try {
    const { breakdown, resumeFeatures, jobFeatures } = req.body;

    if (!breakdown || !jobFeatures) {
      return res.status(400).json({ error: 'breakdown and jobFeatures are required' });
    }

    const lowOverlapParams = [];
    const parameterDetails = {};

    // Parameters to check for low overlap (not empty, but poor match)
    const OVERLAP_CHECK_PARAMS = [
      'coreSkills',
      'secondarySkills',
      'tools',
      'responsibilities',
      'softSkills',
      'keywords',
      'certifications',
      'leadership',
      'achievements',
      'projectRelevance',
      'toolProficiency',
      'skillCoverage'
    ];

    for (const param of OVERLAP_CHECK_PARAMS) {
      const paramBreakdown = breakdown[param];
      
      if (!paramBreakdown) continue;

      // Check for low overlap (match === 0 or 0.5)
      if (paramBreakdown.match === 0 || paramBreakdown.match === 0.5) {
        lowOverlapParams.push(param);
        
        // Extract JD suggestions and current resume value
        parameterDetails[param] = {
          currentMatch: paramBreakdown.match,
          resumeValue: paramBreakdown.resumeValue || resumeFeatures[param] || [],
          jobValue: paramBreakdown.jobValue || jobFeatures[param] || [],
          jobSuggestions: Array.isArray(jobFeatures[param]) 
            ? jobFeatures[param].slice(0, 15) 
            : (jobFeatures[param] ? [jobFeatures[param]] : []),
          reason: paramBreakdown.reason,
          paramType: getParameterType(param)
        };
      }
    }

    res.json({
      success: true,
      hasLowOverlap: lowOverlapParams.length > 0,
      lowOverlapCount: lowOverlapParams.length,
      lowOverlapParameters: lowOverlapParams,
      parameterDetails: parameterDetails
    });
  } catch (error) {
    console.error('Error detecting low overlap parameters:', error);
    res.status(500).json({
      error: 'Failed to detect low overlap parameters',
      details: error.message
    });
  }
};

/**
 * Determine parameter type for appropriate UI handling
 */
function getParameterType(param) {
  const arrayParams = ['coreSkills', 'secondarySkills', 'tools', 'certifications', 'leadership', 'keywords', 'softSkills', 'toolProficiency'];
  const projectParams = ['projectRelevance', 'achievements'];
  const textParams = ['responsibilities'];

  if (arrayParams.includes(param)) return 'multiselect';
  if (projectParams.includes(param)) return 'text';
  if (textParams.includes(param)) return 'textarea';
  return 'text';
}

/**
 * Enhance analysis with user-selected low overlap data
 */
exports.enhanceWithLowOverlapData = async (req, res) => {
  try {
    const { resumeFeatures, jobFeatures, breakdown, collectedData, originalScore } = req.body;

    if (!resumeFeatures || !collectedData) {
      return res.status(400).json({ error: 'resumeFeatures and collectedData are required' });
    }

    const { computeScore } = require('../services/scoreEngine');
    const { explain } = require('../services/geminiExplainer');

    // Merge collected data into resume features
    const enhancedResumeFeatures = {
      ...resumeFeatures,
      ...collectedData
    };

    // For array parameters, merge arrays instead of replacing
    const arrayParams = ['coreSkills', 'secondarySkills', 'tools', 'certifications', 'leadership', 'keywords', 'softSkills', 'toolProficiency'];
    
    for (const param of arrayParams) {
      if (Array.isArray(resumeFeatures[param]) && Array.isArray(collectedData[param])) {
        enhancedResumeFeatures[param] = [
          ...new Set([...resumeFeatures[param], ...collectedData[param]])
        ];
      }
    }

    // Recalculate score with enhanced features
    const { finalScore: newScore, breakdown: newBreakdown } = computeScore(enhancedResumeFeatures, jobFeatures);

    // Generate updated explanations
    const explanation = await explain({
      score: newScore,
      breakdown: newBreakdown,
      resumeFeatures: enhancedResumeFeatures,
      jobFeatures
    });

    // Calculate improvement for each parameter
    const parameterImprovements = {};
    for (const param of Object.keys(collectedData)) {
      const oldMatch = breakdown[param]?.match || 0;
      const newMatch = newBreakdown[param]?.match || 0;
      parameterImprovements[param] = {
        before: oldMatch,
        after: newMatch,
        improved: newMatch > oldMatch
      };
    }

    const response = {
      originalScore: originalScore || 0,
      newScore,
      scoreImprovement: Math.round((newScore - (originalScore || 0)) * 100) / 100,
      breakdown: newBreakdown,
      enhancedResumeFeatures,
      jobFeatures,
      reasons: explanation.reasons || [],
      improvements: explanation.improvements || [],
      collectedData: collectedData,
      originalResumeFeatures: resumeFeatures,
      parameterImprovements: parameterImprovements
    };

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error enhancing with low overlap data:', error);
    res.status(500).json({
      error: 'Failed to enhance analysis',
      details: error.message
    });
  }
};

/**
 * Enhance the analysis with manually provided missing data and recalculate score
 */
exports.enhanceAnalysisWithMissingData = async (req, res) => {
  try {
    const { resumeFeatures, jobFeatures, collectedData, resumeText, jobText } = req.body;

    if (!resumeFeatures || !collectedData) {
      return res.status(400).json({ error: 'resumeFeatures and collectedData are required' });
    }

    // Merge collected data into resume features
    const enhancedResumeFeatures = {
      ...resumeFeatures,
      ...collectedData
    };

    // If arrays, merge them instead of replacing
    for (const param of TIER1_PARAMETERS) {
      if (Array.isArray(resumeFeatures[param]) && Array.isArray(collectedData[param])) {
        enhancedResumeFeatures[param] = [
          ...new Set([...resumeFeatures[param], ...collectedData[param]])
        ];
      }
    }

    console.log('📊 Enhanced Features:', {
      originalCoreSkills: resumeFeatures.coreSkills?.length || 0,
      enhancedCoreSkills: enhancedResumeFeatures.coreSkills?.length || 0
    });

    // Recalculate score with enhanced features
    const { finalScore: newScore, breakdown } = computeScore(enhancedResumeFeatures, jobFeatures);

    // Generate updated explanations
    const explanation = await explain({
      score: newScore,
      breakdown,
      resumeFeatures: enhancedResumeFeatures,
      jobFeatures
    });

    const response = {
      originalScore: req.body.originalScore || 0,
      newScore,
      scoreImprovement: Math.round((newScore - (req.body.originalScore || 0)) * 100) / 100,
      breakdown,
      enhancedResumeFeatures,
      jobFeatures,
      reasons: explanation.reasons || [],
      improvements: explanation.improvements || [],
      collectedData: collectedData,
      originalResumeFeatures: resumeFeatures
    };

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error enhancing analysis:', error);
    res.status(500).json({
      error: 'Failed to enhance analysis',
      details: error.message
    });
  }
};
