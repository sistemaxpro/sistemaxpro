import { supabase } from '../lib/supabase';

// Get all users with their tenant assignments and permissions
export const getGlobalUsers = async (filters = {}) => {
  try {
    let query = supabase?.from('user_profiles')?.select(`
        *,
        tenant_assignments:tenant_users!tenant_users_user_id_fkey(
          id,
          role,
          permissions,
          is_active,
          joined_at,
          tenant:companies(
            id,
            name,
            ruc,
            plan_type,
            subscription_status
          )
        )
      `);

    // Apply filters
    if (filters?.search) {
      query = query?.or(`full_name.ilike.%${filters?.search}%,email.ilike.%${filters?.search}%`);
    }

    if (filters?.role) {
      query = query?.eq('role', filters?.role);
    }

    if (filters?.status === 'active') {
      query = query?.not('tenant_assignments', 'is.null');
    } else if (filters?.status === 'inactive') {
      query = query?.is('tenant_assignments', null);
    }

    const { data, error } = await query?.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching global users:', error);
    throw error;
  }
};

// Get user statistics
export const getUserStats = async () => {
  try {
    // Get total users
    const { count: totalUsers, error: totalError } = await supabase?.from('user_profiles')?.select('*', { count: 'exact', head: true });

    if (totalError) throw totalError;

    // Get active users (users with tenant assignments)
    const { count: activeUsers, error: activeError } = await supabase?.from('tenant_users')?.select('user_id', { count: 'exact', head: true })?.eq('is_active', true);

    if (activeError) throw activeError;

    // Get pending users (invited but not joined)
    const { count: pendingUsers, error: pendingError } = await supabase?.from('tenant_users')?.select('user_id', { count: 'exact', head: true })?.is('joined_at', null);

    if (pendingError) throw pendingError;

    // Get role distribution
    const { data: roleData, error: roleError } = await supabase?.from('user_profiles')?.select('role')?.not('role', 'is', null);

    if (roleError) throw roleError;

    const roleDistribution = roleData?.reduce((acc, user) => {
      acc[user.role] = (acc?.[user?.role] || 0) + 1;
      return acc;
    }, {}) || {};

    return {
      totalUsers: totalUsers || 0,
      activeUsers: activeUsers || 0,
      pendingUsers: pendingUsers || 0,
      inactiveUsers: (totalUsers || 0) - (activeUsers || 0),
      roleDistribution,
      securityViolations: 0, // Placeholder for security monitoring
      licenseUtilization: Math.round(((activeUsers || 0) / Math.max(totalUsers || 1, 1)) * 100)
    };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    throw error;
  }
};

// Get user activity timeline
export const getUserActivity = async (limit = 10) => {
  try {
    const { data, error } = await supabase?.from('tenant_users')?.select(`
        id,
        role,
        joined_at,
        invited_at,
        is_active,
        user:user_profiles!tenant_users_user_id_fkey(
          id,
          full_name,
          email
        ),
        tenant:companies(
          id,
          name
        )
      `)?.not('joined_at', 'is', null)?.order('joined_at', { ascending: false })?.limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user activity:', error);
    throw error;
  }
};

// Create new user invitation
export const inviteUser = async (userData) => {
  try {
    // First create user profile
    const { data: user, error: userError } = await supabase?.from('user_profiles')?.insert({
        email: userData?.email,
        full_name: userData?.full_name,
        role: userData?.role || 'member'
      })?.select()?.single();

    if (userError) throw userError;

    // If tenant assignment is provided, create tenant_users record
    if (userData?.tenant_id) {
      const { error: assignmentError } = await supabase?.from('tenant_users')?.insert({
          user_id: user?.id,
          tenant_id: userData?.tenant_id,
          role: userData?.tenant_role || 'member',
          permissions: userData?.permissions || {},
          is_active: true
        });

      if (assignmentError) throw assignmentError;
    }

    return user;
  } catch (error) {
    console.error('Error inviting user:', error);
    throw error;
  }
};

// Update user role and permissions
export const updateUserRole = async (userId, updates) => {
  try {
    // Update user profile
    if (updates?.role || updates?.full_name || updates?.email) {
      const { error: profileError } = await supabase?.from('user_profiles')?.update({
          ...(updates?.role && { role: updates?.role }),
          ...(updates?.full_name && { full_name: updates?.full_name }),
          ...(updates?.email && { email: updates?.email })
        })?.eq('id', userId);

      if (profileError) throw profileError;
    }

    // Update tenant assignments if provided
    if (updates?.tenant_assignments) {
      for (const assignment of updates?.tenant_assignments) {
        const { error: assignmentError } = await supabase?.from('tenant_users')?.update({
            role: assignment?.role,
            permissions: assignment?.permissions,
            is_active: assignment?.is_active
          })?.eq('user_id', userId)?.eq('tenant_id', assignment?.tenant_id);

        if (assignmentError) throw assignmentError;
      }
    }

    return true;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

// Assign user to tenant
export const assignUserToTenant = async (userId, tenantId, role = 'member', permissions = {}) => {
  try {
    const { data, error } = await supabase?.from('tenant_users')?.insert({
        user_id: userId,
        tenant_id: tenantId,
        role,
        permissions,
        is_active: true,
        joined_at: new Date()?.toISOString()
      })?.select()?.single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error assigning user to tenant:', error);
    throw error;
  }
};

// Remove user from tenant
export const removeUserFromTenant = async (userId, tenantId) => {
  try {
    const { error } = await supabase?.from('tenant_users')?.delete()?.eq('user_id', userId)?.eq('tenant_id', tenantId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error removing user from tenant:', error);
    throw error;
  }
};

// Get available tenants
export const getAvailableTenants = async () => {
  try {
    const { data, error } = await supabase?.from('companies')?.select('id, name, ruc, plan_type, subscription_status')?.eq('is_active', true)?.order('name');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching tenants:', error);
    throw error;
  }
};

// Search users with advanced filters
export const searchUsers = async (searchParams = {}) => {
  try {
    let query = supabase?.from('user_profiles')?.select(`
        *,
        tenant_assignments:tenant_users!tenant_users_user_id_fkey(
          id,
          role,
          permissions,
          is_active,
          joined_at,
          tenant:companies(
            id,
            name,
            plan_type
          )
        )
      `);

    if (searchParams?.search) {
      query = query?.or(`full_name.ilike.%${searchParams?.search}%,email.ilike.%${searchParams?.search}%`);
    }

    if (searchParams?.role && searchParams?.role !== 'all') {
      query = query?.eq('role', searchParams?.role);
    }

    if (searchParams?.tenant_id) {
      query = query?.eq('tenant_assignments.tenant_id', searchParams?.tenant_id);
    }

    if (searchParams?.status) {
      if (searchParams?.status === 'active') {
        query = query?.eq('tenant_assignments.is_active', true);
      } else if (searchParams?.status === 'inactive') {
        query = query?.eq('tenant_assignments.is_active', false);
      } else if (searchParams?.status === 'pending') {
        query = query?.is('tenant_assignments.joined_at', null);
      }
    }

    const { data, error } = await query?.order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
};

// Real-time subscription for user changes
export const subscribeToUserChanges = (callback) => {
  const channel = supabase?.channel('global-users')?.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_profiles'
      },
      callback
    )?.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tenant_users'
      },
      callback
    )?.subscribe();

  return () => supabase?.removeChannel(channel);
};