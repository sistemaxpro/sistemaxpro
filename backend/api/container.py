"""
Minimal inversion-of-control container for API dependencies.
"""

from .orchestrator import AgentOrchestratorService, InMemoryAgentRepository


repository = InMemoryAgentRepository()
orchestrator_service = AgentOrchestratorService(repository=repository)

__all__ = ["orchestrator_service"]
