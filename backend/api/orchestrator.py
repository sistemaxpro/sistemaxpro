"""
Domain service coordinating multi-agent executions and persisting job state.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional
import uuid

from backend.agents import (
  MockMCPServer,
  run_sifen_workflow,
  scaffold_default_assets,
)


def _utc_now() -> str:
  return datetime.now(timezone.utc).isoformat()


@dataclass
class AgentJob:
  id: str
  tenant: str
  status: str = "queued"
  created_at: str = field(default_factory=_utc_now)
  started_at: Optional[str] = None
  completed_at: Optional[str] = None
  last_update: Optional[str] = None
  title: Optional[str] = None
  description: Optional[str] = None
  metadata: Dict[str, Any] = field(default_factory=dict)
  steps: List[Dict[str, Any]] = field(default_factory=list)
  events: List[Dict[str, Any]] = field(default_factory=list)
  metrics: Dict[str, Any] = field(default_factory=dict)


class InMemoryAgentRepository:
  """
  Simple in-memory repository used as default storage.
  Replace with Supabase integration in production.
  """

  def __init__(self):
    self._jobs: Dict[str, AgentJob] = {}
    self._lock = asyncio.Lock()

  async def list_jobs(self) -> List[AgentJob]:
    async with self._lock:
      return list(self._jobs.values())

  async def get_job(self, job_id: str) -> Optional[AgentJob]:
    async with self._lock:
      return self._jobs.get(job_id)

  async def save_job(self, job: AgentJob):
    async with self._lock:
      self._jobs[job.id] = job


class AgentOrchestratorService:
  """
  Handles job lifecycle, background execution and state updates.
  """

  def __init__(self, repository: InMemoryAgentRepository):
    self._repository = repository
    self._tasks: Dict[str, asyncio.Task] = {}
    self._task_lock = asyncio.Lock()

  async def start(self):
    # Placeholder for real startup (e.g., Supabase connections)
    return

  async def stop(self):
    async with self._task_lock:
      for task in self._tasks.values():
        task.cancel()
      self._tasks.clear()

  async def list_jobs(self) -> List[Dict[str, Any]]:
    jobs = await self._repository.list_jobs()
    return [self._serialize_job(job) for job in sorted(jobs, key=lambda j: j.created_at, reverse=True)]

  async def create_job(self, payload: Dict[str, Any]) -> Dict[str, Any]:
    job_id = payload.get("job_id") or str(uuid.uuid4())
    tenant = payload.get("tenant") or "Tenant Demo"
    description = payload.get("description") or "Documentación y pipeline SIFEN"

    job = AgentJob(
      id=job_id,
      tenant=tenant,
      status="queued",
      title=payload.get("title") or f"Orquestación SIFEN · {tenant}",
      description=description,
      metadata={
        "initiated_by": payload.get("initiated_by"),
        "source": payload.get("source") or "api",
      },
      steps=[
        {"id": "project_manager", "role": "project_manager", "status": "queued", "summary": None},
        {"id": "data_engineer", "role": "data_engineer", "status": "queued", "summary": None},
        {"id": "payload_generator", "role": "payload_generator", "status": "queued", "summary": None},
        {"id": "validator", "role": "validator", "status": "queued", "summary": None},
      ],
      events=[],
    )

    await self._repository.save_job(job)

    async with self._task_lock:
      task = asyncio.create_task(self._execute_job(job.id, payload))
      self._tasks[job.id] = task

    return self._serialize_job(job)

  async def _execute_job(self, job_id: str, payload: Dict[str, Any]):
    job = await self._repository.get_job(job_id)
    if not job:
      return

    job.status = "in_progress"
    job.started_at = _utc_now()
    job.last_update = job.started_at
    job.events.append({
      "id": str(uuid.uuid4()),
      "role": "project_manager",
      "at": datetime.now(timezone.utc).strftime("%H:%M"),
      "message": "Orquestación iniciada por el Gestor de Proyecto.",
    })
    await self._repository.save_job(job)

    try:
      # Use mock MCP to match local execution
      async with MockMCPServer(name="Mock Codex") as codex_mcp_server:
        await self._update_step(job, "project_manager", "running", "Brief inicial y coordinación.")
        await self._update_step(job, "project_manager", "completed", "Entregables y handoffs definidos.")

        await self._update_step(job, "data_engineer", "running", "Preparando esquema Supabase.")
        result = await run_sifen_workflow(
          max_turns=payload.get("max_turns", 20),
          mcp_servers=[codex_mcp_server],
          enable_web_search=False,
        )
        await self._update_step(job, "data_engineer", "completed", "Migraciones y vistas listas.")

        await self._update_step(job, "payload_generator", "running", "Construyendo XML DE + CDC.")
        await self._update_step(job, "payload_generator", "completed", "Payload XML generado (mock).")
        await self._update_step(job, "validator", "running", "Ejecutando validaciones SET.")
        await self._update_step(job, "validator", "completed", "Validaciones SET simuladas.")

        if payload.get("scaffold_assets"):
          scaffold_default_assets(Path(payload.get("output_dir", ".")))

        job.status = "completed"
        job.completed_at = _utc_now()
        job.last_update = job.completed_at
        usage_raw = getattr(result, "token_usage", None) or getattr(result, "usage", None)
        if isinstance(usage_raw, dict):
          usage = usage_raw.get("total_tokens") or usage_raw.get("output_tokens") or usage_raw.get("completion_tokens")
        else:
          usage = usage_raw
        job.metrics = {
          "totalDuration": "approx",
          "tokensUsed": usage,
          "retries": 0,
        }
        job.events.append({
          "id": str(uuid.uuid4()),
          "role": "validator",
          "at": datetime.now(timezone.utc).strftime("%H:%M"),
          "message": "Orquestación completada sin errores críticos.",
        })
        await self._repository.save_job(job)
    except Exception as exc:
      job.status = "failed"
      job.last_update = _utc_now()
      job.events.append({
        "id": str(uuid.uuid4()),
        "role": "project_manager",
        "at": datetime.now(timezone.utc).strftime("%H:%M"),
        "message": f"Fallo en orquestación: {exc}",
      })
      await self._repository.save_job(job)
    finally:
      async with self._task_lock:
        self._tasks.pop(job_id, None)

  async def _update_step(self, job: AgentJob, role: str, status: str, summary: Optional[str] = None):
    for step in job.steps:
      if step["role"] == role:
        step["status"] = status
        if summary:
          step["summary"] = summary
        break
    job.last_update = _utc_now()
    if summary:
      job.events.append({
        "id": str(uuid.uuid4()),
        "role": role,
        "at": datetime.now(timezone.utc).strftime("%H:%M"),
        "message": summary,
      })
    await self._repository.save_job(job)

  def _serialize_job(self, job: AgentJob) -> Dict[str, Any]:
    return {
      "id": job.id,
      "tenant": job.tenant,
      "status": job.status,
      "createdAt": job.created_at,
      "startedAt": job.started_at,
      "completedAt": job.completed_at,
      "lastUpdate": job.last_update,
      "title": job.title,
      "description": job.description,
      "metadata": job.metadata,
      "steps": job.steps,
      "events": job.events,
      "metrics": job.metrics,
    }
