import { supabase } from '../lib/supabase';

class TenantService {
  // Tenant Dashboard Helpers
  async getUserTenants({ includeInactive = false } = {}) {
    const userResponse = await supabase?.auth?.getUser();
    const currentUser = userResponse?.data?.user;
    if (!currentUser) {
      return [];
    }

    let query = supabase
      ?.from('companies')
      ?.select(
        `
          *,
          tenant_memberships!inner(
            id,
            role,
            is_active,
            joined_at
          ),
          tenant_subscriptions(
            id,
            plan_type,
            status,
            monthly_price,
            start_date,
            end_date
          )
        `
      )
      ?.eq('tenant_memberships.user_id', currentUser.id)
      ?.order('created_at', { ascending: false });

    if (!includeInactive) {
      query = query?.eq('tenant_memberships.is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data ?? [];
  }

  async createTenant(payload) {
    const userResponse = await supabase?.auth?.getUser();
    const currentUser = userResponse?.data?.user;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    const planPricing = {
      starter: 49,
      professional: 129,
      enterprise: 299,
      custom: null
    };

    const monthlyPrice = payload?.monthly_price ?? planPricing?.[payload?.plan_type] ?? null;

    const { data: tenant, error: createError } = await supabase
      ?.from('companies')
      ?.insert({
        name: payload?.name,
        ruc: payload?.ruc,
        razon_social: payload?.razon_social,
        owner_id: currentUser?.id,
        plan_type: payload?.plan_type || 'starter',
        subscription_status: payload?.subscription_status || 'trial',
        subscription_end_date: payload?.subscription_end_date ?? null,
        max_users: payload?.max_users ?? 5,
        storage_limit_gb: payload?.storage_limit_gb ?? 10,
        api_rate_limit: payload?.api_rate_limit ?? 1000,
        tenant_settings: payload?.tenant_settings ?? {},
        custom_domain: payload?.custom_domain ?? null,
        branding_config: payload?.branding_config ?? { theme: 'default' }
      })
      ?.select('*')
      ?.single();

    if (createError) throw createError;

    try {
      await supabase
        ?.from('tenant_memberships')
        ?.insert({
          user_id: currentUser?.id,
          company_id: tenant?.id,
          role: 'owner',
          is_active: true
        });
    } catch (membershipError) {
      // eslint-disable-next-line no-console
      console.warn('createTenant: tenant_memberships insert failed', membershipError);
    }

    try {
      await supabase
        ?.from('tenant_subscriptions')
        ?.insert({
          tenant_id: tenant?.id,
          plan_type: tenant?.plan_type,
          status: tenant?.subscription_status || 'trial',
          monthly_price: monthlyPrice,
          start_date: payload?.subscription_start_date ?? new Date()?.toISOString(),
          end_date: payload?.subscription_end_date ?? null
        });
    } catch (subscriptionError) {
      // eslint-disable-next-line no-console
      console.warn('createTenant: tenant_subscriptions insert failed', subscriptionError);
    }

    const { data: enrichedTenant, error: fetchError } = await supabase
      ?.from('companies')
      ?.select(
        `
          *,
          tenant_subscriptions(
            id,
            plan_type,
            status,
            monthly_price,
            start_date,
            end_date
          )
        `
      )
      ?.eq('id', tenant?.id)
      ?.single();

    if (fetchError) {
      // eslint-disable-next-line no-console
      console.warn('createTenant: enrichment fetch failed', fetchError);
      return tenant;
    }

    return enrichedTenant ?? tenant;
  }

  // Company Management
  async getCompanies() {
    const { data, error } = await supabase?.from('companies')?.select(`
        *,
        tenant_memberships!inner(
          id,
          role,
          is_active,
          joined_at
        )
      `)?.eq('tenant_memberships.user_id', (await supabase?.auth?.getUser())?.data?.user?.id)?.eq('tenant_memberships.is_active', true);

    if (error) throw error;
    return data;
  }

  async getCompanyDetails(companyId) {
    const { data, error } = await supabase?.from('companies')?.select(`
        *,
        tenant_memberships(
          id,
          user_id,
          role,
          is_active,
          joined_at,
          user_profiles(
            id,
            full_name,
            email,
            avatar_url
          )
        )
      `)?.eq('id', companyId)?.single();

    if (error) throw error;
    return data;
  }

  async updateCompany(companyId, updates) {
    const { data, error } = await supabase?.from('companies')?.update({
        ...updates,
        updated_at: new Date()?.toISOString()
      })?.eq('id', companyId)?.select()?.single();

    if (error) throw error;
    return data;
  }

  // User Management
  async getCompanyUsers(companyId) {
    const { data, error } = await supabase?.rpc('get_company_users', { company_uuid: companyId });

    if (error) throw error;
    return data;
  }

  async updateUserRole(membershipId, newRole) {
    const { data, error } = await supabase?.from('tenant_memberships')?.update({
        role: newRole,
        updated_at: new Date()?.toISOString()
      })?.eq('id', membershipId)?.select(`
        *,
        user_profiles(full_name, email)
      `)?.single();

    if (error) throw error;
    return data;
  }

  async deactivateUser(membershipId) {
    const { data, error } = await supabase?.from('tenant_memberships')?.update({
        is_active: false,
        updated_at: new Date()?.toISOString()
      })?.eq('id', membershipId)?.select()?.single();

    if (error) throw error;
    return data;
  }

  async activateUser(membershipId) {
    const { data, error } = await supabase?.from('tenant_memberships')?.update({
        is_active: true,
        updated_at: new Date()?.toISOString()
      })?.eq('id', membershipId)?.select()?.single();

    if (error) throw error;
    return data;
  }

  // Invitation Management
  async getInvitations(companyId, status = null) {
    let query = supabase?.from('tenant_invitations')?.select(`
        *,
        invited_by_profile:user_profiles!tenant_invitations_invited_by_fkey(
          full_name,
          email
        )
      `)?.eq('company_id', companyId);

    if (status) {
      query = query?.eq('status', status);
    }

    const { data, error } = await query?.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async inviteUser(companyId, email, role = 'user') {
    const { data, error } = await supabase?.from('tenant_invitations')?.insert({
        company_id: companyId,
        email: email?.toLowerCase(),
        role,
        invited_by: (await supabase?.auth?.getUser())?.data?.user?.id
      })?.select()?.single();

    if (error) throw error;
    return data;
  }

  async resendInvitation(invitationId) {
    const { data, error } = await supabase?.from('tenant_invitations')?.update({
        status: 'pending',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)?.toISOString(),
        updated_at: new Date()?.toISOString()
      })?.eq('id', invitationId)?.select()?.single();

    if (error) throw error;
    return data;
  }

  async cancelInvitation(invitationId) {
    const { data, error } = await supabase?.from('tenant_invitations')?.update({
        status: 'expired',
        updated_at: new Date()?.toISOString()
      })?.eq('id', invitationId)?.select()?.single();

    if (error) throw error;
    return data;
  }

  async acceptInvitation(invitationToken) {
    // First, get the invitation details
    const { data: invitation, error: inviteError } = await supabase?.from('tenant_invitations')?.select('*')?.eq('invitation_token', invitationToken)?.eq('status', 'pending')?.single();

    if (inviteError) throw inviteError;

    const currentUser = (await supabase?.auth?.getUser())?.data?.user;
    if (!currentUser) throw new Error('User not authenticated');

    // Create membership
    const { data: membership, error: membershipError } = await supabase?.from('tenant_memberships')?.insert({
        user_id: currentUser?.id,
        company_id: invitation?.company_id,
        role: invitation?.role,
        invited_by: invitation?.invited_by
      })?.select()?.single();

    if (membershipError) throw membershipError;

    // Update invitation status
    const { error: updateError } = await supabase?.from('tenant_invitations')?.update({
        status: 'accepted',
        accepted_at: new Date()?.toISOString(),
        updated_at: new Date()?.toISOString()
      })?.eq('id', invitation?.id);

    if (updateError) throw updateError;

    return membership;
  }

  // User Statistics
  async getUserStats(companyId) {
    const { data, error } = await supabase?.from('tenant_memberships')?.select('role, is_active')?.eq('company_id', companyId);

    if (error) throw error;

    const stats = {
      total: data?.length || 0,
      active: data?.filter(m => m?.is_active)?.length || 0,
      inactive: data?.filter(m => !m?.is_active)?.length || 0,
      roles: {
        owner: data?.filter(m => m?.role === 'owner')?.length || 0,
        admin: data?.filter(m => m?.role === 'admin')?.length || 0,
        manager: data?.filter(m => m?.role === 'manager')?.length || 0,
        user: data?.filter(m => m?.role === 'user')?.length || 0,
        guest: data?.filter(m => m?.role === 'guest')?.length || 0
      }
    };

    return stats;
  }

  // Audit Logs
  async getAuditLogs(companyId, limit = 50) {
    const { data, error } = await supabase?.from('tenant_audit_logs')?.select(`
        *,
        user_profiles(full_name, email)
      `)?.eq('company_id', companyId)?.order('created_at', { ascending: false })?.limit(limit);

    if (error) throw error;
    return data;
  }

  // Permissions and Roles
  async checkUserPermission(companyId, permission) {
    const currentUser = (await supabase?.auth?.getUser())?.data?.user;
    if (!currentUser) return false;

    const { data, error } = await supabase?.from('tenant_memberships')?.select('role, permissions')?.eq('user_id', currentUser?.id)?.eq('company_id', companyId)?.eq('is_active', true)?.single();

    if (error || !data) return false;

    // Role-based permissions
    const rolePermissions = {
      owner: ['all'],
      admin: ['manage_users', 'manage_settings', 'view_audit', 'invite_users'],
      manager: ['manage_users', 'invite_users', 'view_audit'],
      user: ['view_company'],
      guest: ['view_company']
    };

    const userPermissions = rolePermissions?.[data?.role] || [];
    const customPermissions = data?.permissions ? Object.keys(data?.permissions) : [];

    return userPermissions?.includes('all') || 
           userPermissions?.includes(permission) || 
           customPermissions?.includes(permission);
  }

  // Real-time subscriptions
  subscribeToCompanyChanges(companyId, callback) {
    const channel = supabase?.channel(`company-${companyId}`)?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tenant_memberships',
          filter: `company_id=eq.${companyId}`
        },
        callback
      )?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tenant_invitations',
          filter: `company_id=eq.${companyId}`
        },
        callback
      )?.subscribe();

    return channel;
  }

  unsubscribeFromCompanyChanges(channel) {
    if (channel) {
      supabase?.removeChannel(channel);
    }
  }
}

export const tenantService = new TenantService();
export default tenantService;
