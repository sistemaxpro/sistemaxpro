"""
Entrypoint to run the Starlette API using `python -m backend.api`.
"""

import os
import uvicorn


def main():
  reload_env = os.getenv("AGENT_API_RELOAD", "1")
  should_reload = reload_env.lower() not in {"0", "false", "no"}
  uvicorn.run(
    "backend.api.app:app",
    host="0.0.0.0",
    port=int(os.getenv("AGENT_API_PORT", "8080")),
    reload=should_reload,
  )


if __name__ == "__main__":
  main()
