"""Check request count, assertion results, and p95 for one JMeter run."""

import csv
import math
import sys
from pathlib import Path

result_file, expected_count, limit_ms = sys.argv[1:]
with Path(result_file).open(newline="") as results:
    samples = list(csv.DictReader(results))

times = sorted(int(sample["elapsed"]) for sample in samples)
failures = sum(sample["success"].lower() != "true" for sample in samples)
p95 = times[math.ceil(0.95 * len(times)) - 1] if times else math.inf
print(f"{result_file}: requests={len(times)}, failures={failures}, p95={p95}ms, limit={limit_ms}ms")
if len(times) != int(expected_count) or failures or p95 > int(limit_ms):
    sys.exit(1)
