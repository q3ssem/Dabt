"""Run the 25 G5 end-to-end puzzle journeys at 430x932 DPR3 from repository root."""
from pathlib import Path
from argparse import ArgumentParser
import subprocess
import sys

parser = ArgumentParser()
parser.add_argument('browser', choices=('chromium', 'webkit'))
parser.add_argument('output', type=Path)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
scripts = sorted(Path(__file__).resolve().parent.glob('g5_*_r03.py'))
if len(scripts) != 25:
    raise RuntimeError('Expected exactly 25 puzzle tests')
failures = []
for script in scripts:
    tree = ['.'] if script.name == 'g5_treasure_r03.py' else []
    cmd = [sys.executable, str(script), *tree, args.browser, 'after', str(args.output)]
    run = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    (args.output / (args.browser + '-' + script.stem + '.log')).write_text(run.stdout)
    passed = run.returncode == 0 and 'WIN' in run.stdout
    print(script.stem, 'PASS' if passed else 'FAIL', flush=True)
    if not passed:
        failures.append(script.stem)
if failures:
    raise SystemExit('Failed puzzles: ' + ', '.join(failures))
