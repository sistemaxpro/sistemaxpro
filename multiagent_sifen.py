#!/usr/bin/env python3
"""
CLI runner for the Sistemax + SIFEN multi-agent workflow.
"""

import asyncio
from pathlib import Path

from backend.agents import (
    MockMCPServer,
    SIFEN_DEFAULT_TASK_LIST,
    run_sifen_workflow,
    scaffold_default_assets,
)


# -----------------------------
# MAIN
# -----------------------------
async def main():
    async with MockMCPServer(name="Mock GPT-4o Codex") as codex_mcp_server:
        result = await run_sifen_workflow(
            task_list=SIFEN_DEFAULT_TASK_LIST,
            max_turns=20,
            mcp_servers=[codex_mcp_server],
            model="gpt-4o",
        )
        print("\n=== RESULTADO FINAL ===\n")
        print(result.final_output)
        print("\n==> creando estructura y archivos del proyecto...\n")
        scaffold_default_assets(Path.cwd())
        print(
            "\n✓ listo. abrí estas rutas en VSCode:\n"
            "  - design/\n"
            "  - backend/\n"
            "  - db/\n"
            "  - tests/\n"
        )


# -----------------------------
# ENTRYPOINT
# -----------------------------
if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nInterrumpido por el usuario.")
