"""
Mock MCP server used to run the multi-agent flow without Codex connectivity.
"""


class MockMCPServer:
  def __init__(self, name="Mock Codex"):
    self.name = name

  async def __aenter__(self):
    print(f"[MockMCPServer] {self.name} iniciado en modo simulado.")
    return self

  async def __aexit__(self, exc_type, exc_val, exc_tb):
    print(f"[MockMCPServer] {self.name} finalizado.")
    return False

  async def list_tools(self, run_context=None, agent=None):
    return []

  async def call_tool(self, name, arguments=None, run_context=None, agent=None):
    print(f"[MockMCPServer] call_tool('{name}') ignorado (mock).")
    return None
