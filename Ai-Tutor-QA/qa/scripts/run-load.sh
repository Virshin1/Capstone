#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../.."
users=${LOAD_USERS:-5}
loops=${LOAD_LOOPS:-5}
ramp=${LOAD_RAMP_SECONDS:-2}
mkdir -p qa/results/jmeter
run_dir=$(mktemp -d qa/results/jmeter/run.XXXXXX)
status=0

for scenario in page-load document-list lesson-generation; do
  output="$run_dir/$scenario"
  if "${JMETER_BIN:-jmeter}" -n -t "qa/jmeter/$scenario.jmx" \
    -Jhost="${LOAD_HOST:-127.0.0.1}" -Jport="${LOAD_PORT:-4180}" -Jscheme="${LOAD_SCHEME:-http}" \
    -Jusers="$users" -Jloops="$loops" -Jramp="$ramp" \
    -l "$output.jtl" -j "$output.log" -e -o "$output-report"; then
    python3 qa/scripts/check-load.py "$output.jtl" "$((users * loops))" "${LOAD_P95_LIMIT_MS:-1000}" || status=1
  else
    status=1
  fi
done

exit "$status"
