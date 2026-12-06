"""Compare the original model's 28% refusal assumption and FY24 national rates on FY25."""
import csv
from pathlib import Path
from statistics import mean, median

here = Path(__file__).resolve().parent


def rates(path):
    with path.open() as table:
        reader = csv.reader(table)
        next(reader)
        return {key.replace("ST. LUCIA", "ST LUCIA"): float(rate) for key, rate in reader}


prior = rates(here / "fy2024-b-refusals.csv")
observed = rates(here.parent / "data/fy2025-b-refusals.csv")
assert len(prior) == len(observed) == 199 and prior.keys() == observed.keys()
# One row pools travel documents; a reported zero may mean no adjudications.
eligible = [k for k in observed if not k.startswith("*")]
for label, keys in [
    ("nonzero in both years", [k for k in eligible if min(prior[k], observed[k]) > 0]),
    ("including zero rows", eligible),
]:
    national = [abs(prior[k] - observed[k]) for k in keys]
    global_rate = [abs(28 - observed[k]) for k in keys]
    print(f"{label}: {len(keys)} reporting groups, each weighted equally")
    print(f"Mean absolute error in percentage points: FY24 nationality {mean(national):.2f}, flat 28% {mean(global_rate):.2f}")
    print(f"Median absolute error: {median(national):.2f} vs {median(global_rate):.2f}")
    print(f"Prior national rate closer for {sum(a < b for a, b in zip(national, global_rate))}/{len(keys)} groups")
