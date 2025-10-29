import { supabase } from '../lib/supabase';

export const migrationService = {
  // Get all migration batches with pagination
  async getMigrationBatches(page = 1, limit = 10, filters = {}) {
    try {
      let query = supabase?.from('migration_batches')?.select(`
          id,
          batch_name,
          description,
          status,
          priority,
          total_records,
          processed_records,
          successful_records,
          failed_records,
          validation_errors,
          started_at,
          completed_at,
          estimated_completion_time,
          created_at,
          updated_at,
          data_sources(
            id,
            name,
            source_type,
            is_active
          ),
          user_profiles(
            id,
            full_name,
            email
          )
        `)?.order('created_at', { ascending: false });

      // Apply filters
      if (filters?.status) {
        query = query?.eq('status', filters?.status);
      }
      if (filters?.priority) {
        query = query?.eq('priority', filters?.priority);
      }

      // Apply pagination
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query?.range(from, to);

      const { data, error, count } = await query;

      if (error) {
        throw error;
      }

      return {
        data: data || [],
        totalCount: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      console.error('Error fetching migration batches:', error);
      throw error;
    }
  },

  // Get batch progress details
  async getBatchProgress(batchId) {
    try {
      const { data, error } = await supabase?.rpc('get_batch_progress', { batch_uuid: batchId });

      if (error) {
        throw error;
      }

      return data?.[0] || null;
    } catch (error) {
      console.error('Error fetching batch progress:', error);
      throw error;
    }
  },

  // Update batch status
  async updateBatchStatus(batchId, status, additionalData = {}) {
    try {
      const updateData = {
        status,
        updated_at: new Date()?.toISOString(),
        ...additionalData
      };

      if (status === 'in_progress' && !additionalData?.started_at) {
        updateData.started_at = new Date()?.toISOString();
      }

      if (status === 'completed' && !additionalData?.completed_at) {
        updateData.completed_at = new Date()?.toISOString();
      }

      const { data, error } = await supabase?.from('migration_batches')?.update(updateData)?.eq('id', batchId)?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error updating batch status:', error);
      throw error;
    }
  },

  // Update batch progress
  async updateBatchProgress(batchId, processedCount, successfulCount, failedCount) {
    try {
      const { error } = await supabase?.rpc('update_batch_progress', {
          batch_uuid: batchId,
          processed_count: processedCount,
          successful_count: successfulCount,
          failed_count: failedCount
        });

      if (error) {
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error updating batch progress:', error);
      throw error;
    }
  },

  // Get validation errors for a batch
  async getValidationErrors(batchId, page = 1, limit = 20) {
    try {
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      const { data, error, count } = await supabase?.from('validation_errors')?.select(`
          id,
          record_index,
          field_name,
          error_type,
          error_message,
          suggested_fix,
          is_resolved,
          resolved_at,
          created_at,
          user_profiles:resolved_by(
            full_name,
            email
          )
        `)?.eq('batch_id', batchId)?.order('created_at', { ascending: false })?.range(from, to);

      if (error) {
        throw error;
      }

      return {
        data: data || [],
        totalCount: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      console.error('Error fetching validation errors:', error);
      throw error;
    }
  },

  // Resolve validation error
  async resolveValidationError(errorId, userId, resolutionNote = '') {
    try {
      const { data, error } = await supabase?.from('validation_errors')?.update({
          is_resolved: true,
          resolved_by: userId,
          resolved_at: new Date()?.toISOString(),
          suggested_fix: resolutionNote || undefined
        })?.eq('id', errorId)?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error resolving validation error:', error);
      throw error;
    }
  },

  // Get processing logs for a batch
  async getProcessingLogs(batchId, page = 1, limit = 50) {
    try {
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      const { data, error, count } = await supabase?.from('migration_processing_logs')?.select('*')?.eq('batch_id', batchId)?.order('processed_at', { ascending: false })?.range(from, to);

      if (error) {
        throw error;
      }

      return {
        data: data || [],
        totalCount: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      console.error('Error fetching processing logs:', error);
      throw error;
    }
  },

  // Get system metrics for a batch
  async getBatchMetrics(batchId) {
    try {
      const { data, error } = await supabase?.from('migration_metrics')?.select('*')?.eq('batch_id', batchId)?.order('recorded_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching batch metrics:', error);
      throw error;
    }
  },

  // Get company migration statistics
  async getCompanyMigrationStats(companyId) {
    try {
      const { data, error } = await supabase?.rpc('get_company_migration_stats', { company_uuid: companyId });

      if (error) {
        throw error;
      }

      return data?.[0] || {
        total_batches: 0,
        active_batches: 0,
        completed_batches: 0,
        failed_batches: 0,
        total_records_processed: 0
      };
    } catch (error) {
      console.error('Error fetching company migration stats:', error);
      throw error;
    }
  },

  // Create new migration batch
  async createMigrationBatch(batchData) {
    try {
      const { data, error } = await supabase?.from('migration_batches')?.insert({
          batch_name: batchData?.batchName,
          description: batchData?.description,
          source_id: batchData?.sourceId,
          target_company_id: batchData?.companyId,
          priority: batchData?.priority || 'normal',
          total_records: batchData?.totalRecords || 0,
          processing_config: batchData?.processingConfig || {},
          created_by: batchData?.userId
        })?.select()?.single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error creating migration batch:', error);
      throw error;
    }
  },

  // Delete migration batch
  async deleteMigrationBatch(batchId) {
    try {
      const { error } = await supabase?.from('migration_batches')?.delete()?.eq('id', batchId);

      if (error) {
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error deleting migration batch:', error);
      throw error;
    }
  },

  // Subscribe to real-time batch updates
  subscribeToMigrationBatches(callback) {
    const subscription = supabase?.channel('migration_batches')?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'migration_batches'
        },
        callback
      )?.subscribe();

    return subscription;
  },

  // Subscribe to real-time validation errors
  subscribeToValidationErrors(batchId, callback) {
    const subscription = supabase?.channel(`validation_errors_${batchId}`)?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'validation_errors',
          filter: `batch_id=eq.${batchId}`
        },
        callback
      )?.subscribe();

    return subscription;
  },

  // Unsubscribe from real-time updates
  unsubscribe(subscription) {
    if (subscription) {
      supabase?.removeChannel(subscription);
    }
  },

  // Bulk operations
  async bulkRetryFailedRecords(batchId, recordIndexes = []) {
    try {
      // This would typically trigger a background job
      // For now, we'll update the processing logs
      const { error } = await supabase?.from('migration_processing_logs')?.insert(
          recordIndexes?.map(index => ({
            batch_id: batchId,
            record_index: index,
            operation_type: 'retry',
            status: 'pending',
            processing_details: {
              retry_timestamp: new Date()?.toISOString(),
              retry_reason: 'manual_bulk_retry'
            }
          }))
        );

      if (error) {
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error bulk retrying failed records:', error);
      throw error;
    }
  },

  // Export processing report
  async exportProcessingReport(batchId, format = 'json') {
    try {
      const batch = await this.getMigrationBatches(1, 1, { batchId });
      const errors = await this.getValidationErrors(batchId, 1, 1000);
      const logs = await this.getProcessingLogs(batchId, 1, 1000);
      const metrics = await this.getBatchMetrics(batchId);

      const report = {
        batch: batch?.data?.[0],
        summary: {
          total_records: batch?.data?.[0]?.total_records || 0,
          processed_records: batch?.data?.[0]?.processed_records || 0,
          successful_records: batch?.data?.[0]?.successful_records || 0,
          failed_records: batch?.data?.[0]?.failed_records || 0,
          validation_errors: errors?.totalCount,
          processing_logs: logs?.totalCount
        },
        validation_errors: errors?.data,
        processing_logs: logs?.data,
        performance_metrics: metrics,
        generated_at: new Date()?.toISOString()
      };

      if (format === 'csv') {
        // Convert to CSV format (simplified)
        const csvData = this.convertToCsv(report);
        return csvData;
      }

      return report;
    } catch (error) {
      console.error('Error exporting processing report:', error);
      throw error;
    }
  },

  // Helper function to convert report to CSV
  convertToCsv(report) {
    const headers = ['Record Index', 'Field Name', 'Error Type', 'Error Message', 'Status'];
    const rows = report?.validation_errors?.map(error => [
      error?.record_index || 'N/A',
      error?.field_name || 'N/A',
      error?.error_type,
      error?.error_message,
      error?.is_resolved ? 'Resolved' : 'Active'
    ]) || [];

    const csvContent = [headers, ...rows]?.map(row => row?.map(field => `"${field}"`)?.join(','))?.join('\n');

    return csvContent;
  }
};

export default migrationService;