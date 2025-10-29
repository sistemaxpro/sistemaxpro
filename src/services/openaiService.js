import openai from '../lib/openai';

/**
 * OpenAI Service for Sistemax Pro
 * Provides specialized AI capabilities for SaaS operations
 */

/**
 * Generates AI-powered business insights and recommendations
 * @param {string} query - Business question or data to analyze
 * @param {Object} context - Additional context (tenant data, metrics, etc.)
 * @returns {Promise<Object>} Structured AI response with insights
 */
export async function getBusinessInsights(query, context = {}) {
  try {
    const systemPrompt = `Eres un experto consultor de negocios especializado en análisis de datos para plataformas SaaS multi-tenant. 
    Tu expertise incluye:
    - Análisis financiero y KPIs
    - Cumplimiento regulatorio SIFEN (Paraguay)
    - Optimización de operaciones multi-tenant
    - Facturación electrónica y compliance
    
    Proporciona insights accionables, métricas relevantes y recomendaciones estratégicas.`;

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Pregunta: ${query}\n\nContexto: ${JSON.stringify(context, null, 2)}` 
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'business_insights',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string', description: 'Resumen ejecutivo del análisis' },
              key_insights: { 
                type: 'array', 
                items: { type: 'string' },
                description: 'Insights principales identificados'
              },
              recommendations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    action: { type: 'string' },
                    priority: { type: 'string', enum: ['Alta', 'Media', 'Baja'] },
                    impact: { type: 'string' },
                    timeline: { type: 'string' }
                  },
                  required: ['action', 'priority', 'impact']
                }
              },
              metrics_to_monitor: { 
                type: 'array', 
                items: { type: 'string' },
                description: 'Métricas clave a monitorear'
              },
              confidence_level: { 
                type: 'number', 
                minimum: 0, 
                maximum: 1,
                description: 'Nivel de confianza en el análisis (0-1)'
              }
            },
            required: ['summary', 'key_insights', 'recommendations', 'confidence_level'],
            additionalProperties: false,
          },
        },
      },
      max_tokens: 2000
    });

    return JSON.parse(response?.choices?.[0]?.message?.content);
  } catch (error) {
    console.error('Error getting business insights:', error);
    throw new Error(`AI Analysis Error: ${error.message}`);
  }
}

/**
 * Analyzes SIFEN compliance and document processing
 * @param {Object} documentData - SIFEN document or compliance data
 * @returns {Promise<Object>} Compliance analysis and recommendations
 */
export async function analyzeSifenCompliance(documentData) {
  try {
    const systemPrompt = `Eres un experto en normativas SIFEN (Sistema Integrado de Facturación Electrónica) de Paraguay.
    Analiza documentos fiscales, detecta problemas de compliance y proporciona soluciones específicas.
    
    Considera:
    - Estructura XML correcta
    - Campos obligatorios
    - Validaciones SET (Subsecretaría de Estado de Tributación)
    - Certificados digitales y firmas
    - Códigos de error comunes`;

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Analiza este documento/datos SIFEN: ${JSON.stringify(documentData, null, 2)}` 
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'sifen_analysis',
          schema: {
            type: 'object',
            properties: {
              compliance_status: { type: 'string', enum: ['Compliant', 'Warning', 'Error'] },
              issues_found: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    severity: { type: 'string', enum: ['Critical', 'Warning', 'Info'] },
                    field: { type: 'string' },
                    message: { type: 'string' },
                    solution: { type: 'string' }
                  },
                  required: ['severity', 'message']
                }
              },
              validation_score: { type: 'number', minimum: 0, maximum: 100 },
              next_steps: { type: 'array', items: { type: 'string' } },
              estimated_processing_time: { type: 'string' }
            },
            required: ['compliance_status', 'issues_found', 'validation_score'],
            additionalProperties: false,
          },
        },
      },
      max_tokens: 1500
    });

    return JSON.parse(response?.choices?.[0]?.message?.content);
  } catch (error) {
    console.error('Error analyzing SIFEN compliance:', error);
    throw new Error(`SIFEN Analysis Error: ${error.message}`);
  }
}

/**
 * Generates intelligent reports and summaries
 * @param {string} reportType - Type of report (financial, compliance, performance, etc.)
 * @param {Object} data - Raw data to analyze and summarize
 * @returns {Promise<Object>} Generated report with insights
 */
export async function generateIntelligentReport(reportType, data) {
  try {
    const reportPrompts = {
      financial: 'Genera un reporte financiero detallado con análisis de tendencias, proyecciones y recomendaciones de optimización.',
      compliance: 'Crea un reporte de cumplimiento regulatorio con estado actual, riesgos identificados y plan de acción.',
      performance: 'Elabora un reporte de rendimiento del sistema con métricas clave, cuellos de botella y optimizaciones.',
      tenant: 'Produce un reporte de análisis multi-tenant con uso de recursos, satisfacción del cliente y oportunidades de crecimiento.'
    };

    const systemPrompt = `Eres un analista experto en ${reportType} para plataformas SaaS.
    ${reportPrompts?.[reportType] || 'Genera un reporte profesional con insights accionables.'}
    
    Incluye visualizaciones sugeridas, métricas KPI y conclusiones ejecutivas.`;

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Datos para el reporte de ${reportType}: ${JSON.stringify(data, null, 2)}` 
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'intelligent_report',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              executive_summary: { type: 'string' },
              key_metrics: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    metric: { type: 'string' },
                    value: { type: 'string' },
                    trend: { type: 'string', enum: ['up', 'down', 'stable'] },
                    significance: { type: 'string' }
                  },
                  required: ['metric', 'value', 'trend']
                }
              },
              insights: { type: 'array', items: { type: 'string' } },
              recommendations: { type: 'array', items: { type: 'string' } },
              risk_factors: { type: 'array', items: { type: 'string' } },
              suggested_visualizations: { type: 'array', items: { type: 'string' } },
              generated_at: { type: 'string' }
            },
            required: ['title', 'executive_summary', 'key_metrics', 'insights'],
            additionalProperties: false,
          },
        },
      },
      max_tokens: 2500
    });

    const report = JSON.parse(response?.choices?.[0]?.message?.content);
    report.generated_at = new Date()?.toISOString();
    
    return report;
  } catch (error) {
    console.error('Error generating intelligent report:', error);
    throw new Error(`Report Generation Error: ${error.message}`);
  }
}

/**
 * Chat-based AI assistant for Sistemax Pro users
 * @param {string} message - User's message
 * @param {Array} conversationHistory - Previous conversation context
 * @returns {Promise<string>} AI assistant response
 */
export async function chatWithAssistant(message, conversationHistory = []) {
  try {
    const systemPrompt = `Eres el asistente IA de Sistemax Pro, una plataforma SaaS especializada en facturación electrónica SIFEN y análisis empresarial para Paraguay.

    Tu conocimiento incluye:
    - Plataforma Sistemax Pro y sus módulos
    - Normativas SIFEN y SET de Paraguay
    - Facturación electrónica y compliance fiscal
    - Análisis de datos empresariales
    - Gestión multi-tenant y SaaS
    - KPIs y métricas de negocio

    Proporciona respuestas útiles, precisas y orientadas a la acción. Mantén un tono profesional pero amigable.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory?.slice(-10), // Keep last 10 messages for context
      { role: 'user', content: message }
    ];

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 1000,
      temperature: 0.7
    });

    return response?.choices?.[0]?.message?.content;
  } catch (error) {
    console.error('Error in chat assistant:', error);
    throw new Error(`Chat Error: ${error.message}`);
  }
}

/**
 * Streaming chat response for real-time interaction
 * @param {string} message - User's message
 * @param {Array} conversationHistory - Previous conversation context
 * @param {Function} onChunk - Callback for each streamed chunk
 */
export async function streamChatResponse(message, conversationHistory = [], onChunk) {
  try {
    const systemPrompt = `Eres el asistente IA de Sistemax Pro. Responde de manera concisa y útil sobre la plataforma SaaS, SIFEN, facturación electrónica y análisis empresarial de Paraguay.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory?.slice(-10),
      { role: 'user', content: message }
    ];

    const stream = await openai?.chat?.completions?.create({
      model: 'gpt-4o',
      messages,
      stream: true,
      max_tokens: 800,
      temperature: 0.7
    });

    for await (const chunk of stream) {
      const content = chunk?.choices?.[0]?.delta?.content || '';
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error('Error in streaming chat:', error);
    throw new Error(`Streaming Chat Error: ${error.message}`);
  }
}

/**
 * Generate suggestions for improving system performance
 * @param {Object} systemMetrics - Current system performance metrics
 * @returns {Promise<Object>} Performance optimization suggestions
 */
export async function generatePerformanceSuggestions(systemMetrics) {
  try {
    const systemPrompt = `Eres un experto en optimización de rendimiento para plataformas SaaS multi-tenant.
    Analiza métricas del sistema y proporciona recomendaciones específicas y accionables para mejorar el rendimiento.`;

    const response = await openai?.chat?.completions?.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Métricas del sistema: ${JSON.stringify(systemMetrics, null, 2)}` 
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'performance_suggestions',
          schema: {
            type: 'object',
            properties: {
              overall_health: { type: 'string', enum: ['Excellent', 'Good', 'Fair', 'Poor'] },
              critical_issues: { type: 'array', items: { type: 'string' } },
              optimizations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    category: { type: 'string' },
                    suggestion: { type: 'string' },
                    expected_improvement: { type: 'string' },
                    difficulty: { type: 'string', enum: ['Easy', 'Medium', 'Hard'] }
                  },
                  required: ['category', 'suggestion', 'difficulty']
                }
              },
              monitoring_recommendations: { type: 'array', items: { type: 'string' } }
            },
            required: ['overall_health', 'optimizations'],
            additionalProperties: false,
          },
        },
      },
      max_tokens: 1500
    });

    return JSON.parse(response?.choices?.[0]?.message?.content);
  } catch (error) {
    console.error('Error generating performance suggestions:', error);
    throw new Error(`Performance Analysis Error: ${error.message}`);
  }
}
function openaiService(...args) {
  // eslint-disable-next-line no-console
  console.warn('Placeholder: openaiService is not implemented yet.', args);
  return null;
}

export default openaiService;