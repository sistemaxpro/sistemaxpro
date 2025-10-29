import { supabase } from '../lib/supabase';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const validateSupabaseConnection = async (retries = 1, timeoutMs = 10000) => {
  let lastError = null;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);

      const sessionResult = await supabase?.auth?.getSession();

      clearTimeout(timeout);

      if (sessionResult?.error) {
        lastError = sessionResult.error;
      } else {
        return {
          connected: true,
          attempt,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (error) {
      lastError = error;
    }

    if (attempt < retries) {
      await wait(500);
    }
  }

  const errorMessage = lastError?.message || 'No se pudo establecer conexión con Supabase.';

  return {
    connected: false,
    error: errorMessage,
    suggestion: 'Verifica que las variables VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY sean correctas.',
    troubleshooting: [
      '1. Comprueba en el dashboard que el proyecto Supabase esté activo.',
      '2. Revisa si tu conexión a internet es estable.',
      '3. Confirma que no existan bloqueos de firewall o CORS.',
    ],
  };
};

export const debugSupabaseConnection = async () => {
  try {
    const sessionResult = await supabase?.auth?.getSession();
    console.info('[Supabase] Session diagnostic:', {
      hasSession: Boolean(sessionResult?.data?.session),
      error: sessionResult?.error?.message ?? null,
    });

    const { data, error } = await supabase
      ?.from('user_profiles')
      ?.select('id', { count: 'exact', head: true })
      ?.limit(1);

    console.info('[Supabase] Table diagnostic:', {
      success: !error,
      count: data?.length ?? 0,
      error: error?.message ?? null,
    });
  } catch (error) {
    console.error('[Supabase] Diagnostics failed:', error);
  }
};
