import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { validateSupabaseConnection } from '../utils/supabaseDiagnostics';

const MacOSLogin = () => {
  // Handler para el submit del login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setShouldRedirectAfterLogin(false);
    setLoading(true);
    setError('');
    try {
      await signIn(email, password);
      setShouldRedirectAfterLogin(true);
    } catch (err) {
      if (
        err?.message?.toLowerCase().includes('credenciales') ||
        err?.message?.toLowerCase().includes('incorrect')
      ) {
        setError(
          `❌ Error de inicio de sesión\n\n❌ Credenciales Incorrectas\n\nEl email o contraseña son incorrectos.\n\n🔧 Verifica tus datos e intenta nuevamente\n\n🔧 Si el problema persiste:\n• Recarga la página\n• Verifica tu conexión\n• Contacta al soporte técnico`
        );
      } else {
      setError(err?.message || 'Error al iniciar sesión');
      setShouldRedirectAfterLogin(false);
      }
    } finally {
      setLoading(false);
    }
  };
  const [email, setEmail] = useState('soporte@sistemax.com.py');
  const [password, setPassword] = useState('Armagedon123');
  const [loading, setLoading] = useState(false);
  const demoLoading = false;
  const [socialLoading, setSocialLoading] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  // ...existing code...
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [isCheckingConnection, setIsCheckingConnection] = useState(false);
  const [shouldRedirectAfterLogin, setShouldRedirectAfterLogin] = useState(false);

  const {
    signIn,
    signInWithGoogle,
    signInWithFacebook,
    signInWithInstagram,
    user,
  } = useAuth();
  const navigate = useNavigate();

  const handleSocialLogin = async (providerName, providerFn) => {
    setSocialLoading(providerName);
    setError('');
    setShouldRedirectAfterLogin(false);
    try {
      const result = await providerFn();
      const redirectUrl = result?.data?.url;
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
      setShouldRedirectAfterLogin(true);
    } catch (err) {
      const message =
        err?.message ||
        `No se pudo iniciar sesión con ${providerName}. Intenta nuevamente o usa tus credenciales.`;
      setError(message);
      setShouldRedirectAfterLogin(false);
    } finally {
      setSocialLoading('');
    }
  };

  // Redirect only after an explicit login attempt succeeds
  useEffect(() => {
    if (shouldRedirectAfterLogin && user) {
      navigate('/main-launchpad');
    }
  }, [shouldRedirectAfterLogin, user, navigate]);

  // Enhanced connection status checker
  const checkConnectionStatus = async (showLoading = true) => {
    if (showLoading) setIsCheckingConnection(true);

    try {
      const status = await validateSupabaseConnection(2, 8000);
      setConnectionStatus(status);

      if (!status?.connected) {
        const enhancedError = `🚫 Problema de Conexión Detectado\n\n`;
        const suggestion = status?.suggestion || 'Verifica tu proyecto Supabase';
        setError(
          `${enhancedError}${status?.error || 'Conexión no disponible'}\n\n💡 ${suggestion}`
        );
      } else {
        setError(''); // Clear errors if connection is restored
      }
    } catch (err) {
      setConnectionStatus({ connected: false, error: err.message });
      setError(`🚫 Error de conexión: ${err.message}`);
    } finally {
      setIsCheckingConnection(false);
    }
  };

  const handleRetryConnection = () => {
    checkConnectionStatus(true);
  };

  // ...existing code...

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Dynamic Background with Big Sur-style gradient */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400"
        style={{
          background: `
            radial-gradient(ellipse at top, rgba(59, 130, 246, 0.8) 0%, transparent 70%),
            radial-gradient(ellipse at bottom right, rgba(168, 85, 247, 0.6) 0%, transparent 70%),
            radial-gradient(ellipse at bottom left, rgba(236, 72, 153, 0.5) 0%, transparent 70%),
            linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)
          `,
        }}
      />
      {/* Blur overlay */}
      <div className="absolute inset-0 backdrop-blur-sm bg-black/10" />

      {/* Main login container */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Company Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-32 h-32 flex items-center justify-center">
              <div className="relative w-full h-full flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/30 p-6">
                <img
                  src={import.meta.env?.VITE_COMPANY_LOGO_URL || '/assets/images/company-logo.png'}
                  alt="Logotipo de la empresa"
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div
                  className="hidden flex-col items-center justify-center text-center"
                  style={{ display: 'none' }}
                >
                  <div className="text-2xl font-bold text-gray-800 mb-1">
                    {import.meta.env?.VITE_COMPANY_NAME || 'SIFEN'}
                  </div>
                  <div className="text-xs text-gray-600 font-medium">Facturación Electrónica</div>
                </div>
              </div>
            </div>
          </div>

          {/* Login form container */}
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-8 mx-auto">
            {/* Enhanced Connection Status Indicator */}
            {connectionStatus && !connectionStatus?.connected && (
              <div className="mb-4 p-3 bg-orange-500/20 backdrop-blur-sm border border-orange-300/30 text-orange-100 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-2 text-orange-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                    <span className="text-sm font-medium">Estado de Conexión: No Disponible</span>
                  </div>
                  <button
                    onClick={handleRetryConnection}
                    disabled={isCheckingConnection}
                    className="px-2 py-1 bg-orange-600/50 hover:bg-orange-600/70 rounded text-xs transition-colors disabled:opacity-50"
                  >
                    {isCheckingConnection ? '🔄' : '🔄 Reintentar'}
                  </button>
                </div>
              </div>
            )}

            {connectionStatus?.connected && (
              <div className="mb-4 p-2 bg-green-500/20 backdrop-blur-sm border border-green-300/30 text-green-100 rounded-xl">
                <div className="flex items-center text-sm">
                  <svg
                    className="w-4 h-4 mr-2 text-green-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Conexión con Supabase: Activa
                </div>
              </div>
            )}

            {/* Enhanced Error Display with actionable solutions */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/20 backdrop-blur-sm border border-red-300/30 text-red-100 rounded-xl">
                <div className="text-center">
                  <div className="whitespace-pre-line text-sm font-medium">{error}</div>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e?.target?.value)}
                  placeholder="Correo electrónico"
                  required
                  className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder-white/60 rounded-xl h-12 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-white/20 transition-all duration-200"
                />
              </div>

              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e?.target?.value)}
                  placeholder="Contraseña"
                  required
                  className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder-white/60 rounded-xl h-12 focus:border-blue-400 focus:ring-blue-400/50 focus:bg-white/20 transition-all duration-200 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white/90 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showPassword ? (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    ) : (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    )}
                  </svg>
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading || demoLoading}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl h-12 shadow-lg transition-all duration-200 transform hover:scale-[1.02] focus:scale-[0.98] border-0"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Iniciando Sesión...
                  </div>
                ) : (
                  'Iniciar Sesión'
                )}
              </Button>
            </form>

            {/* Social Login Divider */}
            <div className="my-3 flex items-center"></div>
            {/* Social Login Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
              {/* Google Login */}
              <Button
                onClick={() => handleSocialLogin('Google', signInWithGoogle)}
                disabled={socialLoading !== '' || demoLoading}
                className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl h-12 shadow-lg transition-all duration-200 transform hover:scale-[1.02] focus:scale-[0.98] border-0 flex items-center justify-center px-3"
              >
                {socialLoading === 'Google' ? (
                  <svg
                    className="animate-spin h-5 w-5 text-gray-700"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                ) : (
                  <>
                    <svg className="w-5 h-5 sm:mr-2" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span className="hidden sm:inline">Google</span>
                  </>
                )}
              </Button>

              {/* Facebook Login */}
              <Button
                onClick={() => handleSocialLogin('Facebook', signInWithFacebook)}
                disabled={socialLoading !== '' || demoLoading}
                className="flex-1 bg-[#1877F2] hover:bg-[#166FE5] text-white font-medium rounded-xl h-12 shadow-lg transition-all duration-200 transform hover:scale-[1.02] focus:scale-[0.98] border-0 flex items-center justify-center px-3"
              >
                {socialLoading === 'Facebook' ? (
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                ) : (
                  <>
                    <svg className="w-5 h-5 sm:mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <span className="hidden sm:inline">Facebook</span>
                  </>
                )}
              </Button>

              {/* Instagram Login */}
              <Button
                onClick={() => handleSocialLogin('Instagram', signInWithInstagram)}
                disabled={socialLoading !== '' || demoLoading}
                className="flex-1 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] hover:from-[#7231A3] hover:via-[#E61A1A] hover:to-[#E66A2F] text-white font-medium rounded-xl h-12 shadow-lg transition-all duration-200 transform hover:scale-[1.02] focus:scale-[0.98] border-0 flex items-center justify-center px-3"
              >
                {socialLoading === 'Instagram' ? (
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                ) : (
                  <>
                    <svg className="w-5 h-5 sm:mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    <span className="hidden sm:inline">Instagram</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Footer y cierre de contenedor principal */}
          <>
            <div className="text-center mt-8">
              <p className="text-white/60 text-sm">
                {import.meta.env?.VITE_COMPANY_NAME || 'SIFEN'} Electronic Invoicing Platform
              </p>
            </div>
          </>
        </div>
      </div>

      {/* Floating particles effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Partículas flotantes animadas */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
            }}
          >
            <div className="w-2 h-2 bg-white/20 rounded-full blur-sm" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MacOSLogin;
