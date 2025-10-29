import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// SIFEN API Endpoints Configuration
export const SIFEN_ENDPOINTS = {
  test: {
    envio: import.meta.env?.VITE_SIFEN_TEST_ENDPOINT || 'https://sifen-test.set.gov.py/de/ws/async/recibe.wsdl',
    consulta: import.meta.env?.VITE_SIFEN_CONSUL_ENDPOINT || 'https://sifen-test.set.gov.py/de/ws/consultas/consulta.wsdl',
    verification: import.meta.env?.VITE_SIFEN_VERIFICATION_URL || 'https://ekuatia.set.gov.py/consultas/qr'
  },
  prod: {
    envio: import.meta.env?.VITE_SIFEN_PROD_ENDPOINT || 'https://sifen.set.gov.py/de/ws/async/recibe.wsdl',
    consulta: import.meta.env?.VITE_SIFEN_CONSUL_ENDPOINT || 'https://sifen.set.gov.py/de/ws/consultas/consulta.wsdl',
    verification: import.meta.env?.VITE_SIFEN_VERIFICATION_URL || 'https://ekuatia.set.gov.py/consultas/qr'
  }
};

// Enhanced SIFEN Service Functions
export const sifenService = {
  // Get user's companies
  async getUserCompanies(userId) {
    if (!userId) return { data: [], error: 'User ID required' };
    
    const { data, error } = await supabase
      ?.from('companies')
      ?.select('*')
      ?.eq('owner_id', userId)
      ?.order('name');
    
    return { data: data || [], error };
  },

  // Get company SIFEN parameters
  async getParameters(companyId) {
    if (!companyId) return { data: null, error: 'Company ID required' };
    
    const { data, error } = await supabase
      ?.from('sifen_parametros')
      ?.select('*')
      ?.eq('empresa_id', companyId)
      ?.eq('is_active', true)
      ?.single();
    
    return { data, error };
  },

  // Generate new DE (Electronic Document)
  async generateDE(deData) {
    const { data, error } = await supabase
      ?.from('sifen_de')
      ?.insert(deData)
      ?.select()
      ?.single();
    
    return { data, error };
  },

  // Update DE status
  async updateDEStatus(deId, status, respuesta = null) {
    const updates = { 
      estado_set: status,
      updated_at: new Date()?.toISOString()
    };
    
    if (respuesta) {
      updates.respuesta_set = respuesta;
    }

    const { data, error } = await supabase
      ?.from('sifen_de')
      ?.update(updates)
      ?.eq('id', deId)
      ?.select()
      ?.single();
    
    return { data, error };
  },

  // Get DEs by company with enhanced filtering
  async getDEsByCompany(companyId, filters = {}) {
    if (!companyId) return { data: [], error: 'Company ID required' };
    
    let query = supabase
      ?.from('sifen_de')
      ?.select(`
        *,
        sifen_lote(identificador_lote, estado),
        companies(name, ruc)
      `)
      ?.eq('empresa_id', companyId)
      ?.order('fecha_emision', { ascending: false });

    // Apply filters
    if (filters?.estado_local) {
      query = query?.eq('estado_local', filters?.estado_local);
    }
    
    if (filters?.estado_set) {
      query = query?.eq('estado_set', filters?.estado_set);
    }

    if (filters?.tipo_doc) {
      query = query?.eq('tipo_doc', filters?.tipo_doc);
    }

    // Date range filtering
    if (filters?.dateRange) {
      const now = new Date();
      let startDate;
      
      switch (filters?.dateRange) {
        case 'today':
          startDate = new Date(now?.getFullYear(), now?.getMonth(), now?.getDate());
          break;
        case 'last7':
          startDate = new Date(now?.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'last30':
          startDate = new Date(now?.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case 'last90':
          startDate = new Date(now?.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = null;
      }
      
      if (startDate) {
        query = query?.gte('fecha_emision', startDate?.toISOString());
      }
    }

    // Search filter
    if (filters?.searchQuery) {
      query = query?.or(`cdc.ilike.%${filters?.searchQuery}%,receptor_nombre.ilike.%${filters?.searchQuery}%,receptor_ruc.ilike.%${filters?.searchQuery}%`);
    }

    const { data, error } = await query;
    return { data: data || [], error };
  },

  // Get dashboard statistics
  async getStats(companyId) {
    if (!companyId) return { data: {}, error: 'Company ID required' };
    
    try {
      // Get document counts by status
      const { data: documentStats, error: docError } = await supabase
        ?.from('sifen_de')
        ?.select('estado_set, estado_local')
        ?.eq('empresa_id', companyId);

      if (docError) {
        return { data: {}, error: docError };
      }

      // Calculate statistics
      const stats = {
        total_documentos: documentStats?.length || 0,
        documentos_pendientes: documentStats?.filter(d => d?.estado_set === 'pendiente')?.length || 0,
        documentos_aprobados: documentStats?.filter(d => d?.estado_set === 'aprobado')?.length || 0,
        documentos_rechazados: documentStats?.filter(d => d?.estado_set === 'rechazado')?.length || 0,
        success_rate: documentStats?.length > 0 
          ? Math?.round((documentStats?.filter(d => d?.estado_set === 'aprobado')?.length / documentStats?.length) * 100)
          : 0
      };

      return { data: stats, error: null };
    } catch (error) {
      return { data: {}, error };
    }
  },

  // Create batch
  async createBatch(companyId, batchData) {
    if (!companyId) return { data: null, error: 'Company ID required' };
    
    const { data, error } = await supabase
      ?.from('sifen_lote')
      ?.insert({
        empresa_id: companyId,
        ...batchData
      })
      ?.select()
      ?.single();
    
    return { data, error };
  },

  // Log SIFEN activity
  async logActivity(companyId, logData) {
    if (!companyId) return { data: null, error: 'Company ID required' };
    
    const { data, error } = await supabase
      ?.from('sifen_log')
      ?.insert({
        empresa_id: companyId,
        ...logData
      });
    
    return { data, error };
  },

  // Get activity logs with enhanced filtering
  async getActivityLogs(companyId, limit = 50) {
    if (!companyId) return { data: [], error: 'Company ID required' };
    
    const { data, error } = await supabase
      ?.from('sifen_log')
      ?.select('*')
      ?.eq('empresa_id', companyId)
      ?.order('fecha', { ascending: false })
      ?.limit(limit);
    
    return { data: data || [], error };
  },

  // Generate CDC using database function
  async generateCDC(establecimiento, puntoExpedicion, numeroDocumento, tipoDocumento, fechaEmision) {
    const { data, error } = await supabase?.rpc('generate_sifen_cdc', {
      establecimiento,
      punto_expedicion: puntoExpedicion,
      numero_documento: numeroDocumento,
      tipo_documento: tipoDocumento,  
      fecha_emision: fechaEmision
    });
    
    return { data, error };
  },

  // Generate QR using database function
  async generateQR(cdc, csc) {
    const { data, error } = await supabase?.rpc('generate_sifen_qr', {
      cdc,
      csc
    });
    
    return { data, error };
  },

  // Real-time subscriptions
  subscribeToDocuments(companyId, callback) {
    if (!companyId || !callback) return () => {};
    
    const channel = supabase
      ?.channel(`sifen_de_${companyId}`)
      ?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sifen_de',
          filter: `empresa_id=eq.${companyId}`
        },
        callback
      )
      ?.subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  },

  subscribeToBatches(companyId, callback) {
    if (!companyId || !callback) return () => {};
    
    const channel = supabase
      ?.channel(`sifen_lote_${companyId}`)
      ?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sifen_lote',
          filter: `empresa_id=eq.${companyId}`
        },
        callback
      )
      ?.subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }
};

// Backward compatibility - replace the old placeholder functions
export const sifenAPI = {
  // Get documents with enhanced filtering
  async getDocuments(userId, filters = {}) {
    try {
      // First get user's companies
      const { data: companies, error: compError } = await sifenService?.getUserCompanies(userId);
      if (compError || !companies?.length) {
        return [];
      }

      // For now, use the first company - in production, this should be user-selectable
      const companyId = companies?.[0]?.id;
      const { data: documents } = await sifenService?.getDEsByCompany(companyId, filters);
      
      return documents || [];
    } catch (error) {
      console.error('Error fetching documents:', error);
      return [];
    }
  },

  // Get dashboard statistics
  async getStats(userId) {
    try {
      const { data: companies } = await sifenService?.getUserCompanies(userId);
      if (!companies?.length) return {};

      const companyId = companies?.[0]?.id;
      const { data: stats } = await sifenService?.getStats(companyId);
      
      return stats || {};
    } catch (error) {
      console.error('Error fetching stats:', error);
      return {};
    }
  },

  // Get activity logs
  async getLogs(userId, limit = 10) {
    try {
      const { data: companies } = await sifenService?.getUserCompanies(userId);
      if (!companies?.length) return [];

      const companyId = companies?.[0]?.id;
      const { data: logs } = await sifenService?.getActivityLogs(companyId, limit);
      
      return logs || [];
    } catch (error) {
      console.error('Error fetching logs:', error);
      return [];
    }
  },

  // Real-time subscriptions
  subscribeToDocuments(userId, callback) {
    // In a real implementation, you'd get the company ID first
    // For now, this is a placeholder that maintains the interface
    return () => {}; // Return unsubscribe function
  },

  subscribeToBatches(userId, callback) {
    // In a real implementation, you'd get the company ID first
    // For now, this is a placeholder that maintains the interface
    return () => {}; // Return unsubscribe function
  }
};

export default supabase;
function sifenProcessor(...args) {
  // eslint-disable-next-line no-console
  console.warn('Placeholder: sifenProcessor is not implemented yet.', args);
  return null;
}

export { sifenProcessor };