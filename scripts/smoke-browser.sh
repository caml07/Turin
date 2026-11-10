#!/usr/bin/env bash
set -euo pipefail

# A real end-to-end browser driver. Opens and closes only the test tab it owns.
if [ "$#" -ne 1 ]; then
  echo "Usage: bash scripts/smoke-browser.sh <terminal-browser-key>" >&2
  echo "Find the key using: terminal-browser ls --all" >&2
  exit 2
fi

repo="$(cd "$(dirname "$0")/.." && pwd)"
cd "$repo"
browser="$1"
port="${TURIN_VERIFY_PORT:-5174}"
if [[ ! "$port" =~ ^[0-9]+$ || "$port" -lt 1024 || "$port" -gt 65535 ]]; then
  echo "TURIN_VERIFY_PORT must be a non-privileged TCP port" >&2
  exit 1
fi
url="http://127.0.0.1:${port}"
evidence="$repo/.verification/evidence/browser-$(date -u '+%Y%m%d-%H%M%S')"
mkdir -p "$evidence"

server_pid=""
tab=""
original_width=""
original_height=""
tb() {
  terminal-browser action --browser "$browser" --tab "$tab" -- "$@"
}
cleanup() {
  if [[ -n "$tab" ]]; then
    if [[ -n "$original_width" && -n "$original_height" ]]; then
      tb set viewport "$original_width" "$original_height" >/dev/null 2>&1 || true
    fi
    tb tab close >/dev/null 2>&1 || true
  fi
  if [[ -n "$server_pid" ]]; then
    kill "$server_pid" >/dev/null 2>&1 || true
    wait "$server_pid" 2>/dev/null || true
  fi
}
trap cleanup EXIT
assert_js() {
  local result
  result="$(tb eval "$1")"
  if [ "$result" != "true" ]; then
    echo "Browser assertion FAILED: $1" >&2
    echo "Observed: $result" >&2
    exit 1
  fi
}

# Keep the verification server alive within this process and own its exact PID.
# A different agent's pnpm-dev session is never relied on or killed.
( cd apps/web && exec ./node_modules/.bin/vite --host 127.0.0.1 --port "$port" --strictPort ) > "$evidence/server.log" 2>&1 &
server_pid="$!"
ready=0
for _ in $(seq 1 60); do
  if ! kill -0 "$server_pid" 2>/dev/null; then
    cat "$evidence/server.log" >&2
    echo "Verification Vite server exited before readiness" >&2
    exit 1
  fi
  if curl --silent --fail --output /dev/null "$url/"; then
    ready=1
    break
  fi
  sleep 0.2
done
if [[ "$ready" -ne 1 ]]; then
  echo "Verification server did not become ready at $url" >&2
  exit 1
fi
node scripts/doctor.mjs "$url"

# A fresh tab isolates browser state from the user's existing tabs.
new_tab_json="$(terminal-browser new-tab --browser "$browser" "$url/")"
tab="$(printf '%s' "$new_tab_json" | node -e 'let s="";process.stdin.on("data",v=>s+=v);process.stdin.on("end",()=>{const x=JSON.parse(s);if(!Number.isInteger(x.openedTab))process.exit(1);process.stdout.write(String(x.openedTab))})')"
dims="$(tb eval "innerWidth + ',' + innerHeight" | tr -d '"')"
IFS=, read -r original_width original_height <<< "$dims"
if [[ ! "$original_width" =~ ^[0-9]+$ || ! "$original_height" =~ ^[0-9]+$ ]]; then
  echo "Cannot read viewport: $dims" >&2
  exit 1
fi
tb wait --fn "!!document.querySelector('.app')" >/dev/null
assert_js "location.origin === '$url' && !!document.querySelector('.app')"

tb click '.mode-switch button:first-child' >/dev/null
tb select 'select[aria-label="Preset"]' binary-increment >/dev/null
tb click 'button[aria-label="Reset"]' >/dev/null
tb fill 'input[aria-label="Maximum steps"]' 1000 >/dev/null
tb fill 'input[aria-label="Input string"]' 1011 >/dev/null
assert_js "document.querySelector('.status-chip')?.textContent === 'READY'"

tb click 'button[aria-label="Step"]' >/dev/null
assert_js "document.querySelector('.terminal-heading span')?.textContent?.includes('/1 EVENTS')"
assert_js "document.querySelector('.tape-heading strong')?.textContent === '1'"
tb screenshot --full "$evidence/01-step.png" >/dev/null
echo "Browser gate: Step and tape PASS"

tb click 'button[aria-label="Reset"]' >/dev/null
tb click 'button[aria-label="Play"]' >/dev/null
tb wait --fn "document.querySelector('.status-chip')?.textContent === 'ACCEPTED'" >/dev/null
assert_js "document.querySelector('.log-final')?.textContent?.includes('OUTPUT 1100')"
assert_js "document.querySelector('.terminal-heading span')?.textContent?.includes('/8 EVENTS')"
tb screenshot --full "$evidence/02-binary-accepted.png" >/dev/null
echo "Browser gate: binary run PASS"

tb select 'select[aria-label="Hardware theme"]' amber >/dev/null
tb wait --fn "document.querySelector('img.crt-hardware')?.naturalWidth > 0" >/dev/null
assert_js "document.querySelector('.app')?.dataset.theme === 'amber'"
assert_js "document.querySelector('.terminal-heading span')?.textContent?.includes('/8 EVENTS')"
tb screenshot --full "$evidence/03-amber-preserves-runtime.png" >/dev/null
echo "Browser gate: theme switch PASS"

tb select 'select[aria-label="Preset"]' busy-beaver-2 >/dev/null
tb click 'button[aria-label="Play"]' >/dev/null
tb wait --fn "document.querySelector('.status-chip')?.textContent === 'ACCEPTED'" >/dev/null
assert_js "document.querySelector('.log-final')?.textContent?.includes('OUTPUT 1111')"
assert_js "document.querySelector('.terminal-heading span')?.textContent?.includes('/6 EVENTS')"
tb screenshot --full "$evidence/04-beaver-accepted.png" >/dev/null
echo "Browser gate: Busy Beaver PASS"

tb select 'select[aria-label="Preset"]' unary-multiplication >/dev/null
assert_js "document.querySelector('input[aria-label=\"Input string\"]')?.value === '11#111'"
tb click 'input[aria-label="Speed"]' >/dev/null
tb press End >/dev/null
assert_js "document.querySelector('input[aria-label=\"Speed\"]')?.value === '12'"
tb click 'button[aria-label="Play"]' >/dev/null
tb wait --fn "document.querySelector('.status-chip')?.textContent === 'ACCEPTED'" >/dev/null
assert_js "document.querySelector('.log-final')?.textContent?.includes('OUTPUT 111111')"
assert_js "document.querySelector('.terminal-heading span')?.textContent?.includes('/145 EVENTS')"
tb screenshot --full "$evidence/05-multiplication-accepted.png" >/dev/null
echo "Browser gate: unary multiplication PASS"

tb select 'select[aria-label="Preset"]' binary-increment >/dev/null
tb click '.mode-switch button:nth-child(2)' >/dev/null
tb dblclick '[data-testid="graph-background"]' >/dev/null
assert_js "!!document.querySelector('[aria-label=\"Inspect state q0\"]')"
tb click 'button[aria-label="Set initial"]' >/dev/null
tb select 'select[aria-label="Transition read"]' 1 >/dev/null
tb select 'select[aria-label="Transition write"]' 1 >/dev/null
tb select 'select[aria-label="Transition move"]' S >/dev/null
tb select 'select[aria-label="Transition destination"]' accept >/dev/null
tb click 'button[aria-label="Add rule"]' >/dev/null
assert_js "document.querySelector('.machine-facts')?.textContent?.includes('7')"
tb click '.mode-switch button:first-child' >/dev/null
tb fill 'input[aria-label="Input string"]' 1 >/dev/null
tb click 'button[aria-label="Step"]' >/dev/null
assert_js "document.querySelector('.status-chip')?.textContent === 'ACCEPTED'"
assert_js "document.querySelector('.terminal-heading span')?.textContent?.includes('/1 EVENTS')"
tb screenshot --full "$evidence/06-editor-executable.png" >/dev/null
echo "Browser gate: edited machine executes PASS"

tb click '.mode-switch button:nth-child(2)' >/dev/null
tb click 'button[aria-label="Add state"]' >/dev/null
assert_js "!!document.querySelector('[aria-label=\"Inspect state q1\"]')"
tb screenshot --full "$evidence/07-editor-inspector-add.png" >/dev/null
echo "Browser gate: graph double-click and inspector create nodes PASS"

tb select 'select[aria-label="Hardware theme"]' paper >/dev/null
tb wait --fn "document.querySelector('img.crt-hardware')?.naturalWidth > 0" >/dev/null
tb set viewport 390 844 >/dev/null
assert_js "document.documentElement.scrollWidth <= innerWidth"
assert_js "!!document.querySelector('.tape-window') && !!document.querySelector('button[aria-label=Play]') && document.querySelector('.crt')?.getBoundingClientRect().width <= innerWidth"
tb screenshot --full "$evidence/08-mobile-paper.png" >/dev/null
echo "Browser gate: mobile viewport PASS"

printf 'Turin browser smoke: PASS\n' > "$evidence/result.txt"
printf 'Owned test tab: browser %s / tab %s\n' "$browser" "$tab" >> "$evidence/result.txt"
printf 'Verified: step, reset, binary run, theme preserves trace, Busy Beaver, unary multiplication, editor creation and execution, graph double-click, 390px layout\n' >> "$evidence/result.txt"
echo "BROWSER SMOKE PASS; evidence: $evidence"
