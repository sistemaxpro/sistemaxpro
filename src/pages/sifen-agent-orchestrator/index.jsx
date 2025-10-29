import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ClipboardList,
  Database,
  FileCode,
  ShieldCheck,
  TimerReset,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { useAuth } from '../../hooks/useAuth';
import agentOrchestratorService from '../../services/agentOrchestratorService';

const ROLE_CONFIG = [
  {
    id: 'project_manager',
    title: 'Gestor de Proyecto',
    description: 'Define alcance y coordina handoffs entre roles.',
    icon: ClipboardList,
    accent: 'from-blue-500 to-indigo-500',
  },
  {
    id: 'data_engineer',
    title: 'Ingeniero de Datos',
    description: 'Prepara estructuras Supabase y artefactos SQL.',
    icon: Database,
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'payload_generator',
    title: 'Generador de Payload SIFEN',
    description: 'Construye XML, CDC y adjuntos firmados.',
    icon: FileCode,
    accent: 'from-violet-500 to-purple-500',
  },
  {
    id: 'validator',
    title: 'Validador',
    description: 'Ejecución de checks SET, tokens y reportes finales.',
    icon: ShieldCheck,
    accent: 'from-amber-500 to-orange-500',
  },
];

const FALLBACK_JOBS = [
  {
    id: 'demo-job-20250213',
    tenant: 'Matrix Logistics',
    status: 'in_progress',
    createdAt: '2025-02-13T13:05:00Z',
    startedAt: '2025-02-13T13:06:00Z',
    lastUpdate: '2025-02-13T13:12:00Z',
    metrics: {
      totalDuration: '6m',
      tokensUsed: 1843,
      retries: 1,
    },
    steps: [
      {
        id: 'pm',
        role: 'project_manager',
        status: 'completed',
        summary: 'Alcance validado y brief enviado.',
        duration: '90s',
      },
      {
        id: 'data',
        role: 'data_engineer',
        status: 'completed',
        summary: 'Migración Supabase multi-tenant aplicada.',
        duration: '2m',
      },
      {
        id: 'payload',
        role: 'payload_generator',
        status: 'running',
        summary: 'Generando XML DE + QR + PDF kit.',
        duration: '—',
      },
      {
        id: 'validator',
        role: 'validator',
        status: 'queued',
        summary: 'Validaciones SET y firma digital pendientes.',
        duration: '—',
      },
    ],
    events: [
      {
        id: 'evt-1',
        role: 'project_manager',
        at: '13:06',
        message: 'Check-list de requerimientos cerrado.',
      },
      {
        id: 'evt-2',
        role: 'data_engineer',
        at: '13:08',
        message: 'Tablas agent_jobs y agent_steps creadas.',
      },
      {
        id: 'evt-3',
        role: 'payload_generator',
        at: '13:11',
        message: 'CDC generado y enviado a etapa de firma.',
      },
    ],
  },
];

const STATUS_BADGE = {
  completed: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  in_progress: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
  running: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
  queued: 'text-slate-300 bg-slate-500/10 border-slate-500/20',
  pending: 'text-slate-300 bg-slate-500/10 border-slate-500/20',
  failed: 'text-rose-300 bg-rose-500/10 border-rose-500/20',
};

const formatStatus = (status) => {
  switch (status) {
    case 'in_progress':
      return 'En progreso';
    case 'running':
      return 'Ejecutando';
    case 'completed':
      return 'Completado';
    case 'queued':
      return 'En cola';
    case 'failed':
      return 'Fallido';
    default:
      return status;
  }
};

const RoleCard = ({ roleId, status, summary }) => {
  const role = ROLE_CONFIG.find((item) => item.id === roleId) || ROLE_CONFIG[0];
  const Icon = role.icon;

  return (
    <div className="relative rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-xl transition-all hover:border-white/30 hover:bg-white/10">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${role.accent} text-white shadow-lg shadow-black/10`}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-white">{role.title}</h3>
          <p className="text-sm text-white/70">{role.description}</p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${STATUS_BADGE[status] ?? STATUS_BADGE.pending}`}
        >
          {formatStatus(status)}
        </span>
      </div>
      {summary && <p className="mt-4 text-sm text-white/80">{summary}</p>}
    </div>
  );
};

const SifenAgentOrchestrator = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const refreshTimeoutRef = useRef(null);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const incoming = await agentOrchestratorService.listJobs();
      setJobs(incoming);
      setSelectedJobId(incoming?.[0]?.id || null);
    } catch (err) {
      console.warn('[SifenAgentOrchestrator] fetch fallback:', err?.message);
      setJobs((prev) => {
        if (prev && prev.length > 0) {
          return prev;
        }
        return FALLBACK_JOBS;
      });
      setSelectedJobId((prev) => prev || FALLBACK_JOBS[0]?.id);
      setError(
        'No pudimos contactar al orquestador en este momento. Mostramos datos de referencia.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, [loadJobs]);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null,
    [jobs, selectedJobId]
  );

  const handleCreateJob = async () => {
    setIsLoading(true);
    setError('');
    try {
      const job = await agentOrchestratorService.createJob({
        tenant: user?.user_metadata?.company_name || 'Tenant Demo',
        initiated_by: user?.email,
        scaffold_assets: false,
        source: 'frontend',
      });
      setJobs((prev) => [job, ...prev.filter((item) => item.id !== job.id)]);
      setSelectedJobId(job?.id);
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      refreshTimeoutRef.current = setTimeout(() => {
        loadJobs();
        refreshTimeoutRef.current = null;
      }, 2000);
    } catch (err) {
      console.error('[SifenAgentOrchestrator] create job error:', err);
      setError(err?.message || 'No se pudo lanzar la orquestación.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-500/40 via-purple-600/30 to-amber-500/20"
        aria-hidden="true"
      />
      <div className="absolute inset-0 backdrop-blur-[60px] bg-black/40" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-6 py-16">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
              Orquestador IA · SIFEN
            </p>
            <h1 className="mt-2 text-3xl font-semibold lg:text-4xl">
              Controla tu sistema multi-rol sin perder el estilo macOS
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/70">
              Visualiza cómo colaboran el Gestor de Proyecto, Ingeniero de Datos, Generador de
              Payload y Validador para entregar documentos electrónicos listos para SET. Conservamos
              la experiencia Big Sur ya familiar.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={loadJobs}
              className="backdrop-blur border border-white/20 bg-white/10 text-white hover:bg-white/20"
              disabled={isLoading}
            >
              <TimerReset className="mr-2 h-4 w-4" />
              {isLoading ? 'Actualizando…' : 'Actualizar'}
            </Button>
            <Button
              className="bg-white text-slate-900 hover:bg-white/90"
              onClick={handleCreateJob}
            >
              Lanzar nueva orquestación
            </Button>
          </div>
        </header>

        {error && (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/15 p-4 text-sm text-amber-100 backdrop-blur">
            {error}
          </div>
        )}

        <section className="grid gap-6 lg:grid-cols-[320px,1fr]">
          <aside className="space-y-4">
            <Card className="overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl">
              <CardHeader className="border-b border-white/10">
                <CardTitle className="text-lg text-white">Ejecuciones recientes</CardTitle>
                <CardDescription className="text-white/60">
                  Selecciona un job para ver el detalle paso a paso.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 p-5">
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition-all ${
                      job.id === selectedJob?.id
                        ? 'border-white/40 bg-white/15'
                        : 'border-white/10 bg-transparent hover:border-white/25 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{job.tenant}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${STATUS_BADGE[job.status] ?? STATUS_BADGE.pending}`}
                      >
                        {formatStatus(job.status)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/70">
                      Última actualización · {job.lastUpdate ?? '—'}
                    </p>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="border border-white/10 bg-white/5 backdrop-blur-xl">
              <CardHeader className="border-b border-white/10">
                <CardTitle className="text-lg text-white">Roles Coordinados</CardTitle>
                <CardDescription className="text-white/60">
                  Cada rol colabora según el plan y mantiene el estilo visual macOS.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                {ROLE_CONFIG.map((role) => {
                  const isActive = selectedJob?.steps?.some((step) => step.role === role.id);
                  return (
                    <div
                      key={role.id}
                      className={`flex items-start gap-3 rounded-xl border px-4 py-3 transition-all ${
                        isActive
                          ? 'border-white/40 bg-white/15'
                          : 'border-white/10 bg-transparent'
                      }`}
                    >
                      <role.icon className="mt-1 h-5 w-5 text-white/70" />
                      <div>
                        <p className="text-sm font-semibold text-white">{role.title}</p>
                        <p className="text-xs text-white/70">{role.description}</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </aside>

          <div className="space-y-6">
            <Card className="border border-white/10 bg-white/5 backdrop-blur-xl">
              <CardHeader className="border-b border-white/10">
                <CardTitle className="text-lg text-white">
                  Estado general · {selectedJob?.tenant ?? 'Sin selección'}
                </CardTitle>
                <CardDescription className="text-white/60">
                  Métricas y duración registradas por el orquestador Python.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 p-5 md:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/50">Duración</p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {selectedJob?.metrics?.totalDuration ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/50">Tokens usados</p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {selectedJob?.metrics?.tokensUsed ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/50">Reintentos</p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {selectedJob?.metrics?.retries ?? 0}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border border-white/10 bg-white/5 backdrop-blur-xl">
                <CardHeader className="border-b border-white/10">
                  <CardTitle className="text-lg text-white">Roles en ejecución</CardTitle>
                  <CardDescription className="text-white/60">
                    Seguimiento del paso a paso para el job seleccionado.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 p-5">
                  {selectedJob?.steps?.map((step) => (
                    <RoleCard
                      key={step.id}
                      roleId={step.role}
                      status={step.status}
                      summary={step.summary}
                    />
                  )) || (
                    <p className="text-sm text-white/70">
                      Selecciona una ejecución para ver el detalle de roles.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="border border-white/10 bg-white/5 backdrop-blur-xl">
                <CardHeader className="border-b border-white/10">
                  <CardTitle className="text-lg text-white">Timeline colaborativo</CardTitle>
                  <CardDescription className="text-white/60">
                    Eventos emitidos por el backend multi-agente (API Starlette).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 p-5">
                  {selectedJob?.events?.map((event) => (
                    <div
                      key={event.id}
                      className="relative flex gap-4 rounded-xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white/80">
                        {event.at}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {ROLE_CONFIG.find((role) => role.id === event.role)?.title ||
                            event.role}
                        </p>
                        <p className="text-sm text-white/70">{event.message}</p>
                      </div>
                    </div>
                  )) || (
                    <p className="text-sm text-white/70">
                      Cuando se procese una ejecución verás aquí el timeline consolidado.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SifenAgentOrchestrator;
