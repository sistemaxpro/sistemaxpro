import React, { forwardRef, useEffect } from 'react';

const LaunchpadSearch = forwardRef(({ 
  show, 
  searchTerm, 
  setSearchTerm, 
  onClose, 
  filteredApps, 
  onAppClick 
}, ref) => {
  
  // Handle keyboard navigation within search
  useEffect(() => {
    if (!show) return;

    const handleKeyDown = (e) => {
      // Handle Enter key to select first result
      if (e?.key === 'Enter' && filteredApps?.length > 0) {
        e?.preventDefault();
        onAppClick(filteredApps?.[0]);
        onClose();
      }
      
      // Handle Escape key
      if (e?.key === 'Escape') {
        e?.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [show, filteredApps, onAppClick, onClose]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16">
      {/* Enhanced Search Overlay Background with Big Sur spotlight effect */}
      <div 
        className="absolute inset-0 backdrop-blur-md transition-all duration-300"
        onClick={onClose}
        style={{
          background: `
            radial-gradient(circle at 50% 40%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(168, 85, 247, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 20% 80%, rgba(236, 72, 153, 0.1) 0%, transparent 50%),
            rgba(0, 0, 0, 0.6)
          `
        }}
      />
      {/* Enhanced Search Container with Big Sur styling */}
      <div className="relative z-10 w-full max-w-2xl mx-4">
        {/* Search Input Container */}
        <div className="backdrop-blur-2xl bg-white/10 rounded-2xl border border-white/30 shadow-2xl overflow-hidden">
          {/* Search Input Section */}
          <div className="flex items-center p-6">
            {/* Enhanced Search Icon with glow */}
            <div className="mr-4 text-white/70">
              <div className="relative">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {/* Icon glow effect */}
                <div className="absolute inset-0 blur-sm opacity-50">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            {/* Enhanced Input Field */}
            <input
              ref={ref}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e?.target?.value)}
              placeholder="Buscar aplicaciones..."
              className="flex-1 bg-transparent text-white text-xl placeholder-white/50 outline-none font-light"
              style={{
                textShadow: '0 0 10px rgba(255, 255, 255, 0.3)'
              }}
            />
            
            {/* Enhanced Close Button */}
            <button
              onClick={onClose}
              className="ml-4 text-white/60 hover:text-white/90 transition-all duration-200 p-1 rounded-full hover:bg-white/10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Enhanced Search Results */}
          {searchTerm && (
            <div className="border-t border-white/20 max-h-96 overflow-y-auto">
              {filteredApps?.length > 0 ? (
                <div className="p-4">
                  <div className="grid gap-2">
                    {filteredApps?.map((app, index) => (
                      <div
                        key={app?.id}
                        className={`flex items-center p-3 rounded-xl hover:bg-white/10 cursor-pointer transition-all duration-200 group relative overflow-hidden ${
                          index === 0 ? 'bg-white/5 ring-1 ring-white/20' : ''
                        }`}
                        onClick={() => {
                          onAppClick(app);
                          onClose();
                        }}
                      >
                        {/* Enhanced spotlight effect on hover */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10">
                          <div 
                            className="absolute inset-0 rounded-xl"
                            style={{
                              background: `
                                radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.2) 0%, transparent 50%),
                                radial-gradient(circle at 80% 50%, rgba(168, 85, 247, 0.2) 0%, transparent 50%),
                                linear-gradient(90deg, rgba(59, 130, 246, 0.1), rgba(168, 85, 247, 0.1))
                              `
                            }}
                          />
                        </div>

                        {/* Enhanced App Icon with glow */}
                        <div className={`
                          w-12 h-12 rounded-2xl bg-gradient-to-br ${app?.color}
                          flex items-center justify-center mr-4 relative
                          shadow-lg group-hover:shadow-xl transition-all duration-300
                          group-hover:scale-105
                        `}>
                          <span className="text-xl relative z-10">{app?.icon}</span>
                          
                          {/* Icon glow effect */}
                          <div 
                            className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-lg"
                            style={{
                              background: `linear-gradient(135deg, ${app?.color?.replace('from-', '')?.replace('to-', '')?.split(' ')?.[0]}, ${app?.color?.replace('from-', '')?.replace('to-', '')?.split(' ')?.[1]})`
                            }}
                          />
                        </div>
                        
                        {/* Enhanced App Info */}
                        <div className="flex-1 relative z-10">
                          <h3 className="text-white font-medium group-hover:text-white transition-colors">
                            {app?.name}
                          </h3>
                          <p className="text-white/60 text-sm group-hover:text-white/80 transition-colors">
                            {app?.description}
                          </p>
                        </div>
                        
                        {/* Enhanced Arrow Icon */}
                        <div className="text-white/40 group-hover:text-white/70 transition-all duration-200 group-hover:translate-x-1">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>

                        {/* First result indicator */}
                        {index === 0 && (
                          <div className="absolute top-2 right-2 opacity-60">
                            <span className="text-xs text-white/60 font-mono">⏎</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <div className="text-white/40 mb-2">
                    <div className="relative inline-block">
                      <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      {/* Search icon glow */}
                      <div className="absolute inset-0 blur-lg opacity-30">
                        <svg className="w-12 h-12 mx-auto text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <p className="text-white/60 font-medium">No se encontraron aplicaciones</p>
                  <p className="text-white/40 text-sm mt-1">Intenta buscar con palabras clave diferentes</p>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Enhanced Search Tips */}
        <div className="mt-4 text-center space-y-2">
          <p className="text-white/50 text-sm">
            Presiona <span className="px-2 py-1 bg-white/10 rounded border border-white/20 text-white/70 font-mono text-xs">⏎ Enter</span> para abrir el primer resultado
            {' • '}
            <span className="px-2 py-1 bg-white/10 rounded border border-white/20 text-white/70 font-mono text-xs">Esc</span> para cerrar
          </p>
          <div className="flex justify-center space-x-4 text-xs text-white/40">
            <span><span className="font-mono bg-white/5 px-1 rounded">⌘ Espacio</span> o <span className="font-mono bg-white/5 px-1 rounded">Espacio</span> para abrir</span>
            <span><span className="font-mono bg-white/5 px-1 rounded">F3</span> alternativa</span>
          </div>
        </div>

        {/* Big Sur-style ambient light effect */}
        <div className="absolute -inset-4 -z-10">
          <div 
            className="absolute inset-0 rounded-3xl opacity-20 blur-2xl"
            style={{
              background: `
                radial-gradient(circle at 30% 20%, rgba(59, 130, 246, 0.3) 0%, transparent 50%),
                radial-gradient(circle at 70% 80%, rgba(168, 85, 247, 0.3) 0%, transparent 50%)
              `
            }}
          />
        </div>
      </div>
    </div>
  );
});

LaunchpadSearch.displayName = 'LaunchpadSearch';

export default LaunchpadSearch;
