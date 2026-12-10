#!/usr/bin/env python3
"""Candidate B: isolate old story UI from direct classic, retaining exact save logic.
Only modifies disposable CI checkout; the original legacy entry remains untouched.
"""
import re
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
LEG=ROOT/"LEGACY_NEURO"
CAP=ROOT/"NEUROGENESIS/classic-capsule.html"
def read(p): return p.read_bytes().decode("utf-8")
def put(p,s): p.write_bytes(s.encode("utf-8"))
def once(s,a,b):
    if s.count(a)!=1: raise RuntimeError("Expected unique source anchor: "+a[:100])
    return s.replace(a,b,1)
def between(s,a,b):
    if s.count(a)!=1 or s.count(b)!=1: raise RuntimeError("Ambiguous source anchors: "+a+" / "+b)
    start=s.index(a); end=s.index(b,start)
    return s[start:end]
def main():
    app=read(LEG/"treasure/app.js")
    boards=read(LEG/"treasure/boards.js")
    pure=between(boards,"  function v5state(x) {","  function firstOpen(")
    state=between(app,"const sealHere=","const save=")
    saves=between(app,"DX.KEYS.push('treasureV3');","/* ---------- entry points ---------- */")
    compat="'use strict';\n/* Extracted verbatim from historical save implementation; no story UI. */\n(function(){\nconst D=TreasureData,L=TreasureLogic;\n"+pure+"\nconst B={v5state,chal};\n"+state+"\n"+saves+"\nwindow.T7=Object.freeze({state,data:D,logic:L});\n})();\n"
    target=LEG/"treasure/save-compat.js"
    if target.exists(): raise RuntimeError("Unexpected existing save-compat.js")
    put(target,compat)
    art=LEG/"legacy/art.js"
    s=read(art)
    # Keep all art initialization and shared classic/child adapters;
    # avoid only the historical puzzle library and story navigation wrappers.
    start="/* 5.1: the puzzles tab opens on a hub"
    if s.count(start)!=1: raise RuntimeError("Missing art library anchor")
    s=once(s,start,"if(!window.__ML_CLASSIC_DIRECT){\n"+start)
    s=once(s,"LA.config=config;LA.puzzleConfig=puzzleConfig;","}\nLA.config=config;LA.puzzleConfig=puzzleConfig;")
    put(art,s)
    cap=read(CAP)
    cap=once(cap,'<script src="treasure/boards.js"></script>\n<script src="treasure/app.js"></script>','<script src="treasure/save-compat.js"></script>')
    put(CAP,cap)
    for path in [target,art]:
        subprocess.run(["node","--check",str(path)],check=True)
    subprocess.run(["git","diff","--check"],cwd=ROOT,check=True)
    print("Candidate B: 2 historical UI imports -> 1 save-only import. Original old entry, data and logic unchanged.")
if __name__=="__main__": main()
