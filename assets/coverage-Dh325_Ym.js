function i(o,c){let e=0;for(const r of o){const t=c[r.id];t&&(t.learned?e+=r.coverageWeight:t.reps>0&&(e+=r.coverageWeight*.5))}return Math.min(100,Number(e.toFixed(1)))}export{i as c};
