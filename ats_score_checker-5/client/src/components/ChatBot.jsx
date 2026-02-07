import React, { useState, useRef, useEffect } from 'react';

const ChatBot = ({ onChatComplete }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Welcome! 👋 I'd like to learn more about you to provide better recommendations.",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isWaiting, setIsWaiting] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [chatData, setChatData] = useState({
    ctc: '',
    location: '',
    experience: '',
    joinImmediate: '',
  });
  const messagesEndRef = useRef(null);

  const questions = [
    {
      id: 'ctc',
      question: "What's your current CTC (Cost To Company)?",
      placeholder: 'e.g., 10 LPA or $80,000',
      type: 'text',
    },
    {
      id: 'location',
      question: 'What is your preferred location?',
      placeholder: 'e.g., Bangalore, New York, Remote',
      type: 'text',
    },
    {
      id: 'experience',
      question: 'How many years of experience do you have?',
      placeholder: 'e.g., 5',
      type: 'number',
    },
    {
      id: 'joinImmediate',
      question: 'Can you join immediately?',
      placeholder: 'Select an option',
      type: 'select',
      options: ['Yes', 'No', 'In 2 weeks', 'In 1 month'],
    },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleAddMessage = (text, sender) => {
    const newMessage = {
      id: messages.length + 1,
      text,
      sender,
      timestamp: new Date(),
    };
    setMessages([...messages, newMessage]);

    if (sender === 'user') {
      setChatData({
        ...chatData,
        [questions[currentQuestion].id]: text,
      });
    }
  };

  const handleNextQuestion = (userResponse) => {
    if (!userResponse.trim()) {
      return;
    }

    // Add user message
    handleAddMessage(userResponse, 'user');

    // Check if all questions are answered
    if (currentQuestion < questions.length - 1) {
      setIsWaiting(false);
      setTimeout(() => {
        const nextQuestion = questions[currentQuestion + 1];
        handleAddMessage(nextQuestion.question, 'bot');
        setCurrentQuestion(currentQuestion + 1);
        setIsWaiting(true);
      }, 500);
    } else {
      // All questions answered
      const finalData = {
        ...chatData,
        [questions[currentQuestion].id]: userResponse,
      };
      setChatData(finalData);
      setIsWaiting(false);
      setIsCompleted(true);
      
      setTimeout(() => {
        handleAddMessage(
          "Perfect! 🎯 I've collected all your information. This will help match you with better opportunities.",
          'bot'
        );
        // Callback to parent component
        if (onChatComplete) {
          onChatComplete(finalData);
        }
      }, 500);
    }
  };

  const InputComponent = () => {
    const [input, setInput] = useState('');
    const question = questions[currentQuestion];

    if (!isWaiting) {
      return null;
    }

    const handleSubmit = () => {
      if (input.trim()) {
        handleNextQuestion(input);
        setInput('');
      }
    };

    const handleKeyPress = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    };

    if (question.type === 'select') {
      return (
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <div className="flex flex-wrap gap-2">
            {question.options.map((option) => (
              <button
                key={option}
                onClick={() => handleNextQuestion(option)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-2">
        <input
          type={question.type}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={question.placeholder}
          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          autoFocus
        />
        <button
          onClick={handleSubmit}
          disabled={!input.trim()}
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-auto max-h-screen animate-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className={`text-white p-4 rounded-t-2xl ${isCompleted ? 'bg-gradient-to-r from-emerald-600 to-emerald-700' : 'bg-gradient-to-r from-indigo-600 to-indigo-700'}`}>
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
            {isCompleted ? '✓' : '💬'}
          </span>
          {isCompleted ? 'Profile Complete' : 'Quick Profile Information'}
        </h3>
        <p className="text-sm text-white/80 mt-1">
          {isCompleted ? 'Thank you for your information!' : `Question ${currentQuestion + 1} of ${questions.length}`}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 min-h-64">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs px-4 py-2 rounded-lg text-sm ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Completion Summary */}
      {isCompleted && (
        <div className="bg-emerald-50 border-t border-emerald-200 p-4">
          <h4 className="font-semibold text-emerald-900 mb-3 text-sm">Your Profile Summary</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-3 border border-emerald-200">
              <p className="text-xs text-slate-500 font-medium">Current CTC</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{chatData.ctc}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-emerald-200">
              <p className="text-xs text-slate-500 font-medium">Preferred Location</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{chatData.location}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-emerald-200">
              <p className="text-xs text-slate-500 font-medium">Experience</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{chatData.experience} years</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-emerald-200">
              <p className="text-xs text-slate-500 font-medium">Join Immediately</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{chatData.joinImmediate}</p>
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      {!isCompleted && <InputComponent />}
    </div>
  );
};

export default ChatBot;
