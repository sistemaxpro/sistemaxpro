"""
Starlette application exposing the multi-agent orchestration API.
"""

from starlette.applications import Starlette
from starlette.middleware.cors import CORSMiddleware
from starlette.routing import Route

from .views import health_check, list_jobs, create_job
from .container import orchestrator_service


routes = [
  Route("/health", health_check, methods=["GET"]),
  Route("/agent-jobs", list_jobs, methods=["GET"]),
  Route("/agent-tasks", create_job, methods=["POST"]),
]


app = Starlette(routes=routes)

# Allow SPA (Vite) to call the backend during local development
app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_methods=["*"],
  allow_headers=["*"],
)


@app.on_event("startup")
async def _startup():
  await orchestrator_service.start()


@app.on_event("shutdown")
async def _shutdown():
  await orchestrator_service.stop()
