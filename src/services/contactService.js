import { supabase } from '../lib/supabase';

class ContactService {
  // Contact CRUD Operations
  async createContact(contactData) {
    try {
      const { data, error } = await supabase?.from('contacts')?.insert([contactData])?.select(`
          *,
          assigned_user:assigned_to(id, full_name, email)
        `)?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getContacts(filters = {}) {
    try {
      let query = supabase?.from('contacts')?.select(`
          *,
          assigned_user:assigned_to(id, full_name, email),
          interactions_count:contact_interactions(count)
        `);

      // Apply filters
      if (filters?.contact_type) {
        query = query?.eq('contact_type', filters?.contact_type);
      }
      if (filters?.status) {
        query = query?.eq('status', filters?.status);
      }
      if (filters?.search) {
        query = query?.or(`full_name.ilike.%${filters?.search}%,email.ilike.%${filters?.search}%,company_name.ilike.%${filters?.search}%`);
      }
      if (filters?.assigned_to) {
        query = query?.eq('assigned_to', filters?.assigned_to);
      }

      // Sorting
      const sortField = filters?.sort_field || 'created_at';
      const sortOrder = filters?.sort_order || 'desc';
      query = query?.order(sortField, { ascending: sortOrder === 'asc' });

      // Pagination
      if (filters?.limit) {
        query = query?.limit(filters?.limit);
      }
      if (filters?.offset) {
        query = query?.range(filters?.offset, filters?.offset + (filters?.limit || 10) - 1);
      }

      const { data, error } = await query;
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getContactById(contactId) {
    try {
      const { data, error } = await supabase?.from('contacts')?.select(`
          *,
          assigned_user:assigned_to(id, full_name, email),
          interactions:contact_interactions(*),
          relationships:contact_relationships(
            *,
            related_contact:related_contact_id(id, full_name, company_name)
          )
        `)?.eq('id', contactId)?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async updateContact(contactId, updates) {
    try {
      const { data, error } = await supabase?.from('contacts')?.update({ ...updates, updated_at: new Date()?.toISOString() })?.eq('id', contactId)?.select(`
          *,
          assigned_user:assigned_to(id, full_name, email)
        `)?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async deleteContact(contactId) {
    try {
      const { error } = await supabase?.from('contacts')?.delete()?.eq('id', contactId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  }

  // Contact Interactions (Kardex) Operations
  async createInteraction(interactionData) {
    try {
      const { data, error } = await supabase?.from('contact_interactions')?.insert([interactionData])?.select(`
          *,
          contact:contact_id(id, full_name, company_name),
          user:user_id(id, full_name)
        `)?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getContactInteractions(contactId, limit = 20) {
    try {
      const { data, error } = await supabase?.from('contact_interactions')?.select(`
          *,
          user:user_id(id, full_name)
        `)?.eq('contact_id', contactId)?.order('created_at', { ascending: false })?.limit(limit);

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async updateInteraction(interactionId, updates) {
    try {
      const { data, error } = await supabase?.from('contact_interactions')?.update({ ...updates, updated_at: new Date()?.toISOString() })?.eq('id', interactionId)?.select()?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async deleteInteraction(interactionId) {
    try {
      const { error } = await supabase?.from('contact_interactions')?.delete()?.eq('id', interactionId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  }

  // Contact Statistics
  async getContactStats(contactId) {
    try {
      const { data, error } = await supabase?.rpc('get_contact_stats', { contact_uuid: contactId });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getDashboardStats() {
    try {
      const { data: totalContacts, error: totalError } = await supabase?.from('contacts')?.select('id', { count: 'exact' });

      const { data: activeContacts, error: activeError } = await supabase?.from('contacts')?.select('id', { count: 'exact' })?.eq('status', 'active');

      const { data: recentInteractions, error: recentError } = await supabase?.from('contact_interactions')?.select('id', { count: 'exact' })?.gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)?.toISOString());

      const { data: pendingFollowups, error: followupError } = await supabase?.from('contact_interactions')?.select('id', { count: 'exact' })?.eq('follow_up_required', true)?.lte('follow_up_date', new Date()?.toISOString());

      if (totalError || activeError || recentError || followupError) {
        throw totalError || activeError || recentError || followupError;
      }

      return {
        data: {
          totalContacts: totalContacts?.length || 0,
          activeContacts: activeContacts?.length || 0,
          recentInteractions: recentInteractions?.length || 0,
          pendingFollowups: pendingFollowups?.length || 0
        },
        error: null
      };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Contact Tags Operations
  async createTag(tagData) {
    try {
      const { data, error } = await supabase?.from('contact_tags')?.insert([tagData])?.select()?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getTags() {
    try {
      const { data, error } = await supabase?.from('contact_tags')?.select('*')?.order('name');

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Contact Relationships
  async createRelationship(relationshipData) {
    try {
      const { data, error } = await supabase?.from('contact_relationships')?.insert([relationshipData])?.select(`
          *,
          primary_contact:primary_contact_id(id, full_name),
          related_contact:related_contact_id(id, full_name)
        `)?.single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Bulk Operations
  async bulkUpdateContacts(contactIds, updates) {
    try {
      const { data, error } = await supabase?.from('contacts')?.update({ ...updates, updated_at: new Date()?.toISOString() })?.in('id', contactIds)?.select();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async bulkDeleteContacts(contactIds) {
    try {
      const { error } = await supabase?.from('contacts')?.delete()?.in('id', contactIds);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  }

  // Search and Filter Operations
  async searchContacts(searchTerm, filters = {}) {
    try {
      let query = supabase?.from('contacts')?.select(`
          *,
          assigned_user:assigned_to(id, full_name, email)
        `);

      // Full-text search
      if (searchTerm?.trim()) {
        query = query?.or(
          `full_name.ilike.%${searchTerm}%,` +
          `email.ilike.%${searchTerm}%,` +
          `company_name.ilike.%${searchTerm}%,` +
          `phone.ilike.%${searchTerm}%,` +
          `mobile.ilike.%${searchTerm}%`
        );
      }

      // Apply additional filters
      if (filters?.contact_type) {
        query = query?.eq('contact_type', filters?.contact_type);
      }
      if (filters?.status) {
        query = query?.eq('status', filters?.status);
      }
      if (filters?.city) {
        query = query?.eq('city', filters?.city);
      }

      const { data, error } = await query?.order('full_name')?.limit(filters?.limit || 50);

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Export Operations
  async exportContacts(filters = {}) {
    try {
      const { data, error } = await this.getContacts({
        ...filters,
        limit: 1000 // Large limit for export
      });

      if (error) throw error;

      // Transform data for export
      const exportData = data?.map(contact => ({
        'Nombre Completo': contact?.full_name || '',
        'Email': contact?.email || '',
        'Teléfono': contact?.phone || '',
        'Móvil': contact?.mobile || '',
        'Empresa': contact?.company_name || '',
        'Cargo': contact?.job_title || '',
        'Tipo': contact?.contact_type || '',
        'Estado': contact?.status || '',
        'Ciudad': contact?.city || '',
        'País': contact?.country || '',
        'Asignado a': contact?.assigned_user?.full_name || '',
        'Última Interacción': contact?.last_interaction_date || '',
        'Próximo Seguimiento': contact?.next_followup_date || '',
        'Creado': contact?.created_at || ''
      }));

      return { data: exportData, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
}

export const contactService = new ContactService();
export default contactService;