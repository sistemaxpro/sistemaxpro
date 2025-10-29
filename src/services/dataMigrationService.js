import { supabase } from '../lib/supabase';

/**
 * Data Migration Service
 * Handles all database operations for migration projects, field mappings, and templates
 */
class DataMigrationService {
  // Migration Projects CRUD Operations
  async getAllMigrationProjects(userId) {
    try {
      const { data, error } = await supabase?.from('migration_projects')?.select(`
          *,
          field_mappings:field_mappings(count),
          batches:migration_batches(count)
        `)?.eq('created_by', userId)?.order('created_at', { ascending: false });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getMigrationProject(projectId, userId) {
    try {
      const { data, error } = await supabase?.from('migration_projects')?.select(`
          *,
          field_mappings:field_mappings(*),
          batches:migration_batches(*)
        `)?.eq('id', projectId)?.eq('created_by', userId)?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async createMigrationProject(projectData, userId) {
    try {
      const { data, error } = await supabase?.from('migration_projects')?.insert({
          ...projectData,
          created_by: userId,
          status: 'pending'
        })?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async updateMigrationProject(projectId, updates, userId) {
    try {
      const { data, error } = await supabase?.from('migration_projects')?.update(updates)?.eq('id', projectId)?.eq('created_by', userId)?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async deleteMigrationProject(projectId, userId) {
    try {
      const { error } = await supabase?.from('migration_projects')?.delete()?.eq('id', projectId)?.eq('created_by', userId);
      
      return { error };
    } catch (error) {
      return { error };
    }
  }

  // Field Mappings CRUD Operations
  async getFieldMappings(projectId) {
    try {
      const { data, error } = await supabase?.from('field_mappings')?.select('*')?.eq('migration_project_id', projectId)?.order('created_at', { ascending: true });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async createFieldMapping(mappingData) {
    try {
      const { data, error } = await supabase?.from('field_mappings')?.insert(mappingData)?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async updateFieldMapping(mappingId, updates) {
    try {
      const { data, error } = await supabase?.from('field_mappings')?.update(updates)?.eq('id', mappingId)?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async deleteFieldMapping(mappingId) {
    try {
      const { error } = await supabase?.from('field_mappings')?.delete()?.eq('id', mappingId);
      
      return { error };
    } catch (error) {
      return { error };
    }
  }

  async bulkCreateFieldMappings(mappingsData) {
    try {
      const { data, error } = await supabase?.from('field_mappings')?.insert(mappingsData)?.select();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Migration Batches Operations
  async getMigrationBatches(projectId) {
    try {
      const { data, error } = await supabase?.from('migration_batches')?.select('*')?.eq('migration_project_id', projectId)?.order('batch_number', { ascending: true });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async createMigrationBatch(batchData) {
    try {
      const { data, error } = await supabase?.from('migration_batches')?.insert(batchData)?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async updateMigrationBatch(batchId, updates) {
    try {
      const { data, error } = await supabase?.from('migration_batches')?.update(updates)?.eq('id', batchId)?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Migration Templates Operations
  async getMigrationTemplates(sourceSystem = null) {
    try {
      let query = supabase?.from('migration_templates')?.select('*')?.eq('is_public', true);
      
      if (sourceSystem) {
        query = query?.eq('source_system', sourceSystem);
      }
      
      const { data, error } = await query?.order('usage_count', { ascending: false });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async getUserMigrationTemplates(userId) {
    try {
      const { data, error } = await supabase?.from('migration_templates')?.select('*')?.eq('created_by', userId)?.order('created_at', { ascending: false });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async createMigrationTemplate(templateData, userId) {
    try {
      const { data, error } = await supabase?.from('migration_templates')?.insert({
          ...templateData,
          created_by: userId
        })?.select()?.single();
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  async useTemplate(templateId, projectData, userId) {
    try {
      // Get template data
      const { data: template, error: templateError } = await supabase?.from('migration_templates')?.select('*')?.eq('id', templateId)?.single();
      
      if (templateError) return { data: null, error: templateError };
      
      // Create project from template
      const { data: project, error: projectError } = await this.createMigrationProject({
        ...projectData,
        source_system: template?.source_system,
        configuration: template?.template_config
      }, userId);
      
      if (projectError) return { data: null, error: projectError };
      
      // Create field mappings from template
      if (template?.field_mappings_template?.length > 0) {
        const mappingsData = template?.field_mappings_template?.map(mapping => ({
          migration_project_id: project?.id,
          source_field_name: mapping?.source,
          target_field_name: mapping?.target,
          mapping_type: mapping?.type,
          transformation_rule: mapping?.rule || null,
          is_required: mapping?.required || false
        }));
        
        await this.bulkCreateFieldMappings(mappingsData);
      }
      
      // Increment template usage count
      await supabase?.from('migration_templates')?.update({ usage_count: (template?.usage_count || 0) + 1 })?.eq('id', templateId);
      
      return { data: project, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Dashboard Statistics
  async getMigrationStats(userId) {
    try {
      const { data: projects, error } = await supabase?.from('migration_projects')?.select('status, data_volume_estimate, progress_percentage')?.eq('created_by', userId);
      
      if (error) return { data: null, error };
      
      const stats = {
        totalProjects: projects?.length || 0,
        activeImports: projects?.filter(p => p?.status === 'in_progress')?.length || 0,
        completedProjects: projects?.filter(p => p?.status === 'completed')?.length || 0,
        failedProjects: projects?.filter(p => p?.status === 'failed')?.length || 0,
        totalDataVolume: projects?.reduce((sum, p) => sum + (p?.data_volume_estimate || 0), 0),
        averageProgress: projects?.length > 0 
          ? Math.round(projects?.reduce((sum, p) => sum + (p?.progress_percentage || 0), 0) / projects?.length)
          : 0
      };
      
      return { data: stats, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Progress and Status Updates
  async updateProjectProgress(projectId, progress, userId) {
    try {
      const { data, error } = await supabase?.rpc('update_migration_progress', {
          project_id: projectId,
          new_progress: progress
        });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Search and Filter Operations
  async searchMigrationProjects(userId, filters = {}) {
    try {
      let query = supabase?.from('migration_projects')?.select(`
          *,
          field_mappings:field_mappings(count),
          batches:migration_batches(count)
        `)?.eq('created_by', userId);
      
      if (filters?.status) {
        query = query?.eq('status', filters?.status);
      }
      
      if (filters?.sourceSystem) {
        query = query?.eq('source_system', filters?.sourceSystem);
      }
      
      if (filters?.search) {
        query = query?.or(`name.ilike.%${filters?.search}%,description.ilike.%${filters?.search}%`);
      }
      
      const { data, error } = await query?.order('created_at', { ascending: false });
      
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Validation and Testing
  async validateFieldMapping(mappingId) {
    try {
      const { data, error } = await supabase?.from('field_mappings')?.select('*')?.eq('id', mappingId)?.single();
      
      if (error) return { data: null, error };
      
      // Basic validation logic
      const validation = {
        isValid: true,
        warnings: [],
        errors: []
      };
      
      if (!data?.source_field_name) {
        validation?.errors?.push('Source field name is required');
        validation.isValid = false;
      }
      
      if (!data?.target_field_name) {
        validation?.errors?.push('Target field name is required');
        validation.isValid = false;
      }
      
      if (data?.mapping_type === 'transformation' && !data?.transformation_rule) {
        validation?.warnings?.push('Transformation rule is recommended for transformation mappings');
      }
      
      return { data: validation, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
}

export default new DataMigrationService();