import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { debugSupabaseConnection, validateSupabaseConnection } from '../utils/supabaseDiagnostics';

const AuthContext = createContext({
  user: null,
  userProfile: null,
  loading: true,
  profileLoading: false,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  updateProfile: async () => {},
  createDemoAccount: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  // Enhanced profile operations with better error handling
  const profileOperations = {
    async load(userId) {
      if (!userId) return;
      setProfileLoading(true);
      try {
        const { data, error } = await supabase
          ?.from('user_profiles')
          ?.select('*')
          ?.eq('id', userId)
          ?.single();

        if (!error && data) {
          setUserProfile(data);
        }
      } catch (err) {
        console.warn('Profile load error:', err?.message);
      } finally {
        setProfileLoading(false);
      }
    },

    clear() {
      setUserProfile(null);
      setProfileLoading(false);
    },
  };

  // Enhanced auth state handlers with better error handling
  const authStateHandlers = {
    onChange: (event, session) => {
      try {
        setUser(session?.user ?? null);
        setLoading(false);

        if (session?.user) {
          // Fire-and-forget profile loading
          profileOperations?.load(session?.user?.id)?.catch((err) => {
            console.warn('Background profile load failed:', err?.message);
          });
        } else {
          profileOperations?.clear();
        }
      } catch (error) {
        console.error('Auth state change error:', error);
        setLoading(false);
      }
    },
  };

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // Ensure supabase client is available and properly initialized
        if (!supabase?.auth?.getSession) {
          console.warn('Supabase client not ready, retrying...');
          if (mounted) {
            setLoading(false);
          }
          return;
        }

        // Get initial session with safe destructuring
        const sessionResult = await supabase?.auth?.getSession();

        // Safely handle potential undefined result
        if (!sessionResult) {
          console.warn('Session result undefined, client may not be ready');
          if (mounted) {
            setLoading(false);
          }
          return;
        }

        const { data, error } = sessionResult;
        const session = data?.session || null;

        if (mounted) {
          if (error) {
            console.warn('Session initialization error:', error?.message);
          }
          authStateHandlers?.onChange(null, session);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    // Initialize auth with delay to ensure client is ready
    const initTimer = setTimeout(() => {
      initializeAuth();
    }, 100);

    // Set up auth state listener with safe checks
    let subscription = null;

    try {
      if (supabase?.auth?.onAuthStateChange) {
        const { data } = supabase?.auth?.onAuthStateChange((event, session) => {
          if (mounted) {
            authStateHandlers?.onChange(event, session);
          }
        });
        subscription = data?.subscription;
      }
    } catch (error) {
      console.error('Auth listener setup error:', error);
    }

    return () => {
      mounted = false;
      clearTimeout(initTimer);
      subscription?.unsubscribe?.();
    };
  }, []);

  // Enhanced error handling with detailed Spanish messages
  const handleAuthError = (error, operation = 'autenticación') => {
    console.error(`${operation} error:`, error);

    const errorMessage = error?.message || error?.toString() || 'Error desconocido';

    // Network and connectivity errors
    if (
      errorMessage?.includes('Failed to fetch') ||
      errorMessage?.includes('NetworkError') ||
      errorMessage?.includes('fetch') ||
      error?.name === 'TypeError' ||
      errorMessage?.includes('Load failed')
    ) {
      throw new Error(
        `🌐 Error de Conexión\n\nNo se puede conectar al servidor de autenticación.\n\n🔧 Posibles causas:\n• Tu proyecto Supabase está pausado o inactivo\n• Problemas de conectividad de red\n• Servidor temporalmente no disponible\n• Configuración de CORS incorrecta\n\n💡 Soluciones:\n• Intenta nuevamente en unos momentos\n• Verifica tu conexión a internet\n• Confirma que tu proyecto Supabase esté activo`
      );
    }

    // Specific authentication errors
    if (errorMessage?.includes('Invalid login credentials')) {
      throw new Error(
        '❌ Credenciales Incorrectas\n\nEl email o contraseña son incorrectos.\n\n🔧 Verifica tus datos e intenta nuevamente'
      );
    }

    if (errorMessage?.includes('Email not confirmed')) {
      throw new Error(
        '📧 Email No Confirmado\n\nDebes confirmar tu email antes de iniciar sesión.\n\n🔧 Revisa tu bandeja de entrada y carpeta de spam'
      );
    }

    if (errorMessage?.includes('Too many requests')) {
      throw new Error(
        '⏳ Demasiados Intentos\n\nHas excedido el límite de intentos de autenticación.\n\n🔧 Espera unos minutos antes de intentar nuevamente'
      );
    }

    if (errorMessage?.includes('Email rate limit exceeded')) {
      throw new Error(
        '📧 Límite de Emails Excedido\n\nSe han enviado demasiados emails.\n\n🔧 Espera antes de solicitar otro email de confirmación'
      );
    }

    if (errorMessage?.includes('Invalid email')) {
      throw new Error(
        '📧 Email Inválido\n\nEl formato del email no es válido.\n\n🔧 Verifica que el email esté escrito correctamente'
      );
    }

    if (errorMessage?.includes('Password should be at least')) {
      throw new Error(
        '🔐 Contraseña Muy Débil\n\nLa contraseña debe tener al menos 6 caracteres.\n\n🔧 Usa una contraseña más segura'
      );
    }

    // Timeout errors
    if (errorMessage?.includes('timeout') || errorMessage?.includes('Timeout')) {
      throw new Error(
        '⏱️ Tiempo de Espera Agotado\n\nLa operación tardó demasiado en completarse.\n\n🔧 Intenta nuevamente con una conexión más estable'
      );
    }

    // Default error handling with better context
    throw new Error(
      `❌ Error de ${operation}\n\n${errorMessage}\n\n🔧 Si el problema persiste:\n• Recarga la página\n• Verifica tu conexión\n• Contacta al soporte técnico`
    );
  };

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const withConnectionRetry = async (operation, maxAttempts = 3, delayMs = 800) => {
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        const message = error?.message || error?.toString() || '';
        const isConnectivityIssue =
          message?.includes('Failed to fetch') ||
          message?.includes('NetworkError') ||
          message?.includes('fetch') ||
          message?.includes('Load failed') ||
          message?.toLowerCase?.()?.includes('timeout') ||
          error?.name === 'TypeError';

        if (attempt === maxAttempts || !isConnectivityIssue) {
          throw lastError;
        }

        const backoff = delayMs * attempt;
        await delay(backoff);
      }
    }

    throw lastError;
  };

  const signIn = async (email, password) => {
    try {
      return await withConnectionRetry(async () => {
        const { data, error } = await supabase?.auth?.signInWithPassword({
          email,
          password,
        });

        if (error) {
          handleAuthError(error, 'inicio de sesión');
        }

        return data;
      });
    } catch (error) {
      handleAuthError(error, 'inicio de sesión');
    }
  };

  const signInWithProvider = async (provider) => {
    try {
      return await withConnectionRetry(async () => {
        const { data, error } = await supabase?.auth?.signInWithOAuth({
          provider,
          options: {
            redirectTo: window?.location?.origin + '/main-launchpad',
            queryParams: {
              access_type: 'offline',
              prompt: 'consent',
            },
          },
        });

        if (error) {
          handleAuthError(error, `inicio de sesión con ${provider}`);
        }

        return data;
      });
    } catch (error) {
      handleAuthError(error, `inicio de sesión con ${provider}`);
    }
  };

  const signInWithGoogle = async () => {
    return await signInWithProvider('google');
  };

  const signInWithFacebook = async () => {
    return await signInWithProvider('facebook');
  };

  const signInWithInstagram = async () => {
    // Instagram typically uses Facebook OAuth
    return await signInWithProvider('facebook');
  };

  const signUp = async (email, password, fullName) => {
    try {
      return await withConnectionRetry(async () => {
        const { data, error } = await supabase?.auth?.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              avatar_url: null,
            },
          },
        });

        if (error) {
          handleAuthError(error, 'registro de usuario');
        }

        return data;
      });
    } catch (error) {
      handleAuthError(error, 'registro de usuario');
    }
  };

  // Enhanced demo account creation with better error handling and user experience
  const createDemoAccount = async () => {
    const timestamp = Date.now();
    const randomId = Math.random()?.toString(36)?.substring(2, 8);
    const demoEmail = `demo.usuario.${timestamp}.${randomId}@ejemplo.com`;
    const demoPassword = 'DemoPass123!';
    const demoName = `Usuario Demo ${new Date()?.toLocaleDateString('es-ES')}`;

    try {
      console.log('🚀 Iniciando creación de cuenta demo...');

      // Enhanced connectivity check with debugging
      const connectionStatus = await validateSupabaseConnection(3, 15000);

      if (!connectionStatus?.connected) {
        console.error('❌ Validación de conexión falló:', connectionStatus);

        // Provide more specific error messages with better guidance
        const errorMsg = connectionStatus?.error || 'Conexión fallida';
        const suggestion = connectionStatus?.suggestion || 'Verifica la configuración';
        const troubleshooting = connectionStatus?.troubleshooting || [];

        // Enhanced error message with actionable steps
        let detailedError = `🌐 Problema de Conectividad con Supabase\n\n`;
        detailedError += `❌ Error: ${errorMsg}\n\n`;
        detailedError += `🔧 Solución Recomendada:\n${suggestion}\n\n`;

        if (troubleshooting?.length > 0) {
          detailedError += `📋 Lista de Verificación:\n`;
          troubleshooting?.forEach((step) => {
            detailedError += `${step}\n`;
          });
          detailedError += `\n`;
        }

        detailedError += `💡 Pasos Inmediatos:\n`;
        detailedError += `1. Ve a supabase.com/dashboard\n`;
        detailedError += `2. Verifica que tu proyecto esté ACTIVO\n`;
        detailedError += `3. Si está PAUSADO, reactívalo\n`;
        detailedError += `4. Recarga esta página\n\n`;
        detailedError += `🎯 Alternativa: Usa "soporte / Armagedon123"`;

        throw new Error(detailedError);
      }

      console.log('✅ Conexión validada, creando cuenta demo...');

      // Create demo account with enhanced retry logic
      const signUpResult = await withConnectionRetry(async () => {
        console.log('📝 Registrando nuevo usuario demo...');
        return await supabase?.auth?.signUp({
          email: demoEmail,
          password: demoPassword,
          options: {
            data: {
              full_name: demoName,
              is_demo_account: true,
              demo_created_at: new Date()?.toISOString(),
              demo_session_id: `demo_${timestamp}_${randomId}`,
            },
          },
        });
      }, 3);

      const { data, error } = signUpResult;

      if (error) {
        console.error('📝 Error en registro:', error);
        handleAuthError(error, 'creación de cuenta demo');
      }

      if (data?.user) {
        console.log('✅ Cuenta demo creada exitosamente:', {
          id: data?.user?.id,
          email: demoEmail,
          created: data?.user?.created_at,
        });

        // Enhanced auto-login with better error handling and fallback
        console.log('🔄 Iniciando sesión automática...');

        // Wait for user to be properly created with longer timeout
        await new Promise((resolve) => setTimeout(resolve, 3000));

        try {
          const loginResult = await withConnectionRetry(async () => {
            console.log('🔐 Intentando auto-login...');
            return await supabase?.auth?.signInWithPassword({
              email: demoEmail,
              password: demoPassword,
            });
          }, 2);

          const { data: loginData, error: loginError } = loginResult;

          if (loginError) {
            console.warn('⚠️ Auto-login falló:', loginError?.message);

            // Enhanced fallback with manual login guidance
            return {
              success: true,
              user: data?.user,
              credentials: {
                email: demoEmail,
                password: demoPassword,
                fullName: demoName,
              },
              message:
                '✅ Cuenta demo creada exitosamente\n\n🔐 Auto-login falló, pero puedes iniciar sesión manualmente con las credenciales mostradas.',
              requiresManualLogin: true,
              autoLoginFailed: true,
              loginError: loginError?.message,
            };
          }

          console.log('✅ Auto-login exitoso');
          return {
            success: true,
            user: loginData?.user,
            credentials: {
              email: demoEmail,
              password: demoPassword,
              fullName: demoName,
            },
            message: '🎉 Cuenta demo creada y sesión iniciada exitosamente',
            autoLogin: true,
          };
        } catch (loginError) {
          console.warn('⚠️ Auto-login error:', loginError);

          // Enhanced fallback response with detailed guidance
          return {
            success: true,
            user: data?.user,
            credentials: {
              email: demoEmail,
              password: demoPassword,
              fullName: demoName,
            },
            message:
              '✅ Cuenta demo creada exitosamente\n\n🔐 Para mayor seguridad, inicia sesión manualmente con las credenciales mostradas.',
            requiresManualLogin: true,
            guidance: [
              '1. Las credenciales se han llenado automáticamente',
              '2. Haz clic en "Iniciar Sesión" para acceder',
              '3. O usa el botón "Iniciar Sesión con Cuenta Demo"',
            ],
          };
        }
      }

      return data;
    } catch (error) {
      console.error('❌ Error completo en creación de cuenta demo:', error);

      // Enhanced error handling for demo account creation
      if (
        error?.message?.includes('🌐') ||
        error?.message?.includes('🚫') ||
        error?.message?.includes('Conectividad')
      ) {
        throw error; // Re-throw formatted connectivity errors
      }

      // Debug connection if demo creation fails
      if (import.meta.env?.DEV) {
        console.log('🔧 Ejecutando diagnóstico por fallo en creación demo...');
        await debugSupabaseConnection();
      }

      // Enhanced generic error message
      const enhancedError = `❌ Error en Creación de Cuenta Demo\n\n`;
      const originalMessage = error?.message || 'Error desconocido';

      if (
        originalMessage?.includes('Failed to fetch') ||
        originalMessage?.includes('NetworkError') ||
        originalMessage?.includes('fetch')
      ) {
        throw new Error(
          `${enhancedError}🌐 Problema de Conectividad Detectado\n\nNo se puede conectar con el servidor de autenticación.\n\n🔧 Solución Inmediata:\n1. Ve a supabase.com/dashboard\n2. Verifica que tu proyecto esté ACTIVO\n3. Si está PAUSADO, haz clic en "Unpause"\n4. Recarga esta página y intenta nuevamente\n\n💡 Alternativa: Usa las credenciales existentes\nUsuario: soporte\nContraseña: Armagedon123`
        );
      }

      throw new Error(
        `${enhancedError}${originalMessage}\n\n🔧 Si el problema persiste:\n• Verifica tu conexión a internet\n• Recarga completamente la página\n• Usa las credenciales del usuario matriz: soporte / Armagedon123`
      );
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase?.auth?.signOut();
      if (error) {
        handleAuthError(error, 'cierre de sesión');
      }
    } catch (error) {
      handleAuthError(error, 'cierre de sesión');
    }
  };

  const updateProfile = async (updates) => {
    if (!user) {
      throw new Error('No hay usuario autenticado');
    }

    try {
      const { data, error } = await supabase
        ?.from('user_profiles')
        ?.update(updates)
        ?.eq('id', user?.id)
        ?.select()
        ?.single();

      if (error) {
        handleAuthError(error, 'actualización de perfil');
      }

      setUserProfile(data);
      return data;
    } catch (error) {
      handleAuthError(error, 'actualización de perfil');
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    profileLoading,
    signIn,
    signInWithGoogle,
    signInWithFacebook,
    signInWithInstagram,
    signInWithProvider,
    signUp,
    createDemoAccount,
    signOut,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default useAuth;
