"""
HTTP views for the Starlette API.
"""

from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette import status

from .container import orchestrator_service


async def health_check(request: Request):
  return JSONResponse({"status": "ok"})


async def list_jobs(request: Request):
  jobs = await orchestrator_service.list_jobs()
  return JSONResponse({"jobs": jobs})


async def create_job(request: Request):
  payload = await request.json()
  job = await orchestrator_service.create_job(payload or {})
  return JSONResponse(job, status_code=status.HTTP_202_ACCEPTED)
