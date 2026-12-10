#!/usr/bin/env python3
"""Compare legacy save behaviour in a disposable browser session."""
import json, sys, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine,output=sys.argv[1:3]
port=8971
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.5)
    with sync_playwright() as p:
        b=getattr(p,engine).launch()
        page=b.new_page(viewport={"width":430,"height":932})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{port}/NEUROGENESIS/classic-capsule.html?game=dual")
        expect(page.locator("html")).to_have_attribute("data-classic-ready","dual",timeout=22000)
        result=page.evaluate("""()=>{
          Date.now=()=>1800000000000;
          const copy=x=>JSON.parse(JSON.stringify(x));
          const first=TreasureData.stations[0], second=TreasureData.stations[1];
          const fixture={version:3,done:{[first.id]:true},work:{},notes:{[first.id]:'old note'},hints:{[first.id]:2},moves:{[first.id]:7},rewards:[],bonus:{},usedTools:{},updatedAt:100,v5:{ch:{[first.id]:[true,true,false]},att:{},tools:{}}};
          S.st.treasureV3=copy(fixture);
          const migrated=copy(T7.state());
          const valid=copy(DX.backupData());
          valid.state.treasureV3=copy(fixture);
          delete valid.state.treasureV3.notes;
          const validated=copy(DX.validateBackup(valid).treasureV3);
          const invalid=copy(valid);
          invalid.state.treasureV3.version=99;
          let rejected=false;
          try{DX.validateBackup(invalid)}catch(e){rejected=true}
          const remote=copy(fixture);
          remote.updatedAt=200;
          remote.done={[second.id]:true};
          remote.notes={[second.id]:'remote note'};
          remote.v5.ch={[second.id]:[true,false,false]};
          S.merge({treasureV3:remote,savedAt:200});
          const merged=copy(S.st.treasureV3);
          return {migrated,validated,rejected,merged,keys:DX.KEYS.slice(),childCount:G.filter(g=>g.kid).length,classicCount:window.__ML_CLASSIC_IDS.length,retiredCount:G.filter(g=>g.puz).length};
        }""")
        assert not errors, errors
        assert result["rejected"] and result["childCount"]==26 and result["classicCount"]==40 and result["retiredCount"]==0
        assert len(result["merged"]["done"])==2, result
        Path(output).write_text(json.dumps(result,sort_keys=True,ensure_ascii=False,indent=2),encoding="utf-8")
        b.close()
finally:
    server.terminate()
    server.wait()
