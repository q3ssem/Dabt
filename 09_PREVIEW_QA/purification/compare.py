"""QA only — baseline vs after table (same scenarios, same engine, same viewport). Writes CSV rows.
Usage: compare.py <baseline.json> <after.json> <engine> <out.csv> [append]"""
import json,csv,sys
b={r['id']:r for r in json.load(open(sys.argv[1]))['rows']};a={r['id']:r for r in json.load(open(sys.argv[2]))['rows']}
eng=sys.argv[3];mode='a' if len(sys.argv)>5 else 'w'
K=['load_ms_to_interactive','img_recreated_per_click','img_removed_per_click','nodes_churn_per_click','click_to_2raf_ms_median','click_to_2raf_ms_max','layout_shift_sum','long_tasks']
with open(sys.argv[4],mode,newline='',encoding='utf-8') as f:
    w=csv.writer(f)
    if mode=='w':w.writerow(['engine','screen','metric','baseline_d34358f','after','delta','measured_how'])
    for i in b:
        if i not in a:continue
        for k in K:
            x,y=b[i].get(k),a[i].get(k)
            if x is None and y is None:continue
            d=round(y-x,3) if isinstance(x,(int,float)) and isinstance(y,(int,float)) else ''
            w.writerow([eng,i,k,'' if x is None else x,'NOT_MEASURED' if y is None else y,d,'perf_probe 390x844, 12 in-page clicks'])
        if eng=='chromium':
            for k in ['heap_delta_bytes','listeners_delta','nodes_delta']:
                x=b[i].get('open_close_cycle1_vs_8',{}).get(k);y=a[i].get('open_close_cycle1_vs_8',{}).get(k)
                if x is not None:w.writerow([eng,i,'open_close_8_cycles_'+k,x,y,'' if y is None else y-x,'CDP after GC'])
