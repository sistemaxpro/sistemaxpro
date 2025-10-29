import React, { useState, useRef, useEffect } from 'react';
import { useOpenAI, useConversation } from '../hooks/useOpenAI';
import { PaperAirplaneIcon, XMarkIcon, SparklesIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * AI Chat Component for Sistemax Pro
 * Provides intelligent assistance for business operations, SIFEN compliance, and platform guidance
 */
const AIChat = ({ isOpen, onClose, initialTopic = null }) => {
  const [inputMessage, setInputMessage] = useState('');
  const [chatMode, setChatMode] = useState('general'); // general, sifen, business, performance
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  const { streamChat, isLoading, error, reset } = useOpenAI();
  const {
    messages,
    isTyping,
    addMessage,
    addStreamingMessage,
    updateStreamingMessage,
    finalizeStreamingMessage,
    clearConversation,
    getConversationHistory,
    setIsTyping
  } = useConversation();

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef?.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef?.current) {
      inputRef?.current?.focus();
    }
  }, [isOpen]);

  // Initialize with topic-specific greeting
  useEffect(() => {
    if (initialTopic && messages?.length === 0) {
      const greetings = {
        sifen: '¡Hola! Soy tu asistente especializado en SIFEN. ¿En qué puedo ayudarte con la facturación electrónica o cumplimiento fiscal?',
        business: '¡Hola! Estoy aquí para ayudarte con análisis empresariales y KPIs. ¿Qué datos te gustaría analizar?',
        performance: '¡Hola! Puedo ayudarte a optimizar el rendimiento del sistema. ¿Qué métricas te preocupan?'
      };
      
      if (greetings?.[initialTopic]) {
        addMessage(greetings?.[initialTopic], 'assistant');
        setChatMode(initialTopic);
      }
    }
  }, [initialTopic, messages?.length, addMessage]);

  const handleSendMessage = async () => {
    if (!inputMessage?.trim() || isLoading) return;

    const userMessage = inputMessage?.trim();
    setInputMessage('');
    
    // Add user message to conversation
    addMessage(userMessage, 'user');
    setIsTyping(true);

    let streamingMessageId;

    try {
      // Start streaming response
      streamingMessageId = addStreamingMessage('');
      
      await streamChat(
        userMessage,
        getConversationHistory(),
        (chunk) => {
          updateStreamingMessage(streamingMessageId, chunk);
        }
      );
      
      finalizeStreamingMessage(streamingMessageId);
    } catch (error) {
      if (streamingMessageId) {
        finalizeStreamingMessage(streamingMessageId);
      }
      addMessage(`Error: ${error?.message}`, 'assistant');
    }
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter' && !e?.shiftKey) {
      e?.preventDefault();
      handleSendMessage();
    }
  };

  const handleModeChange = (newMode) => {
    setChatMode(newMode);
    const modeMessages = {
      sifen: 'Cambiado a modo SIFEN. Ahora puedo ayudarte específicamente con facturación electrónica y cumplimiento fiscal.',
      business: 'Cambiado a modo análisis empresarial. Puedo ayudarte con KPIs, métricas y insights de negocio.',
      performance: 'Cambiado a modo rendimiento. Puedo analizar métricas del sistema y sugerir optimizaciones.',
      general: 'Cambiado a modo general. Puedo ayudarte con cualquier aspecto de Sistemax Pro.'
    };
    
    addMessage(modeMessages?.[newMode], 'assistant');
  };

  const quickActions = [
    {
      id: 'sifen-status',
      label: 'Estado SIFEN',
      message: 'Muéstrame el estado actual del cumplimiento SIFEN y cualquier problema que necesite atención.',
      mode: 'sifen'
    },
    {
      id: 'kpi-summary',
      label: 'Resumen KPIs',
      message: 'Proporciona un resumen de los KPIs principales del sistema y tendencias recientes.',
      mode: 'business'
    },
    {
      id: 'performance-check',
      label: 'Revisar Rendimiento',
      message: 'Analiza el rendimiento actual del sistema y sugiere optimizaciones.',
      mode: 'performance'
    },
    {
      id: 'help-guide',
      label: 'Guía de Ayuda',
      message: '¿Puedes explicarme las principales funcionalidades de Sistemax Pro?',
      mode: 'general'
    }
  ];

  const handleQuickAction = (action) => {
    setChatMode(action?.mode);
    setInputMessage(action?.message);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-4xl h-[80vh] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden"
          onClick={(e) => e?.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <SparklesIcon className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">Asistente IA - Sistemax Pro</h3>
                <p className="text-sm text-blue-100">
                  Modo: {chatMode === 'general' ? 'General' : 
                         chatMode === 'sifen' ? 'SIFEN' : 
                         chatMode === 'business' ? 'Análisis Empresarial' : 'Rendimiento'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  clearConversation();
                  reset();
                }}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                title="Nueva conversación"
              >
                <ArrowPathIcon className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mode Selector */}
          <div className="border-b bg-gray-50 p-3">
            <div className="flex space-x-2 overflow-x-auto">
              {[
                { id: 'general', label: 'General', color: 'blue' },
                { id: 'sifen', label: 'SIFEN', color: 'green' },
                { id: 'business', label: 'Análisis', color: 'purple' },
                { id: 'performance', label: 'Rendimiento', color: 'orange' }
              ]?.map((mode) => (
                <button
                  key={mode?.id}
                  onClick={() => handleModeChange(mode?.id)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    chatMode === mode?.id
                      ? `bg-${mode?.color}-500 text-white`
                      : `bg-${mode?.color}-100 text-${mode?.color}-700 hover:bg-${mode?.color}-200`
                  }`}
                >
                  {mode?.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages?.length === 0 && (
              <div className="text-center py-8">
                <SparklesIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-700 mb-2">
                  ¡Hola! Soy tu asistente IA de Sistemax Pro
                </h4>
                <p className="text-gray-500 mb-6">
                  Puedo ayudarte con análisis de datos, cumplimiento SIFEN, optimización del sistema y mucho más.
                </p>
                
                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                  {quickActions?.map((action) => (
                    <button
                      key={action?.id}
                      onClick={() => handleQuickAction(action)}
                      className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                    >
                      <div className="font-medium text-sm text-gray-700">{action?.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages?.map((message) => (
              <div
                key={message?.id}
                className={`flex ${message?.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message?.sender === 'user' ?'bg-blue-500 text-white ml-4' :'bg-gray-100 text-gray-800 mr-4'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{message?.content}</div>
                  {message?.streaming && (
                    <div className="flex items-center space-x-1 mt-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  )}
                  <div className="text-xs mt-1 opacity-70">
                    {new Date(message.timestamp)?.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && messages?.[messages?.length - 1]?.sender !== 'assistant' && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-800 p-3 rounded-lg mr-4">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    <span className="text-sm text-gray-500 ml-2">Escribiendo...</span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
                <strong>Error:</strong> {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t bg-white p-4">
            <div className="flex space-x-3">
              <div className="flex-1">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e?.target?.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Escribe tu pregunta sobre Sistemax Pro, SIFEN, análisis de datos..."
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="2"
                  disabled={isLoading}
                />
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage?.trim() || isLoading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                <PaperAirplaneIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AIChat;
