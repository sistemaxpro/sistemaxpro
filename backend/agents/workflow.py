"""
Factories and helpers to run the Sistemax + SIFEN multi-agent workflow.
"""

from __future__ import annotations

import os
from typing import Iterable, Sequence

from dotenv import load_dotenv

from agents import (
  Agent,
  Runner,
  WebSearchTool,
  set_default_openai_api,
  set_default_openai_key,
)
from agents.extensions.handoff_prompt import RECOMMENDED_PROMPT_PREFIX

SIFEN_DEFAULT_TASK_LIST = """
Goal: Documentar y estructurar un sistema multi-tenant con facturación electrónica SIFEN (Paraguay).

Roles:
- Designer → /design
- Backend → /backend
- Data → /db
- Tester → /tests
"""


def _ensure_openai_configuration(api_key: str | None = None):
  load_dotenv(override=True)
  resolved_key = api_key or os.getenv("OPENAI_API_KEY")
  if not resolved_key:
    raise RuntimeError("OPENAI_API_KEY no está configurada para la orquestación SIFEN.")

  set_default_openai_key(resolved_key)
  set_default_openai_api("responses")


def build_sifen_agent_network(
  *,
  model: str = "gpt-4o",
  mcp_servers: Sequence[object] | None = None,
  enable_web_search: bool = True,
) -> dict[str, Agent]:
  """
  Creates the agent graph (Project Manager + specialized roles).
  """
  shared_mcp = list(mcp_servers or [])
  shared_tools: Iterable[object] = [WebSearchTool()] if enable_web_search else []

  designer = Agent(
    name="Designer",
    instructions=(
      f"""{RECOMMENDED_PROMPT_PREFIX}"""
      "You are the Designer. Deliver functional_spec.md and ui_wireframe.md."
    ),
    model=model,
    tools=list(shared_tools),
    mcp_servers=shared_mcp,
  )

  backend = Agent(
    name="Backend_Developer",
    instructions=(
      f"""{RECOMMENDED_PROMPT_PREFIX}"""
      "You are the Backend Developer. Deliver endpoints.md, sifen_payloads.md, queue_strategy.md, php_samples/*."
    ),
    model=model,
    mcp_servers=shared_mcp,
  )

  data = Agent(
    name="Data_DB_Engineer",
    instructions=(
      f"""{RECOMMENDED_PROMPT_PREFIX}"""
      "You are the DB Engineer. Deliver schema.sql, indexes.sql, migrations.md, views.sql."
    ),
    model=model,
    mcp_servers=shared_mcp,
  )

  tester = Agent(
    name="Tester",
    instructions=(
      f"""{RECOMMENDED_PROMPT_PREFIX}"""
      "You are the Tester. Deliver TEST_PLAN.md and smoke.sh."
    ),
    model=model,
    mcp_servers=shared_mcp,
  )

  project_manager = Agent(
    name="Project_Manager",
    instructions=(
      f"""{RECOMMENDED_PROMPT_PREFIX}"""
      "You are the Project Manager. Coordinate Designer → Backend → Data → Tester."
    ),
    model=model,
    handoffs=[designer, backend, data, tester],
    mcp_servers=shared_mcp,
  )

  # Cross references for collaboration loops
  designer.handoffs = [project_manager]
  backend.handoffs = [project_manager]
  data.handoffs = [project_manager]
  tester.handoffs = [project_manager]

  return {
    "project_manager": project_manager,
    "designer": designer,
    "backend": backend,
    "data_engineer": data,
    "tester": tester,
  }


async def run_sifen_workflow(
  *,
  task_list: str | None = None,
  max_turns: int = 20,
  api_key: str | None = None,
  mcp_servers: Sequence[object] | None = None,
  enable_web_search: bool = True,
  model: str = "gpt-4o",
) -> Runner.Result:
  """
  Executes the standard multi-role flow and returns the Runner result.
  """
  _ensure_openai_configuration(api_key)

  agents = build_sifen_agent_network(
    model=model,
    mcp_servers=mcp_servers,
    enable_web_search=enable_web_search,
  )

  project_manager = agents["project_manager"]

  return await Runner.run(
    project_manager,
    task_list or SIFEN_DEFAULT_TASK_LIST,
    max_turns=max_turns,
  )
