import { useState, useCallback, useRef } from 'react';
import * as openaiService from '../services/openaiService';

/**
 * Custom hook for managing OpenAI interactions in Sistemax Pro
 * Provides state management and error handling for AI features
 */
export const useOpenAI = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const abortControllerRef = useRef(null);

  // Reset state
  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setResponse(null);
    if (abortControllerRef?.current) {
      abortControllerRef?.current?.abort();
    }
  }, []);

  // Generic AI request handler with error management
  const executeAIRequest = useCallback(async (aiFunction, ...args) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Create abort controller for request cancellation
      abortControllerRef.current = new AbortController();
      
      const result = await aiFunction(...args);
      
      if (!abortControllerRef?.current?.signal?.aborted) {
        setResponse(result);
        return result;
      }
    } catch (err) {
      if (!abortControllerRef?.current?.signal?.aborted) {
        const errorMessage = err?.message || 'Error de IA desconocido';
        setError(errorMessage);
        console.error('AI Request Error:', err);
      }
      throw err;
    } finally {
      if (!abortControllerRef?.current?.signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  // Business insights
  const getBusinessInsights = useCallback(async (query, context) => {
    return executeAIRequest(openaiService?.getBusinessInsights, query, context);
  }, [executeAIRequest]);

  // SIFEN compliance analysis
  const analyzeSifenCompliance = useCallback(async (documentData) => {
    return executeAIRequest(openaiService?.analyzeSifenCompliance, documentData);
  }, [executeAIRequest]);

  // Generate intelligent reports
  const generateReport = useCallback(async (reportType, data) => {
    return executeAIRequest(openaiService?.generateIntelligentReport, reportType, data);
  }, [executeAIRequest]);

  // Chat with assistant
  const chatWithAssistant = useCallback(async (message, history = []) => {
    return executeAIRequest(openaiService?.chatWithAssistant, message, history);
  }, [executeAIRequest]);

  // Performance suggestions
  const getPerformanceSuggestions = useCallback(async (metrics) => {
    return executeAIRequest(openaiService?.generatePerformanceSuggestions, metrics);
  }, [executeAIRequest]);

  // Streaming chat (special handling for streaming)
  const streamChat = useCallback(async (message, history = [], onChunk) => {
    try {
      setIsLoading(true);
      setError(null);
      
      await openaiService?.streamChatResponse(message, history, onChunk);
    } catch (err) {
      const errorMessage = err?.message || 'Error en chat streaming';
      setError(errorMessage);
      console.error('Streaming Chat Error:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cancel current request
  const cancelRequest = useCallback(() => {
    if (abortControllerRef?.current) {
      abortControllerRef?.current?.abort();
    }
    reset();
  }, [reset]);

  return {
    // State
    isLoading,
    error,
    response,
    
    // Actions
    getBusinessInsights,
    analyzeSifenCompliance,
    generateReport,
    chatWithAssistant,
    streamChat,
    getPerformanceSuggestions,
    
    // Utilities
    reset,
    cancelRequest
  };
};

/**
 * Hook for managing conversation history in chat interfaces
 */
export const useConversation = () => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const addMessage = useCallback((message, sender = 'user') => {
    const newMessage = {
      id: Date.now(),
      content: message,
      sender,
      timestamp: new Date()?.toISOString()
    };
    
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  }, []);

  const addStreamingMessage = useCallback((initialContent = '') => {
    const messageId = Date.now();
    const newMessage = {
      id: messageId,
      content: initialContent,
      sender: 'assistant',
      timestamp: new Date()?.toISOString(),
      streaming: true
    };
    
    setMessages(prev => [...prev, newMessage]);
    return messageId;
  }, []);

  const updateStreamingMessage = useCallback((messageId, additionalContent) => {
    setMessages(prev => 
      prev?.map(msg => 
        msg?.id === messageId 
          ? { ...msg, content: msg?.content + additionalContent }
          : msg
      )
    );
  }, []);

  const finalizeStreamingMessage = useCallback((messageId) => {
    setMessages(prev => 
      prev?.map(msg => 
        msg?.id === messageId 
          ? { ...msg, streaming: false }
          : msg
      )
    );
    setIsTyping(false);
  }, []);

  const clearConversation = useCallback(() => {
    setMessages([]);
    setIsTyping(false);
  }, []);

  const getConversationHistory = useCallback(() => {
    return messages?.filter(msg => !msg?.streaming)?.map(msg => ({
        role: msg?.sender === 'user' ? 'user' : 'assistant',
        content: msg?.content
      }));
  }, [messages]);

  return {
    messages,
    isTyping,
    addMessage,
    addStreamingMessage,
    updateStreamingMessage,
    finalizeStreamingMessage,
    clearConversation,
    getConversationHistory,
    setIsTyping
  };
};

export default useOpenAI;