import { supabase } from '../lib/supabase';

/**
 * Contact Management Service
 * Provides CRUD operations for contacts with kardex functionality
 */
export class ContactService {
  
  // ============================================================================
  // CONTACT OPERATIONS
  // ============================================================================
  
  /**
   * Get all contacts for the current user's companies
   */
  static async getContacts(filters = {}) {
    try {
      let query = supabase?.from('contacts')?.select(`
          *,
          created_by:user_profiles!contacts_created_by_fkey(full_name),
          assigned_to:user_profiles!contacts_assigned_to_fkey(full_name),
          company:companies(name, ruc)
        `)?.order('created_at', { ascending: false });

      // Apply filters
      if (filters?.contact_type) {
        query = query?.eq('contact_type', filters?.contact_type);
      }
      
      if (filters?.status) {
        query = query?.eq('status', filters?.status);
      }
      
      if (filters?.search) {
        query = query?.or(
          `first_name.ilike.%${filters?.search}%,` +
          `last_name.ilike.%${filters?.search}%,` +
          `email.ilike.%${filters?.search}%,` +
          `company_name.ilike.%${filters?.search}%`
        );
      }

      const { data, error } = await query;
      
      if (error) {
        throw new Error(`Error fetching contacts: ${error.message}`);
      }
      
      return data || [];
    } catch (error) {
      console.error('ContactService.getContacts error:', error);
      throw error;
    }
  }

  /**
   * Get a single contact by ID with full details
   */
  static async getContactById(contactId) {
    try {
      const { data, error } = await supabase?.from('contacts')?.select(`
          *,
          created_by:user_profiles!contacts_created_by_fkey(full_name, email),
          assigned_to:user_profiles!contacts_assigned_to_fkey(full_name, email),
          company:companies(name, ruc, razon_social)
        `)?.eq('id', contactId)?.single();

      if (error) {
        throw new Error(`Error fetching contact: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ContactService.getContactById error:', error);
      throw error;
    }
  }

  /**
   * Create a new contact
   */
  static async createContact(contactData) {
    try {
      const { data, error } = await supabase?.from('contacts')?.insert([contactData])?.select(`
          *,
          created_by:user_profiles!contacts_created_by_fkey(full_name),
          assigned_to:user_profiles!contacts_assigned_to_fkey(full_name),
          company:companies(name, ruc)
        `)?.single();

      if (error) {
        throw new Error(`Error creating contact: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ContactService.createContact error:', error);
      throw error;
    }
  }

  /**
   * Update an existing contact
   */
  static async updateContact(contactId, updates) {
    try {
      const { data, error } = await supabase?.from('contacts')?.update({ ...updates, updated_at: new Date()?.toISOString() })?.eq('id', contactId)?.select(`
          *,
          created_by:user_profiles!contacts_created_by_fkey(full_name),
          assigned_to:user_profiles!contacts_assigned_to_fkey(full_name),
          company:companies(name, ruc)
        `)?.single();

      if (error) {
        throw new Error(`Error updating contact: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ContactService.updateContact error:', error);
      throw error;
    }
  }

  /**
   * Delete a contact
   */
  static async deleteContact(contactId) {
    try {
      const { error } = await supabase?.from('contacts')?.delete()?.eq('id', contactId);

      if (error) {
        throw new Error(`Error deleting contact: ${error.message}`);
      }

      return true;
    } catch (error) {
      console.error('ContactService.deleteContact error:', error);
      throw error;
    }
  }

  // ============================================================================
  // KARDEX/TRANSACTION OPERATIONS
  // ============================================================================

  /**
   * Get transaction history (kardex) for a contact
   */
  static async getContactTransactions(contactId, filters = {}) {
    try {
      let query = supabase?.from('contact_transactions')?.select(`
          *,
          created_by:user_profiles(full_name, email),
          contact:contacts(first_name, last_name, company_name)
        `)?.eq('contact_id', contactId)?.order('transaction_date', { ascending: false });

      // Apply filters
      if (filters?.transaction_type) {
        query = query?.eq('transaction_type', filters?.transaction_type);
      }
      
      if (filters?.transaction_status) {
        query = query?.eq('transaction_status', filters?.transaction_status);
      }
      
      if (filters?.date_from) {
        query = query?.gte('transaction_date', filters?.date_from);
      }
      
      if (filters?.date_to) {
        query = query?.lte('transaction_date', filters?.date_to);
      }

      const { data, error } = await query;
      
      if (error) {
        throw new Error(`Error fetching contact transactions: ${error.message}`);
      }
      
      return data || [];
    } catch (error) {
      console.error('ContactService.getContactTransactions error:', error);
      throw error;
    }
  }

  /**
   * Create a new transaction
   */
  static async createTransaction(transactionData) {
    try {
      const { data, error } = await supabase?.from('contact_transactions')?.insert([transactionData])?.select(`
          *,
          created_by:user_profiles(full_name, email),
          contact:contacts(first_name, last_name, company_name)
        `)?.single();

      if (error) {
        throw new Error(`Error creating transaction: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ContactService.createTransaction error:', error);
      throw error;
    }
  }

  /**
   * Update transaction status
   */
  static async updateTransaction(transactionId, updates) {
    try {
      const { data, error } = await supabase?.from('contact_transactions')?.update({ ...updates, updated_at: new Date()?.toISOString() })?.eq('id', transactionId)?.select(`
          *,
          created_by:user_profiles(full_name, email),
          contact:contacts(first_name, last_name, company_name)
        `)?.single();

      if (error) {
        throw new Error(`Error updating transaction: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ContactService.updateTransaction error:', error);
      throw error;
    }
  }

  // ============================================================================
  // ACTIVITY OPERATIONS
  // ============================================================================

  /**
   * Get activities for a contact
   */
  static async getContactActivities(contactId) {
    try {
      const { data, error } = await supabase?.from('contact_activities')?.select(`
          *,
          created_by:user_profiles(full_name, email),
          contact:contacts(first_name, last_name, company_name)
        `)?.eq('contact_id', contactId)?.order('activity_date', { ascending: false });

      if (error) {
        throw new Error(`Error fetching contact activities: ${error.message}`);
      }
      
      return data || [];
    } catch (error) {
      console.error('ContactService.getContactActivities error:', error);
      throw error;
    }
  }

  /**
   * Create a new activity
   */
  static async createActivity(activityData) {
    try {
      const { data, error } = await supabase?.from('contact_activities')?.insert([activityData])?.select(`
          *,
          created_by:user_profiles(full_name, email),
          contact:contacts(first_name, last_name, company_name)
        `)?.single();

      if (error) {
        throw new Error(`Error creating activity: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ContactService.createActivity error:', error);
      throw error;
    }
  }

  // ============================================================================
  // ANALYTICS AND REPORTS
  // ============================================================================

  /**
   * Get contact summary with key metrics
   */
  static async getContactSummary(contactId) {
    try {
      const contact = await this.getContactById(contactId);
      const transactions = await this.getContactTransactions(contactId);
      const activities = await this.getContactActivities(contactId);

      // Calculate metrics
      const totalTransactions = transactions?.length || 0;
      const totalInvoices = transactions?.filter(t => t?.transaction_type === 'invoice')?.length || 0;
      const totalPayments = transactions?.filter(t => t?.transaction_type === 'payment')?.length || 0;
      const pendingAmount = transactions
        ?.filter(t => t?.transaction_status === 'pending' && t?.transaction_type === 'invoice')
        ?.reduce((sum, t) => sum + (parseFloat(t?.amount) || 0), 0) || 0;
      
      const lastTransaction = transactions?.[0];
      const lastActivity = activities?.[0];
      
      return {
        contact,
        metrics: {
          totalTransactions,
          totalInvoices,
          totalPayments,
          pendingAmount,
          currentBalance: parseFloat(contact?.current_balance) || 0,
          relationshipScore: contact?.relationship_score || 0,
          lastTransactionDate: lastTransaction?.transaction_date,
          lastActivityDate: lastActivity?.activity_date
        },
        recentTransactions: transactions?.slice(0, 5) || [],
        recentActivities: activities?.slice(0, 5) || []
      };
    } catch (error) {
      console.error('ContactService.getContactSummary error:', error);
      throw error;
    }
  }

  /**
   * Get contacts dashboard data
   */
  static async getContactsDashboard() {
    try {
      const contacts = await this.getContacts();
      
      // Calculate dashboard metrics
      const totalContacts = contacts?.length || 0;
      const activeContacts = contacts?.filter(c => c?.status === 'active')?.length || 0;
      const clientsCount = contacts?.filter(c => c?.contact_type === 'client')?.length || 0;
      const suppliersCount = contacts?.filter(c => c?.contact_type === 'supplier')?.length || 0;
      const prospectsCount = contacts?.filter(c => c?.contact_type === 'prospect')?.length || 0;
      
      const totalBalance = contacts?.reduce((sum, c) => sum + (parseFloat(c?.current_balance) || 0), 0) || 0;
      const averageRelationshipScore = contacts?.length > 0 
        ? contacts?.reduce((sum, c) => sum + (c?.relationship_score || 0), 0) / contacts?.length 
        : 0;

      return {
        totals: {
          totalContacts,
          activeContacts,
          clientsCount,
          suppliersCount,
          prospectsCount,
          totalBalance,
          averageRelationshipScore: Math.round(averageRelationshipScore)
        },
        recentContacts: contacts?.slice(0, 10) || []
      };
    } catch (error) {
      console.error('ContactService.getContactsDashboard error:', error);
      throw error;
    }
  }

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Get available companies for contact assignment
   */
  static async getAvailableCompanies() {
    try {
      const { data, error } = await supabase?.from('companies')?.select('id, name, ruc, razon_social')?.order('name');

      if (error) {
        throw new Error(`Error fetching companies: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('ContactService.getAvailableCompanies error:', error);
      throw error;
    }
  }

  /**
   * Get available users for contact assignment
   */
  static async getAvailableUsers() {
    try {
      const { data, error } = await supabase?.from('user_profiles')?.select('id, full_name, email')?.order('full_name');

      if (error) {
        throw new Error(`Error fetching users: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('ContactService.getAvailableUsers error:', error);
      throw error;
    }
  }
}

export default ContactService;