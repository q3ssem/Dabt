#!/bin/bash
# usage: accept_all.sh <browser> <outdir>
cd /home/claude/master; B=$1; O=$2; mkdir -p $O; : > $O/progress.txt
for id in pz_zcomp pz_asong pz_zthrone pz_pliar pz_zcur pz_plib pz_pgarden pz_aarch pz_aport pz_acur pz_ashell pz_tmap pz_zcode pz_zharp pz_zshadow pz_znim; do
  for try in 1 2; do
    rm -rf $O/${id}
    timeout 600 python3 /home/claude/scripts/accept.py --root /home/claude/master --browser $B --puzzle $id --out $O/${id} > $O/${id}.log 2>&1
    python3 -c "
import json,sys
try:r=json.load(open('$O/${id}/result.json'))
except Exception:sys.exit(1)
ok=r['win_online'] and not r['errors'] and r['reopen_online_puzzle_save'] and r['reopen_online_progress_has_puzzle'] and r['reopen_offline_puzzle_save'] and r['reopen_offline_progress_has_puzzle']
sys.exit(0 if ok else 1)" && { echo "$id PASS try$try" >> $O/progress.txt; break; } || echo "$id FAIL try$try" >> $O/progress.txt
  done
done
echo DONE >> $O/progress.txt
