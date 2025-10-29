# Backend · Multi-Agente SIFEN

Servicios Python que exponen la orquestación multi-rol vía Starlette y las migraciones de persistencia.

## Requerimientos

- Python 3.11+
- Entorno virtual (`python -m venv venv && source venv/bin/activate`)
- Dependencias definidas en `requirements.txt`

Instala los paquetes:

```bash
pip install -r requirements.txt
```

## Levantar la API

Ejecuta el servidor Starlette (usa Hot Reload por defecto):

```bash
python -m backend.api
```

Variables opcionales:

| Variable            | Descripción                         | Valor por defecto |
|---------------------|-------------------------------------|-------------------|
| `AGENT_API_PORT`    | Puerto HTTP del backend             | `8080`            |
| `AGENT_API_RELOAD`  | `1` para auto-reload en desarrollo  | `1`               |

## Endpoints

- `GET /health` → estado del servicio
- `GET /agent-jobs` → lista los jobs procesados por los agentes
- `POST /agent-tasks` → crea una nueva orquestación con el payload suministrado

El servicio usa por defecto un repositorio en memoria (`InMemoryAgentRepository`). Para entornos productivos sustituye la implementación por una que utilice Supabase/PostgreSQL y las tablas descritas en la migración.

## Migraciones Supabase

El esquema para registrar jobs, steps, eventos, artefactos y métricas se encuentra en:

```
supabase/migrations/20250213230000_multi_agent_orchestration.sql
```

Para aplicarla con la CLI de Supabase:

```bash
# Autenticación (solo la primera vez)
supabase login

# Ejecutar la migración contra tu proyecto
supabase db push

# O bien, apuntar a una base concreta
supabase db execute --file supabase/migrations/20250213230000_multi_agent_orchestration.sql
```

Asegúrate de configurar las políticas RLS apropiadas (`agent_jobs`, `agent_steps`, `agent_events`, `agent_artifacts`, `agent_runtime_metrics`) antes de habilitar el servicio a usuarios finales.

## Integración con Supabase

1. Cambia `InMemoryAgentRepository` por una implementación que lea/escriba usando el SDK de Supabase o consultas SQL.
2. Actualiza el servicio para registrar eventos en tiempo real (ej. broadcasting vía `sse-starlette` o WebSockets).
3. Configura credenciales en variables de entorno (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
