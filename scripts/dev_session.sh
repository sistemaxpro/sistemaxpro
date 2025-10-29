#!/usr/bin/env bash
set -euo pipefail

if ! command -v tmux >/dev/null 2>&1; then
  echo "Error: tmux no está instalado. Instálalo y vuelve a intentar." >&2
  exit 1
fi

SESSION_NAME="${1:-sifen-dev}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VENV_ACTIVATE="$ROOT_DIR/venv/bin/activate"

if tmux has-session -t "$SESSION_NAME" 2>/dev/null; then
  tmux attach -t "$SESSION_NAME"
  exit 0
fi

# Ventana principal para comandos sueltos o editor
tmux new-session -d -s "$SESSION_NAME" -c "$ROOT_DIR" -n "workspace"
tmux send-keys -t "${SESSION_NAME}:workspace" "clear" C-m

# Backend API (Starlette)
tmux new-window -t "$SESSION_NAME":2 -n "backend" -c "$ROOT_DIR/backend"
tmux send-keys -t "${SESSION_NAME}:backend" \
  "if [ -f '$VENV_ACTIVATE' ]; then source '$VENV_ACTIVATE'; fi" C-m \
  "python -m backend.api" C-m

# Frontend Vite (si aplica)
tmux new-window -t "$SESSION_NAME":3 -n "frontend" -c "$ROOT_DIR"
tmux send-keys -t "${SESSION_NAME}:frontend" \
  "if [ -f '$VENV_ACTIVATE' ]; then source '$VENV_ACTIVATE'; fi" C-m \
  "npm run dev" C-m

# Logs/supabase u otras tareas auxiliares
tmux new-window -t "$SESSION_NAME":4 -n "supabase" -c "$ROOT_DIR"
tmux send-keys -t "${SESSION_NAME}:supabase" "clear" C-m

tmux attach -t "$SESSION_NAME"
