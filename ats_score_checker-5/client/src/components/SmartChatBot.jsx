import React, { useState, useRef, useEffect } from 'react';

const SmartChatBot = ({ lowOverlapParameters, parameterDetails, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [collectedData, setCollectedData] = useState({});
  const [selectedItems, setSelectedItems] = useState({});
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: `I found ${lowOverlapParameters.length} important skill${lowOverlapParameters.length > 1 ? 's' : ''} missing from your profile. Let me help you select relevant ones from the job description! ✨`,
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const messagesEndRef = useRef(null);

  // Get parameter-friendly display names
  const getDisplayName = (param) => {
    const names = {
      coreSkills: 'Core Skills',
      secondarySkills: 'Secondary Skills',
      tools: 'Tools & Technologies',
      responsibilities: 'Key Responsibilities',
      softSkills: 'Soft Skills',
      keywords: 'Keywords',
      certifications: 'Certifications',
      leadership: 'Leadership Experience',
      achievements: 'Achievements',
      projectRelevance: 'Project Relevance',
      toolProficiency: 'Tool Proficiency',
      skillCoverage: 'Skill Coverage'
    };
    return names[param] || param;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleAddMessage = (text, sender) => {
    setMessages(prev => [...prev, {
      id: prev.length + 1,
      text,
      sender,
      timestamp: new Date()
    }]);
  };

  const handleToggleItem = (paramName, item) => {
    const currentSelected = selectedItems[paramName] || [];
    
    if (currentSelected.includes(item)) {
      // Remove item
      setSelectedItems({
        ...selectedItems,
        [paramName]: currentSelected.filter(i => i !== item)
      });
    } else {
      // Add item
      setSelectedItems({
        ...selectedItems,
        [paramName]: [...currentSelected, item]
      });
    }
  };

  const handleContinue = () => {
    const currentParam = lowOverlapParameters[currentQuestionIndex];
    const selected = selectedItems[currentParam] || [];

    if (selected.length === 0) {
      alert('Please select at least one item to continue');
      return;
    }

    // Record the selection
    setCollectedData({
      ...collectedData,
      [currentParam]: selected
    });

    // Add message to conversation
    handleAddMessage(
      `✓ Selected ${selected.length} item${selected.length > 1 ? 's' : ''}: ${selected.join(', ')}`,
      'user'
    );

    // Check if more questions
    if (currentQuestionIndex < lowOverlapParameters.length - 1) {
      // Move to next
      const nextParam = lowOverlapParameters[currentQuestionIndex + 1];
      const nextDetail = parameterDetails[nextParam];
      
      handleAddMessage(
        `Great! Now let's improve ${getDisplayName(nextParam)}. Select from the job description:`,
        'bot'
      );

      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedItems({ ...selectedItems, [currentParam]: [] });
    } else {
      // All done
      setIsCompleted(true);
      handleAddMessage(
        "Perfect! 🎉 I've collected all your selections. Updating your ATS score...",
        'bot'
      );

      // Call parent with all collected data
      setTimeout(() => {
        onComplete(collectedData);
      }, 1500);
    }
  };

  const handleSkip = () => {
    const currentParam = lowOverlapParameters[currentQuestionIndex];

    // Skip this parameter (don't add to collectedData)
    handleAddMessage(
      `Skipping ${getDisplayName(currentParam)}`,
      'user'
    );

    if (currentQuestionIndex < lowOverlapParameters.length - 1) {
      const nextParam = lowOverlapParameters[currentQuestionIndex + 1];
      const nextDetail = parameterDetails[nextParam];
      
      handleAddMessage(
        `Got it! Let's improve ${getDisplayName(nextParam)}. Select from the job description:`,
        'bot'
      );

      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedItems({ ...selectedItems, [currentParam]: [] });
    } else {
      setIsCompleted(true);
      handleAddMessage(
        "Done! 🎉 Updating your ATS score...",
        'bot'
      );

      setTimeout(() => {
        onComplete(collectedData);
      }, 1500);
    }
  };

  if (!lowOverlapParameters || lowOverlapParameters.length === 0) {
    return null;
  }

  const currentParam = lowOverlapParameters[currentQuestionIndex];
  const paramDetail = parameterDetails[currentParam];
  const currentSelected = selectedItems[currentParam] || [];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-8 duration-500 overflow-hidden">
      {/* Header */}
      <div className={`text-white p-4 rounded-t-2xl ${isCompleted ? 'bg-gradient-to-r from-emerald-600 to-emerald-700' : 'bg-gradient-to-r from-indigo-600 to-indigo-700'}`}>
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-sm">
            {isCompleted ? '✓' : '✨'}
          </span>
          {isCompleted ? 'Enhancing Your Profile' : 'Select Relevant Skills'}
        </h3>
        <p className="text-sm text-white/80 mt-1">
          {isCompleted ? 'Recalculating...' : `Step ${currentQuestionIndex + 1} of ${lowOverlapParameters.length}`}
        </p>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Messages */}
        <div className="p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}
            >
              <div
                className={`max-w-2xl px-4 py-3 rounded-lg text-sm ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Selection Area */}
        {!isCompleted && paramDetail && (
          <div className="bg-white border-t border-slate-200 p-4 space-y-4">
            {/* Current Parameter Title */}
            <div>
              <p className="text-sm font-bold text-slate-900 mb-1">
                {getDisplayName(currentParam)}
              </p>
              <p className="text-xs text-slate-500">Current match: {(paramDetail.currentMatch * 100).toFixed(0)}%</p>
            </div>

            {/* Suggestion Tags */}
            {paramDetail.jobSuggestions && paramDetail.jobSuggestions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">Select from job description:</p>
                <div className="flex flex-wrap gap-2">
                  {paramDetail.jobSuggestions.map((item, idx) => {
                    const isSelected = currentSelected.includes(item);
                    return (
                      <button
                        key={idx}
                        onClick={() => handleToggleItem(currentParam, item)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all active:scale-95 ${
                          isSelected
                            ? 'bg-green-500 text-white ring-2 ring-green-300 shadow-md'
                            : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border border-indigo-300 hover:border-indigo-400'
                        }`}
                      >
                        {item}
                        {isSelected && ' ✓'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Summary */}
            {currentSelected.length > 0 && (
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <p className="text-xs font-semibold text-green-700 mb-2">✓ Selected ({currentSelected.length}):</p>
                <div className="flex flex-wrap gap-2">
                  {currentSelected.map((item, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleContinue}
                disabled={currentSelected.length === 0}
                className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold transition-all ${
                  currentSelected.length === 0
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-green-500 hover:bg-green-600 text-white hover:-translate-y-0.5 shadow-lg active:scale-95'
                }`}
              >
                Continue ({currentSelected.length})
              </button>
              <button
                onClick={handleSkip}
                className="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-bold transition-colors active:scale-95"
              >
                Skip
              </button>
            </div>
          </div>
        )}

        {/* Processing State */}
        {isCompleted && (
          <div className="p-4 bg-emerald-50 border-t border-emerald-200 flex items-center justify-center gap-3">
            <div className="animate-spin h-5 w-5 border-2 border-emerald-600 border-t-transparent rounded-full"></div>
            <p className="text-sm text-emerald-700 font-semibold">Recalculating your ATS score...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartChatBot;
