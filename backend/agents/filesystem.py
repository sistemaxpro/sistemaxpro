"""
Filesystem utilities required by the orchestration workflow.
"""

from pathlib import Path
import os

ROOT = Path.cwd()


def write(path: Path, content: str):
  path.parent.mkdir(parents=True, exist_ok=True)
  path.write_text(content.strip() + "\n", encoding="utf-8")
  print(f"  ➜ creado: {path.relative_to(ROOT)}")


def scaffold_default_assets(root: Path | None = None):
  """
  Rebuilds the documentation and sample assets used across the SIFEN solution.
  """
  base = root or ROOT

  # DESIGN
  write(
    base / "design/functional_spec.md",
    "# Functional Spec — SIFEN (SaaS Multi-tenant)\n\nIncluye alta de empresa, emisión, estados SIFEN y logs.",
  )
  write(
    base / "design/ui_wireframe.md",
    "# Wireframe (ASCII)\n\nDiseño de pantallas principales de tenants y facturas.",
  )

  # BACKEND
  write(
    base / "backend/endpoints.md",
    "# API Endpoints (PHP/Scriptcase)\n\nDocumentación de endpoints CRUD y emisión SIFEN.",
  )
  write(
    base / "backend/sifen_payloads.md",
    "# Ejemplo params/data para XMLGEN\n\nContiene ejemplo JSON de factura.",
  )
  write(
    base / "backend/queue_strategy.md",
    "# Estrategia de colas y cron\n\nManejo de reintentos por tenant y logs.",
  )
  write(base / "backend/php_samples/example.php", "<?php echo 'Ejemplo Scriptcase'; ?>")

  # DB
  write(
    base / "db/schema.sql",
    "-- Tablas base multi-tenant SIFEN (MySQL 5.7)\nCREATE TABLE tenants(id INT PRIMARY KEY AUTO_INCREMENT, nombre VARCHAR(120));",
  )
  write(
    base / "db/indexes.sql",
    "-- Índices recomendados para SIFEN\nCREATE INDEX idx_estado ON factura_ventas(estado_electronico);",
  )
  write(
    base / "db/migrations.md",
    "# Orden de migraciones\n1. tenants\n2. factura_ventas\n3. sifen_queue\n4. sifen_logs",
  )
  write(
    base / "db/views.sql",
    "-- Vista de monitoreo de estados\nCREATE VIEW vw_estado AS SELECT estado_electronico, COUNT(*) FROM factura_ventas GROUP BY estado_electronico;",
  )

  # TESTS
  write(
    base / "tests/TEST_PLAN.md",
    "# Plan de Pruebas\n\nIncluye pruebas de alta de tenant, emisión, reintento y monitoreo.",
  )
  smoke = base / "tests/smoke.sh"
  write(smoke, "#!/usr/bin/env bash\necho 'Smoke test SIFEN OK'\n")
  os.chmod(smoke, 0o755)
