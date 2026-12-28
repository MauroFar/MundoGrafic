/**
 * TroqueladosApp.jsx — Registro de Producción de Troquelados · MUNDOGRAFIC
 * --------------------------------------------------------------------------
 * Componente React: mismo sistema de Plegadoras adaptado a Troquelados (pantallas, estilos,
 * cálculos, clave de Gerencia CALIDAD, cierre del día y exportables a Excel).
 *
 * Uso:
 *   import TroqueladosApp from './TroqueladosApp.jsx';
 *   export default function App(){ return <TroqueladosApp /> }
 *
 * Datos:
 *   - Dentro de Claude (artefacto) usa la base compartida de Claude.
 *   - En un proyecto React normal guarda los datos en el navegador
 *     (localStorage, clave 'trq.react.db.v1'). Para una base compartida entre
 *     varias PCs se pasa un adaptador propio con la prop `baseDatos`
 *     (misma forma: doc(ruta).set/update/onSnapshot, collection(...).orderBy().limit().onSnapshot).
 *
 * Excel:
 *   Usa ExcelJS 4.4.0. Lo busca en /exceljs.min.js (carpeta public) y si no
 *   está lo descarga de jsDelivr o cdnjs. Opcional: `npm i exceljs` y en main.jsx
 *   `import ExcelJS from 'exceljs'; window.ExcelJS = ExcelJS;`
 */
import { useEffect } from 'react';

/* ===== Estilos (idénticos al sistema original) ===== */
const CSS = ":root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}\n/* Layout: barra superior con pestañas; Registro = tablero táctil de planta; Gerencia = KPIs + gráficos + tabla */\n:root{\n  --bg:#eef1f3; --surface:#ffffff; --surface2:#f6f8f9; --ink:#16212a; --muted:#5a6873; --line:#d3dbe0;\n  --accent:#0d5a88; --accent-ink:#ffffff; --accent-soft:#dcebf5;\n  --prod:#2c8a57; --prep:#2f6db3; --pausa:#c7870f; --falla:#c03f37;\n  --prod-soft:#dff1e6; --prep-soft:#dfe9f6; --pausa-soft:#f8ecd2; --falla-soft:#f7dedc;\n  --display:\"Barlow Condensed\",\"Arial Narrow\",Arial,sans-serif;\n  --body:\"IBM Plex Sans\",system-ui,-apple-system,\"Segoe UI\",sans-serif;\n  --mono:\"IBM Plex Mono\",ui-monospace,Menlo,Consolas,monospace;\n  --r:10px;\n}\n@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]){\n  --bg:#10171c; --surface:#18222a; --surface2:#1e2a33; --ink:#e6edf2; --muted:#93a3ae; --line:#2c3a45;\n  --accent:#4fa3d9; --accent-ink:#0b1a24; --accent-soft:#1b3446;\n  --prod:#4cbf80; --prep:#5d97dc; --pausa:#e3a93a; --falla:#e86c63;\n  --prod-soft:#17362a; --prep-soft:#1a2c44; --pausa-soft:#3a2e14; --falla-soft:#3d1f1d; color-scheme:dark}}\n:root[data-theme=\"dark\"]{\n  --bg:#10171c; --surface:#18222a; --surface2:#1e2a33; --ink:#e6edf2; --muted:#93a3ae; --line:#2c3a45;\n  --accent:#4fa3d9; --accent-ink:#0b1a24; --accent-soft:#1b3446;\n  --prod:#4cbf80; --prep:#5d97dc; --pausa:#e3a93a; --falla:#e86c63;\n  --prod-soft:#17362a; --prep-soft:#1a2c44; --pausa-soft:#3a2e14; --falla-soft:#3d1f1d; color-scheme:dark}\n*{box-sizing:border-box}\nbody{background:var(--bg);color:var(--ink);font-family:var(--body);font-size:15px;line-height:1.45}\nbody::before{content:\"\";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--surface)}\n.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--surface);border-bottom:1px solid var(--line)}\n.wrap{max-width:1180px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n.top .wrap{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding-block:10px}\n.brand{font-family:var(--display);font-weight:700;font-size:22px;letter-spacing:.02em;text-transform:uppercase;margin:0}\n.brand small{display:block;font-family:var(--body);font-weight:500;font-size:11px;letter-spacing:.08em;color:var(--muted)}\nnav{display:flex;gap:4px;margin-left:auto;flex-wrap:wrap}\nnav a{font-family:var(--display);font-weight:600;font-size:17px;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;color:var(--muted);padding:8px 14px;border-radius:8px}\nnav a[aria-current=\"page\"]{background:var(--accent);color:var(--accent-ink)}\nnav a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:2px}\n.sync{font-size:12px;color:var(--muted);display:flex;align-items:center;gap:6px}\n.dot{width:8px;height:8px;border-radius:50%;background:var(--muted)}\n.dot.ok{background:var(--prod)} .dot.err{background:var(--falla)} .dot.busy{background:var(--pausa)}\nmain.wrap{padding-block:20px 48px;display:flex;flex-direction:column;gap:18px}\nh2{font-family:var(--display);font-weight:700;font-size:26px;text-transform:uppercase;letter-spacing:.02em;margin:0;text-wrap:balance}\nh3{font-family:var(--display);font-weight:600;font-size:19px;text-transform:uppercase;letter-spacing:.04em;margin:0 0 10px}\n.panel{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:16px}\n.muted{color:var(--muted)} .num{font-family:var(--mono);font-variant-numeric:tabular-nums}\nlabel.f{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);min-width:0}\ninput,select,textarea{font:inherit;font-size:16px;color:var(--ink);background:var(--surface2);border:1px solid var(--line);border-radius:8px;padding:10px 12px;width:100%;min-width:0}\ntextarea{min-height:70px;resize:vertical}\n.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}\nbutton{font:inherit;cursor:pointer;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);padding:10px 16px;font-weight:600}\nbutton.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}\nbutton.big{font-family:var(--display);font-size:22px;letter-spacing:.05em;text-transform:uppercase;padding:14px 22px}\nbutton.danger{color:var(--falla);border-color:var(--falla);background:transparent}\nbutton:disabled{opacity:.5;cursor:not-allowed}\n.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}\n.spacer{flex:1}\n/* turno header */\n.shift{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:baseline}\n.shift b{font-family:var(--display);font-size:20px;letter-spacing:.03em;text-transform:uppercase}\n.kv{font-size:13px;color:var(--muted)} .kv strong{color:var(--ink);font-weight:600}\n/* current activity */\n.now{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;border-radius:var(--r);padding:18px;border:2px solid var(--line);background:var(--surface)}\n.now .lbl{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}\n.now .act{font-family:var(--display);font-weight:700;font-size:34px;text-transform:uppercase;line-height:1.05}\n.now .clock{font-family:var(--mono);font-size:40px;font-variant-numeric:tabular-nums}\n.g-prod{--c:var(--prod);--cs:var(--prod-soft)} .g-prep{--c:var(--prep);--cs:var(--prep-soft)}\n.g-pausa{--c:var(--pausa);--cs:var(--pausa-soft)} .g-falla{--c:var(--falla);--cs:var(--falla-soft)}\n.now[class*=\"g-\"]{border-color:var(--c);background:var(--cs)}\n.now[class*=\"g-\"] .act{color:var(--c)}\n.acts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}\n.actbtn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:78px;border:1px solid var(--line);border-left:6px solid var(--c);background:var(--surface);padding:10px 12px}\n.actbtn span{font-family:var(--display);font-size:19px;letter-spacing:.02em;text-transform:uppercase;line-height:1.1}\n.actbtn small{font-size:11px;font-weight:500;color:var(--muted);letter-spacing:.05em;text-transform:uppercase}\n.actbtn.on{background:var(--cs);border-color:var(--c)}\n/* tables */\n.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:var(--r);background:var(--surface)}\ntable{border-collapse:collapse;width:100%;font-size:14px}\nth{font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);text-align:left;padding:10px;border-bottom:1px solid var(--line);background:var(--surface2);white-space:nowrap}\ntd{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:middle}\ntr:last-child td{border-bottom:0}\ntd.n,th.n{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums}\ntd input{padding:6px 8px;font-size:15px}\ntd input[type=time]{width:112px}\ntd input.sm{width:90px}\n.chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--cs,var(--surface2));color:var(--c,var(--muted));white-space:nowrap}\n.chip::before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.chip.falla-c{--c:var(--falla);--cs:var(--falla-soft)} .rk{display:flex;align-items:center;gap:10px}.rk .track{flex:1;height:14px;background:var(--surface2);border-radius:4px;overflow:hidden}.rk .track i{display:block;height:100%;background:var(--prod)}\n.err{color:var(--falla);margin:0;font-weight:600}\n.oc-info{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:var(--muted);background:var(--surface2);border-radius:8px;padding:8px 12px}.oc-info strong{color:var(--ink);font-size:15px;margin-left:4px}\n.chip.abierto{--c:var(--pausa);--cs:var(--pausa-soft)} .chip.enviado{--c:var(--prod);--cs:var(--prod-soft)}\n/* kpis */\n.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}\n.kpi{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:12px 14px}\n.kpi .k{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}\n.kpi .v{font-family:var(--display);font-weight:700;font-size:32px;line-height:1.1;font-variant-numeric:tabular-nums}\n.kpi .s{font-size:12px;color:var(--muted)}\n/* bars */\n.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px}\n.two>*{min-width:0}\n.hb{display:grid;grid-template-columns:minmax(90px,170px) 1fr auto;gap:6px 10px;align-items:center;font-size:13px}\n.hb .lab{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.hb .track{height:16px;background:var(--surface2);border-radius:4px;overflow:hidden;display:flex}\n.hb .track i{display:block;height:100%;background:var(--c,var(--accent))}\n.hb .val{font-family:var(--mono);font-size:12px;font-variant-numeric:tabular-nums;text-align:right}\n.legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--muted);margin-bottom:10px}\n.legend span{display:inline-flex;align-items:center;gap:6px}\n.legend span::before{content:\"\";width:10px;height:10px;border-radius:2px;background:var(--c)}\n.vb{display:flex;align-items:flex-end;gap:6px;height:190px;padding-top:18px;border-bottom:1px solid var(--line);overflow-x:auto}\n.vb .col{flex:1 0 34px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;min-width:34px}\n.vb .col i{display:block;width:70%;background:var(--prod);border-radius:3px 3px 0 0;min-height:2px}\n.vb .col b{font-family:var(--mono);font-size:10px;font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums}\n.vbx{display:flex;gap:6px;overflow:hidden}\n.vbx span{flex:1 0 34px;min-width:34px;text-align:center;font-size:10px;color:var(--muted);font-family:var(--mono)}\n.empty{padding:28px 16px;text-align:center;color:var(--muted)}\n.banner{border:1px solid var(--pausa);background:var(--pausa-soft);color:var(--ink);border-radius:var(--r);padding:10px 14px;font-size:14px}\n.ok-panel{border:2px solid var(--prod);background:var(--prod-soft);border-radius:var(--r);padding:18px;display:flex;flex-direction:column;gap:12px}\n.mail{font-family:var(--mono);font-size:14px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:8px 10px;user-select:all;word-break:break-all}\ndetails.rep{border-bottom:1px solid var(--line)} details.rep:last-child{border-bottom:0}\ndetails.rep summary{cursor:pointer;padding:10px 12px;display:grid;grid-template-columns:110px minmax(100px,1fr) minmax(100px,1fr) 90px 90px 90px;gap:10px;align-items:center;font-size:14px}\ndetails.rep summary::-webkit-details-marker{display:none}\ndetails.rep .body{padding:0 12px 14px}\n@media (max-width:760px){details.rep summary{grid-template-columns:1fr 1fr;}}\n/* modal */\n.modal{position:fixed;inset:0;z-index:20;background:rgba(10,18,24,.55);display:flex;align-items:center;justify-content:center;padding:16px}\n.modal .box{background:var(--surface);border-radius:12px;max-width:560px;width:100%;max-height:90vh;overflow:auto;padding:20px;display:flex;flex-direction:column;gap:14px;border:1px solid var(--line)}\n.defrow{display:grid;grid-template-columns:1fr 110px auto;gap:8px;align-items:center}\n.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:30;background:var(--ink);color:var(--bg);padding:10px 18px;border-radius:8px;font-weight:600;max-width:calc(100% - 32px)}\n.linkbtn{display:inline-block;font-family:var(--display);font-size:22px;letter-spacing:.05em;text-transform:uppercase;padding:14px 22px;border-radius:8px;background:var(--accent);color:var(--accent-ink);text-decoration:none;font-weight:600}\n.ordenbox{border-left:6px solid var(--accent)}\n@media (max-width:560px){.now{grid-template-columns:1fr}.now .act{font-size:28px}.now .clock{font-size:32px}}\n\n/* ===== Hoja tipo pantalla de máquina ===== */\n:root{--lab:#1d5873;--lab-ink:#ffffff;--field:#e9edef;--cellgrey:#7d878e;--cellgreen:#3fa45b}\n@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]){--lab:#2b7194;--lab-ink:#ffffff;--field:#22303a;--cellgrey:#56616a;--cellgreen:#2f8a49}}\n:root[data-theme=\"dark\"]{--lab:#2b7194;--lab-ink:#ffffff;--field:#22303a;--cellgrey:#56616a;--cellgreen:#2f8a49}\n.rep-sheet{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:14px}\n.rep-title{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font-family:var(--display);text-transform:uppercase;letter-spacing:.03em;border-bottom:2px solid var(--ink);padding-bottom:8px}\n.rep-title span{font-size:24px;font-weight:700}.rep-title b{font-size:24px;color:var(--lab)}\n.rep-date{font-family:var(--mono)!important;font-size:15px!important;font-weight:500!important;color:var(--muted)}\n.rep-head{display:grid;grid-template-columns:1.5fr 1fr;gap:10px 28px}\n@media (max-width:760px){.rep-head{grid-template-columns:1fr}}\n.rep-col{display:flex;flex-direction:column;gap:8px;min-width:0}\n.pf{display:grid;grid-template-columns:120px 1fr;align-items:stretch;gap:8px;min-width:0}\n.pf>span{background:var(--lab);color:var(--lab-ink);border-radius:8px;display:flex;align-items:center;justify-content:flex-end;padding:6px 12px;font-size:14px;font-weight:500;text-align:right;line-height:1.15}\n.pf input,.pf select,.pf output{background:var(--field);border:1px solid var(--line);border-radius:6px;padding:8px 10px;font-weight:600;font-size:16px;text-transform:uppercase;color:var(--ink);min-width:0;display:flex;align-items:center}\n.pf-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.pf-pair .pf{grid-template-columns:auto 1fr}\n@media (max-width:480px){.pf{grid-template-columns:96px 1fr}.pf-pair{grid-template-columns:1fr}.pf-pair .pf{grid-template-columns:96px 1fr}}\n.rep-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding-block:10px}\n.tool{display:inline-flex;align-items:center;gap:10px;font-family:var(--display);font-size:20px;letter-spacing:.04em;text-transform:uppercase;background:var(--surface2);border:1px solid var(--line);border-left:5px solid var(--lab);padding:10px 16px}\n.tool svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;color:var(--lab)}\n.tool.falla{border-left-color:var(--falla)} .tool.falla svg{color:var(--falla)}\n.tool.fin{border:2px solid var(--falla);color:var(--falla)} .tool.fin svg{color:var(--falla)}\n.rep-now{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap;border-radius:8px;padding:10px 14px;background:var(--cs,var(--surface2));border:1px solid var(--c,var(--line))}\n.rep-now .lbl{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}\n.rep-now b{font-family:var(--display);font-size:22px;text-transform:uppercase;color:var(--c,var(--ink))}\n.rep-now .clock{font-family:var(--mono);font-size:26px;font-variant-numeric:tabular-nums}\n.quick{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}\n.qbtn{display:flex;align-items:center;gap:8px;text-align:left;font-size:13px;font-weight:600;padding:8px 10px;background:var(--surface);border:1px solid var(--line);border-left:5px solid var(--c)}\n.qbtn em{font-style:normal;font-family:var(--mono);font-size:12px;color:var(--muted)}\n.qbtn.on{background:var(--cs);border-color:var(--c)}\n.sheet{overflow-x:auto;border:1px solid var(--line);border-radius:8px;background:var(--surface)}\ntable.rt{border-collapse:separate;border-spacing:0 4px;width:100%;font-size:14px;padding:0 6px 4px}\ntable.rt th{background:transparent;border:0;font-family:var(--display);font-size:15px;font-weight:600;letter-spacing:.03em;color:var(--ink);text-transform:none;line-height:1.1;vertical-align:bottom;padding:10px 8px 4px}\ntable.rt th.c,table.rt td.c{text-align:center}\ntable.rt td{border:0;padding:4px 6px;background:var(--surface2);white-space:nowrap}\ntable.rt td:first-child{border-radius:6px 0 0 6px}table.rt td:last-child{border-radius:0 6px 6px 0}\ntable.rt td.act{font-weight:500;height:44px}\n.actin{display:flex;align-items:center;gap:8px}\n.actin i{width:6px;height:28px;border-radius:3px;background:var(--c)}\n.actin em{font-style:normal;color:var(--muted);font-size:13px}\ntable.rt td.num,table.rt .num{font-family:var(--mono);font-variant-numeric:tabular-nums}\ntable.rt input.obs{min-width:150px;background:var(--surface);border:1.5px solid var(--lab);border-radius:6px;padding:6px 8px}\ntable.rt input[type=time]{width:106px;background:transparent;border:0;font-family:var(--mono);text-align:center;padding:4px}\n.cell{display:inline-block;min-width:84px;padding:6px 12px;border-radius:6px;font-family:var(--mono);font-size:15px;font-weight:500;text-align:center;color:#fff;border:0}\n.cell.grey{background:var(--cellgrey)} .cell.green{background:var(--cellgreen)}\nbutton.cell.green{cursor:pointer;outline-offset:2px}\n.cell.empty-c{min-height:30px;vertical-align:middle}\ntd.ref{font-size:12px;color:var(--muted);white-space:normal;min-width:160px}\nbutton.del{background:transparent;border:0;color:var(--falla);font-size:16px;padding:6px 8px}\n.rep-foot{display:flex;gap:8px 24px;flex-wrap:wrap;justify-content:flex-end;font-size:13px;color:var(--muted)}\n.rep-foot strong{color:var(--ink);font-size:16px;margin-left:6px}\n\n\n/* ===== v5: llenado guiado ===== */\n.hint{margin:4px 0 16px}\n.full{width:100%;justify-content:center}\n.start{display:flex;flex-direction:column;gap:6px}\n.step{display:grid;grid-template-columns:44px 1fr;gap:14px;padding-block:14px;border-top:1px solid var(--line)}\n.stepn{width:40px;height:40px;border-radius:50%;background:var(--lab);color:var(--lab-ink);display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:22px;font-weight:700}\n.stepb{min-width:0;display:flex;flex-direction:column;gap:10px}\n.stepb h3{margin:0;font-size:21px}\n.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}\n.tiles.tt{grid-template-columns:repeat(2,minmax(0,200px))}\n.tile{min-height:68px;font-family:var(--display);font-size:22px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;background:var(--surface2);border:2px solid var(--line);border-radius:10px;color:var(--ink);padding:10px}\n.tile.sm{min-height:54px;font-size:16px}\n.tile.on{background:var(--lab);border-color:var(--lab);color:var(--lab-ink)}\n.tile.on::after{content:\" ✓\"}\n.f.fecha{max-width:220px}\n.chips{display:flex;flex-wrap:wrap;gap:8px}\n.nchip{border-radius:999px;padding:8px 14px;font-size:14px;font-weight:600;background:var(--surface2);border:1px solid var(--line)}\n.nchip.on{background:var(--lab);color:var(--lab-ink);border-color:var(--lab)}\n#btnIniciar{margin-top:10px;min-height:64px}\n.opencards{display:flex;flex-direction:column;gap:8px}\n.opencard{display:flex;align-items:center;gap:12px;justify-content:space-between;background:var(--pausa-soft);border:1px solid var(--pausa);border-radius:10px;padding:12px 14px;flex-wrap:wrap}\n.opencard>div{display:flex;flex-direction:column;gap:2px;min-width:0}\n.opencard b{font-family:var(--display);font-size:20px;text-transform:uppercase}\n.opencard span{font-size:13px;color:var(--muted)}\n.crew{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n@media (max-width:760px){.crew{grid-template-columns:1fr}}\n.guide{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}\n.guide li{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;background:var(--surface2);color:var(--muted);font-size:13px;font-weight:600;min-width:0}\n.guide li b{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--line);color:var(--ink);font-size:13px}\n.guide li.cur{background:var(--accent-soft);color:var(--ink);outline:2px solid var(--accent)}\n.guide li.cur b{background:var(--accent);color:var(--accent-ink)}\n.guide li.done b{background:var(--prod);color:#fff}\n@media (max-width:640px){.guide{grid-template-columns:repeat(2,minmax(0,1fr))}}\n.todo{display:flex;gap:12px;align-items:center;background:var(--accent-soft);border-radius:8px;padding:10px 14px}\n.todo>span{font-family:var(--display);font-weight:700;font-size:16px;letter-spacing:.08em;color:var(--accent);flex:none}\n.todo p{margin:0;font-size:15px}\n.ocard{border:1px solid var(--line);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:10px;background:var(--surface)}\n.ogrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n@media (max-width:760px){.ogrid{grid-template-columns:1fr}}\n.oprog{display:flex;flex-direction:column;gap:6px;font-size:14px}\n.oprog .track{height:12px;background:var(--surface2);border-radius:6px;overflow:hidden;display:block}\n.oprog .track i{display:block;height:100%;background:var(--prod)}\n.empty-o{align-items:flex-start;text-align:left;border:2px dashed var(--accent);background:var(--accent-soft);cursor:pointer;display:grid;grid-template-columns:auto 1fr;column-gap:14px;padding:16px}\n.empty-o b{grid-row:span 2;width:48px;height:48px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:600}\n.empty-o span{font-family:var(--display);font-size:26px;font-weight:700;text-transform:uppercase;color:var(--accent)}\n.empty-o small{color:var(--muted);font-size:13px}\n.rep-now{justify-content:space-between;padding:14px 16px}\n.rep-now>div{display:flex;flex-direction:column;gap:2px;min-width:0}\n.rep-now b{font-size:26px}\n.rep-now .clock{font-size:34px}\n.newrec{display:flex;flex-direction:column;gap:12px}\n.newrec h3{margin:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}\n.newrec h3 small{font-family:var(--body);font-size:13px;text-transform:none;letter-spacing:0;color:var(--muted);font-weight:500}\n.agroup{display:grid;grid-template-columns:110px 1fr;gap:10px;align-items:start}\n@media (max-width:640px){.agroup{grid-template-columns:1fr}}\n.glab{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding-top:12px}\n.atiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px}\n.atiles.work{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}\n.atile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:72px;padding:10px 12px;background:var(--surface);border:1px solid var(--line);border-left:7px solid var(--c);border-radius:10px}\n.atiles.work .atile{min-height:88px}\n.atile em{font-style:normal;font-family:var(--mono);font-size:12px;color:var(--muted)}\n.atile span{font-family:var(--display);font-size:16px;font-weight:600;text-transform:uppercase;line-height:1.1;overflow-wrap:break-word;hyphens:auto}\n[hidden]{display:none!important}\n.atiles.work .atile span{font-size:24px}\n.atile small{font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--c);margin-top:2px}\n.atile.on{background:var(--cs);border-color:var(--c);box-shadow:inset 0 0 0 1px var(--c)}\n.atile.next{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}\n.atile.next small{color:var(--accent)}\n.atile.lock{opacity:.55}\n.atile.lock small{color:var(--muted)}\n.editbtn{padding:6px 12px;font-size:13px}\ntd.obs-t{white-space:normal;min-width:120px;font-size:13px}\n.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n@media (max-width:480px){.grid2{grid-template-columns:1fr}}\ninput.bignum{font-family:var(--mono);font-size:26px;padding:12px;letter-spacing:.02em}\n.bf{display:flex;flex-direction:column;gap:2px;min-width:0}\n.bf span{font-family:var(--display);font-size:18px;font-weight:700;text-transform:uppercase}\n.bf small{font-size:12px;color:var(--muted);margin-bottom:4px}\n.flab{display:block;font-family:var(--display);font-size:18px;font-weight:700;text-transform:uppercase;margin-bottom:8px}\n.flab small{font-family:var(--body);font-size:12px;font-weight:500;text-transform:none;color:var(--muted);margin-left:6px}\n.defgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n@media (max-width:480px){.defgrid{grid-template-columns:1fr}}\n.defi{display:grid;grid-template-columns:1fr 84px;align-items:center;gap:8px;padding:4px 4px 4px 10px;border:1px solid var(--line);border-radius:8px;font-size:13px;background:var(--surface2)}\n.defi input{padding:8px;font-family:var(--mono);text-align:center;background:var(--surface)}\n.defi.has{border-color:var(--falla);background:var(--falla-soft)}\n.check{border-radius:8px;padding:10px 12px;font-size:14px;background:var(--surface2);border:1px solid var(--line)}\n.check.good{background:var(--prod-soft);border-color:var(--prod)}\n.check.warn{background:var(--pausa-soft);border-color:var(--pausa)}\n.check.bad{background:var(--falla-soft);border-color:var(--falla)}\n.okmsg{margin:0;background:var(--prod-soft);border:1px solid var(--prod);border-radius:8px;padding:8px 12px;font-size:13px}\n.modal .box{max-width:680px}\n\n\n/* ===== v6: colores y movimiento ===== */\n:root{\n  --bg:#edf1f7; --surface:#ffffff; --surface2:#f2f5fa; --ink:#0f1b2d; --muted:#56657a; --line:#d4dce7;\n  --accent:#0b7a93; --accent-ink:#ffffff; --accent-soft:#d6eff4;\n  --prod:#16a34a; --prep:#2563eb; --pausa:#d97706; --falla:#dc2626;\n  --prod-soft:#dcf5e4; --prep-soft:#dde8fd; --pausa-soft:#fcefd9; --falla-soft:#fde2e2;\n  --lab:#14325c; --lab-ink:#ffffff; --field:#ffffff; --cellgrey:#64748b; --cellgreen:#16a34a;\n  --hero1:#0b2545; --hero2:#14406f; --hero3:#0b7a93; --heroink:#ffffff; --herosoft:rgba(255,255,255,.72);\n}\n@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]){\n  --bg:#0a111d; --surface:#111a29; --surface2:#172235; --ink:#e7edf6; --muted:#93a3b9; --line:#25334a;\n  --accent:#27b4cd; --accent-ink:#03222b; --accent-soft:#0e3340;\n  --prod:#22c55e; --prep:#60a5fa; --pausa:#f59e0b; --falla:#f87171;\n  --prod-soft:#0f2e1d; --prep-soft:#13284a; --pausa-soft:#33240b; --falla-soft:#3a1717;\n  --lab:#1e4b86; --lab-ink:#ffffff; --field:#0e1624; --cellgrey:#4b5a70; --cellgreen:#15803d;\n  --hero1:#071a33; --hero2:#103561; --hero3:#0b6c82; --heroink:#ffffff; --herosoft:rgba(255,255,255,.7); color-scheme:dark}}\n:root[data-theme=\"dark\"]{\n  --bg:#0a111d; --surface:#111a29; --surface2:#172235; --ink:#e7edf6; --muted:#93a3b9; --line:#25334a;\n  --accent:#27b4cd; --accent-ink:#03222b; --accent-soft:#0e3340;\n  --prod:#22c55e; --prep:#60a5fa; --pausa:#f59e0b; --falla:#f87171;\n  --prod-soft:#0f2e1d; --prep-soft:#13284a; --pausa-soft:#33240b; --falla-soft:#3a1717;\n  --lab:#1e4b86; --lab-ink:#ffffff; --field:#0e1624; --cellgrey:#4b5a70; --cellgreen:#15803d;\n  --hero1:#071a33; --hero2:#103561; --hero3:#0b6c82; --heroink:#ffffff; --herosoft:rgba(255,255,255,.7); color-scheme:dark}\n.top{background:linear-gradient(110deg,var(--hero1),var(--hero2) 60%,var(--hero3));border-bottom:0;color:var(--heroink)}\nbody::before{background:var(--hero1)}\n.brand{color:var(--heroink)} .brand small{color:var(--herosoft)}\n.sync{color:var(--herosoft)}\nnav a{color:var(--herosoft)} nav a:hover{color:var(--heroink)}\nnav a[aria-current=\"page\"]{background:var(--heroink);color:var(--hero1)}\nbutton.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}\nbutton{transition:transform .12s ease,background-color .2s,border-color .2s,box-shadow .2s}\nbutton:active:not(:disabled){transform:scale(.97)}\n/* ingreso */\n.welcome{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;border-radius:14px;padding:22px 24px;color:var(--heroink);background:linear-gradient(120deg,var(--hero1),var(--hero2) 55%,var(--hero3));position:relative;overflow:hidden}\n.welcome::after{content:\"\";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.07)}\n.welcome h2{font-size:34px;color:var(--heroink)} .welcome p{margin:4px 0 0;color:var(--herosoft)}\n.eyebrow{display:block;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--herosoft)}\n.wl-clock{display:flex;flex-direction:column;align-items:flex-end;position:relative;z-index:1}\n.wl-clock b{font-family:var(--mono);font-size:44px;line-height:1;font-weight:500}\n.wl-clock span{color:var(--herosoft);font-size:14px}\n.step{transition:background-color .3s}\n.step .stepn{transition:background-color .3s,transform .3s}\n.step.done .stepn{background:var(--prod);animation:pop .35s ease}\n.step.done .stepn i{display:none} .step.done .stepn::after{content:\"✓\"}\n.stepn i{font-style:normal}\n.mtile{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:112px;justify-content:center}\n.mtile svg{width:52px;height:34px;fill:none;stroke:currentColor;stroke-width:2;opacity:.75}\n.mtile b{font-size:22px} .mtile small{font-family:var(--body);font-size:12px;font-weight:600;letter-spacing:.02em;text-transform:none;color:var(--prod)}\n.mtile small.busy{color:var(--pausa)}\n.tile.on small{color:var(--lab-ink)}\n.ttile{display:flex;align-items:center;justify-content:center;gap:10px}\n.ttile svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2}\n.tile{transition:transform .15s,background-color .2s,border-color .2s,box-shadow .2s}\n.tile:hover{border-color:var(--accent)}\n.tile.on{background:linear-gradient(135deg,var(--lab),var(--accent));border-color:transparent;box-shadow:0 6px 16px -8px var(--accent);animation:pop .3s ease}\n.tile.on::after{content:none}\n#btnIniciar{background:var(--muted);border-color:var(--muted);color:#fff}\n#btnIniciar.ready{background:linear-gradient(120deg,var(--prod),#0e8f4a);border-color:transparent;animation:glow 2s ease-in-out infinite}\n/* reporte */\n.rep-sheet{padding:0;overflow:hidden;gap:0}\n.rep-hero{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:16px 18px;color:var(--heroink);background:linear-gradient(120deg,var(--hero1),var(--hero2) 60%,var(--hero3))}\n.rep-hero b{font-family:var(--display);font-size:30px;letter-spacing:.03em;text-transform:uppercase}\n.rh-right{display:flex;flex-direction:column;align-items:flex-end}\n.rh-right span{font-size:13px;color:var(--herosoft)}\n.rh-right b{font-family:var(--mono);font-size:28px;font-weight:500}\n.rep-body{padding:16px;display:flex;flex-direction:column;gap:14px}\n.rep-head{grid-template-columns:1.4fr 1fr}\n.rep-head .pegrow{grid-column:1/-1}\n.pf>span{background:linear-gradient(135deg,var(--lab),var(--hero2));font-weight:600}\n.pf input,.pf output{background:var(--field);border:1.5px solid var(--line);transition:border-color .2s,box-shadow .2s}\n.pf input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft);outline:none}\n.pf input:placeholder-shown{border-style:dashed}\n.pf output{background:var(--surface2)}\n.pegs{display:flex;flex-wrap:wrap;gap:8px}\n.peg{border-radius:999px;padding:9px 14px;font-size:13px;font-weight:700;letter-spacing:.02em;background:var(--surface2);border:1.5px solid var(--line)}\n.peg:hover{border-color:var(--accent)}\n.peg.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);animation:pop .25s ease}\n.ostat{border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;border:1.5px solid var(--line);transition:background-color .3s,border-color .3s}\n.ostat.ok{background:var(--prod-soft);border-color:var(--prod)}\n.ostat.pend{background:var(--pausa-soft);border-color:var(--pausa)}\n.os-top{display:flex;justify-content:space-between;gap:8px}\n.os-top b{font-family:var(--display);font-size:18px;text-transform:uppercase}\n.ostat .track{height:10px;border-radius:5px;background:var(--surface);overflow:hidden;display:block}\n.ostat .track i{display:block;height:100%;background:var(--prod);transition:width .6s cubic-bezier(.2,.8,.2,1)}\n.ostat.pend .track i{background:var(--pausa)}\n.ostat small{font-size:12px;color:var(--muted)}\n.tool{border-radius:10px}\n.tool.nuevo{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);border-left-color:var(--accent)}\n.tool.nuevo svg{color:var(--accent-ink)}\n.tool.falla{background:var(--falla-soft)}\n.tool.fin{background:var(--surface)}\n.tool.fin:hover{background:var(--falla);color:#fff}.tool.fin:hover svg{color:#fff}\n.rep-head.shake{animation:shake .45s ease}\n.rep-now{border-width:2px;transition:background-color .3s,border-color .3s}\n.rep-now.bump{animation:slidein .45s ease}\n.rn-main{display:flex;flex-direction:column;gap:2px;min-width:0}\n.rep-now .lbl{display:inline-flex;align-items:center;gap:8px}\n.pulse{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--c,var(--prod));box-shadow:0 0 0 0 var(--c,var(--prod));animation:pulse 1.6s infinite}\n.atile{transition:transform .15s,box-shadow .2s,background-color .2s,opacity .2s}\n.atile:hover:not(.lock){transform:translateY(-2px);box-shadow:0 6px 14px -10px var(--c)}\n.atile.on{background:linear-gradient(90deg,var(--cs),var(--surface));}\n.atile small{display:inline-flex;align-items:center;gap:6px}\n.atile.next{animation:glowa 1.8s ease-in-out infinite}\n.atile.lock{filter:grayscale(.6)}\n.guide li{transition:background-color .3s}\n.guide li.done b{animation:pop .35s ease}\ntr.fresh td{animation:flash 1.4s ease}\n.toast{border-radius:10px;box-shadow:0 10px 30px -10px rgba(0,0,0,.4)}\n.toast.in{animation:toastin .3s ease}\n.modal{animation:fade .2s ease}\n.modal .box{animation:rise .25s cubic-bezier(.2,.8,.2,1)}\n@keyframes pop{0%{transform:scale(.92)}60%{transform:scale(1.04)}100%{transform:scale(1)}}\n@keyframes pulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--c,var(--prod)) 60%,transparent)}70%{box-shadow:0 0 0 10px transparent}100%{box-shadow:0 0 0 0 transparent}}\n@keyframes glow{0%,100%{box-shadow:0 0 0 0 rgba(22,163,74,.45)}50%{box-shadow:0 0 0 8px rgba(22,163,74,0)}}\n@keyframes glowa{0%,100%{box-shadow:0 0 0 0 var(--accent-soft)}50%{box-shadow:0 0 0 6px var(--accent-soft)}}\n@keyframes shake{0%,100%{transform:none}20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}\n@keyframes slidein{from{transform:translateY(-8px)}to{transform:none}}\n@keyframes flash{0%{background:var(--accent-soft)}100%{background:var(--surface2)}}\n@keyframes toastin{from{transform:translate(-50%,16px)}to{transform:translate(-50%,0)}}\n@keyframes fade{from{background:rgba(10,18,24,0)}}\n@keyframes rise{from{transform:translateY(18px) scale(.98)}to{transform:none}}\n\n\n/* ===== v7: resumen, envío y gerencia ===== */\n.kpi{position:relative;overflow:hidden;border-top:4px solid var(--c,var(--accent))}\n.kpi[class*=\"g-\"] .v{color:var(--c)}\n.kpis .kpi{transition:transform .2s}\n.kpis .kpi:hover{transform:translateY(-2px)}\n.stackwrap{display:flex;flex-direction:column;gap:8px}\n.stack{display:flex;height:26px;border-radius:8px;overflow:hidden;background:var(--surface2)}\n.stack i{display:block;height:100%;background:var(--c)}\n.legend b{color:var(--ink);margin-left:2px}\n.sendbox{border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:14px;background:var(--surface);border:2px solid var(--prod);box-shadow:0 10px 30px -22px var(--prod)}\n.sendbox.warn{border-color:var(--pausa)}\n.sb-h{display:flex;gap:14px;align-items:center}\n.sb-n{flex:none;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:var(--prod);color:#fff}\n.sendbox.warn .sb-n{background:var(--pausa)}\n.sb-h p{margin:2px 0 0;color:var(--muted);font-size:14px}\n#btnEnviar{background:linear-gradient(120deg,var(--prod),#0e8f4a);border-color:transparent;color:#fff;min-height:64px}\n.okhead{display:flex;align-items:center;gap:14px}\n.okcheck{width:56px;height:56px;flex:none}\n.okcheck circle{fill:var(--prod)}\n.okcheck path{fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:40;stroke-dashoffset:0}\n.ger{margin-bottom:0}\n.ger p{display:flex;align-items:center;gap:8px}\n.vb .col i{background:linear-gradient(180deg,var(--prod),color-mix(in srgb,var(--prod) 60%,var(--accent)))}\n.hb .track i,.stack i{transform-origin:left center}\n.vb .col i{transform-origin:bottom center}\n.anim .hb .track i,.anim .stack i,.anim .rk .track i,.anim .ostat .track i{animation:growx .8s cubic-bezier(.2,.8,.2,1) both}\n.anim .vb .col i{animation:growy .8s cubic-bezier(.2,.8,.2,1) both}\n.anim .kpi{animation:rise .45s ease both}\n.anim .kpi:nth-child(2){animation-delay:.04s}.anim .kpi:nth-child(3){animation-delay:.08s}.anim .kpi:nth-child(4){animation-delay:.12s}.anim .kpi:nth-child(5){animation-delay:.16s}.anim .kpi:nth-child(6){animation-delay:.2s}\n.anim .okcheck circle{animation:pop .4s ease both}\n.anim .okcheck path{animation:draw .5s .25s ease both}\n@keyframes growx{from{transform:scaleX(0)}to{transform:scaleX(1)}}\n@keyframes growy{from{transform:scaleY(0)}to{transform:scaleY(1)}}\n@keyframes draw{from{stroke-dashoffset:40}to{stroke-dashoffset:0}}\n\n\n/* ===== v8: login, hoja tipo foto, costos ===== */\n.login{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);border-radius:16px;overflow:hidden;background:var(--surface);border:1px solid var(--line);box-shadow:0 20px 50px -30px rgba(11,37,69,.5)}\n@media (max-width:860px){.login{grid-template-columns:1fr}}\n.lg-side{padding:28px;display:flex;flex-direction:column;gap:22px;color:var(--heroink);background:linear-gradient(160deg,var(--hero1),var(--hero2) 55%,var(--hero3));position:relative;overflow:hidden}\n.lg-side::after{content:\"\";position:absolute;right:-90px;bottom:-90px;width:280px;height:280px;border-radius:50%;border:40px solid rgba(255,255,255,.06)}\n.lg-side h2{font-size:34px;color:var(--heroink)} .lg-side p{margin:6px 0 0;color:var(--herosoft)}\n.lg-brand{display:flex;align-items:center;gap:12px}\n.lg-logo{width:52px;height:52px;border-radius:12px;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center}\n.lg-logo svg{width:34px;height:24px;fill:none;stroke:#fff;stroke-width:2.4}\n.lg-brand b{font-family:var(--display);font-size:24px;text-transform:uppercase;letter-spacing:.04em;display:block;line-height:1}\n.lg-clock b{font-family:var(--mono);font-size:52px;font-weight:500;line-height:1;display:block}\n.lg-clock span{color:var(--herosoft)}\n.lg-open{display:flex;flex-direction:column;gap:8px;position:relative;z-index:1}\n.lg-cont{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);color:#fff;border-radius:10px;padding:10px 14px}\n.lg-cont:hover{background:rgba(255,255,255,.18)}\n.lg-cont b{font-family:var(--display);font-size:19px;text-transform:uppercase}\n.lg-cont span{font-size:13px;color:var(--herosoft)}\n.lg-card{padding:24px 26px;display:flex;flex-direction:column;gap:4px}\n.lg-t{font-size:24px;margin:0 0 6px}\n.lg-card .step:first-of-type{border-top:0}\n.lg-card .tiles.mq{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}\n.lg-card .mtile{min-height:96px}\n.lg-card .tiles.tt{grid-template-columns:repeat(2,minmax(0,1fr))}\n.rep-sheet.photo .rep-head{grid-template-columns:1.5fr 1fr;gap:10px 26px}\n.rep-sheet.photo .pegrow{grid-column:1/-1}\n.rep-sheet.photo .ostat{grid-column:1/-1;flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px 16px}\n.rep-sheet.photo .ostat .track{flex:1 1 200px}\n.pf.tall>span{font-size:13px}\n.rep-sheet.photo .pf>span{border-radius:10px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)}\n.rep-sheet.photo .rep-bar{border:0;padding:4px 0;gap:14px}\n.rep-sheet.photo .tool{flex-direction:row;font-size:20px;line-height:1.05;padding:12px 20px;min-height:66px;border-left-width:1px}\n.rep-sheet.photo .tool svg{width:34px;height:34px}\n.rep-sheet.photo .tool.nuevo{border-radius:10px 10px 10px 10px}\n@media (max-width:640px){.rep-sheet.photo .rep-bar .spacer{display:none}.rep-sheet.photo .tool{flex:1 1 140px}}\n.cost .kpi .v{font-size:26px}\ntd.pos{color:var(--prod);font-weight:600} td.neg{color:var(--falla);font-weight:600}\n.lockchip{--c:var(--lab);--cs:var(--accent-soft)}\n.linklike{color:var(--accent);font-weight:600;text-decoration:none}\n.linklike:hover{text-decoration:underline}\ninput.money{width:140px;text-align:right;font-family:var(--mono);padding:8px 10px}\nth small{text-transform:none;letter-spacing:0;font-weight:500}\n\n\n.plist{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}\n.pchip{display:inline-flex;align-items:center;gap:4px;background:var(--accent-soft);border:1px solid var(--accent);border-radius:999px;padding:4px 4px 4px 14px;animation:pop .25s ease}\n.pchip b{font-size:14px;font-weight:600}\n.pchip button{border:0;background:transparent;color:var(--falla);font-size:15px;padding:4px 9px;border-radius:999px}\n.pchip button:hover{background:var(--falla-soft)}\n\n\n/* ===== v10: flujo por OC ===== */\n.rep-sheet.photo .rep-head{grid-template-columns:1fr 1fr}\n@media (max-width:760px){.rep-sheet.photo .rep-head{grid-template-columns:1fr}}\n.lockmsg{grid-column:1/-1;margin:0;font-size:13px;background:var(--prep-soft);border:1px solid var(--prep);border-radius:8px;padding:8px 12px}\n.pf input[readonly]{background:var(--surface2);border-style:solid;color:var(--muted)}\n.peg:disabled{opacity:.4;cursor:not-allowed}\n.flow{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:10px;align-items:stretch}\n@media (max-width:760px){.flow{grid-template-columns:1fr}.farrow{display:none}}\n.farrow{align-self:center;font-size:22px;color:var(--muted)}\n.fbtn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:104px;padding:14px 16px;border-radius:12px;border:2px solid var(--c,var(--line));background:var(--surface);border-left-width:8px;transition:transform .15s,box-shadow .2s,background-color .2s,opacity .2s}\n.fbtn em{font-style:normal;font-family:var(--mono);font-size:13px;color:var(--c,var(--muted))}\n.fbtn span{font-family:var(--display);font-size:24px;font-weight:700;text-transform:uppercase;line-height:1.05;color:var(--ink)}\n.fbtn small{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);margin-top:auto}\n.fbtn:hover:not(.off){transform:translateY(-2px);box-shadow:0 10px 22px -14px var(--c,var(--accent))}\n.fbtn.on{background:linear-gradient(120deg,var(--cs),var(--surface))}\n.fbtn.on span{color:var(--c)}\n.fbtn.off{opacity:.45;filter:grayscale(.5)}\n.fbtn.next{animation:glowa 1.8s ease-in-out infinite}\n.fbtn.fprod{--c:var(--prod);border-color:var(--line);border-left-color:var(--muted)}\n.fbtn.fprod.ready{background:linear-gradient(120deg,var(--prod),#0e8f4a);border-color:transparent;animation:glow 2s ease-in-out infinite}\n.fbtn.fprod.ready span,.fbtn.fprod.ready small,.fbtn.fprod.ready em{color:#fff}\n\n\n/* ===== v11: selección de máquina y velocidad ===== */\n.tiles.mq.sel{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}\n.selt{min-height:170px;position:relative;gap:6px}\n.selt svg{width:70px;height:46px}\n.selt b{font-size:26px}\n.selt small{display:inline-flex;align-items:center;gap:6px;font-size:13px}\n.selt .go{font-family:var(--body);font-size:12px;font-weight:700;letter-spacing:.06em;color:var(--accent);opacity:0;transform:translateY(4px);transition:opacity .2s,transform .2s}\n.selt:hover .go,.selt:focus-visible .go{opacity:1;transform:none}\n.selt.open{border-color:var(--pausa);background:var(--pausa-soft)}\n.selt.live{border-color:var(--c);background:linear-gradient(160deg,var(--cs),var(--surface))}\n.selt.live small{color:var(--c)}\n.selt:hover{transform:translateY(-3px);box-shadow:0 14px 30px -18px var(--accent)}\n.backbtn{align-self:flex-end;background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.35);padding:6px 12px;font-size:13px;margin-bottom:4px}\n.backbtn:hover{background:rgba(255,255,255,.24)}\n.gauge{position:relative;height:14px;border-radius:7px;background:var(--surface2);border:1px solid var(--line);min-width:160px}\n.gauge .band{position:absolute;top:0;bottom:0;background:var(--prod-soft);border-left:2px solid var(--prod);border-right:2px solid var(--prod)}\n.gauge .mark{position:absolute;top:-4px;width:6px;height:20px;margin-left:-3px;border-radius:3px;background:var(--prod);box-shadow:0 0 0 2px var(--surface)}\n.gauge .mark.low{background:var(--falla)}\n.anim .gauge .mark{animation:slidex .8s cubic-bezier(.2,.8,.2,1) both}\n@keyframes slidex{from{left:0}}\n\n\n/* ===== v12: nueva producción y cierre del día ===== */\n.dayclose{display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:space-between;border-radius:14px;padding:16px 18px;background:var(--surface);border:2px solid var(--accent);box-shadow:0 10px 30px -24px var(--accent)}\n.dayclose.sent{border-color:var(--prod)}\n.dc-txt{display:flex;flex-direction:column;gap:2px;min-width:0}\n.dc-txt .eyebrow{color:var(--accent)}\n.dc-txt b{font-family:var(--display);font-size:22px;text-transform:uppercase}\n.dc-txt span:last-child{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}\n#btnCierre{background:linear-gradient(120deg,var(--lab),var(--accent));border-color:transparent;min-height:60px}\n.cdate{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--herosoft)}\n.cdate input{width:auto;padding:6px 8px;font-size:14px;background:rgba(255,255,255,.95);color:#0f1b2d}\ntr.totrow td{background:var(--accent-soft);border-top:2px solid var(--accent)}\n.modal .okcheck circle{fill:var(--prod);animation:pop .4s ease both}\n.modal .okcheck path{animation:draw .5s .25s ease both}\n.okcheck{width:56px;height:56px}\n#btnEnviarDia{background:linear-gradient(120deg,var(--prod),#0e8f4a);border-color:transparent;color:#fff;min-height:64px}\n#btnEnviarDia:disabled{background:var(--muted);opacity:.6}\n\n\n/* ===== v13: clave y gerencia simple ===== */\n.lockwrap{display:flex;justify-content:center;padding-block:30px}\n.lk-card{width:100%;max-width:420px;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:28px;display:flex;flex-direction:column;gap:12px;align-items:stretch;box-shadow:0 20px 50px -30px rgba(11,37,69,.6);text-align:center}\n.lk-card .eyebrow{color:var(--accent)}\n.lk-card h2{font-size:30px}\n.lk-card p{margin:0;color:var(--muted)}\n.lk-card form{display:flex;flex-direction:column;gap:10px;text-align:left}\n.lk-card input{font-size:22px;letter-spacing:.2em;text-align:center}\n.lk-card.shake{animation:shake .45s ease}\n.lk-ic{align-self:center;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--lab),var(--accent))}\n.lk-ic svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round}\n.wl-clock .backbtn{margin-bottom:8px}\n.plain .frases{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n.frases li{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:var(--surface2)}\n.frases li p{margin:0;font-size:15px;line-height:1.5}\n.frases .fi{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;background:var(--muted)}\n.fr-ok .fi{background:var(--prod)} .fr-info .fi{background:var(--prep)} .fr-warn .fi{background:var(--pausa)} .fr-bad .fi{background:var(--falla)}\n.fr-bad{background:var(--falla-soft)!important} .fr-warn{background:var(--pausa-soft)!important}\n.hintg{margin:-4px 0 12px;font-size:13px}\n.mcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}\n.mcard{background:var(--surface);border:1px solid var(--line);border-top:6px solid var(--muted);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px}\n.mcard.s-verde{border-top-color:var(--prod)} .mcard.s-rojo{border-top-color:var(--falla)}\n.mc-h{display:flex;justify-content:space-between;align-items:center;gap:8px}\n.mc-h b{font-family:var(--display);font-size:22px;text-transform:uppercase}\n.sem{font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--surface2);color:var(--muted)}\n.s-verde .sem{background:var(--prod-soft);color:var(--prod)} .s-rojo .sem{background:var(--falla-soft);color:var(--falla)}\n.mc-big{display:flex;align-items:baseline;gap:8px}\n.mc-big b{font-family:var(--display);font-size:36px;color:var(--prod)}\n.mc-big span{color:var(--muted);font-size:13px}\n.mc-row{display:flex;justify-content:space-between;gap:8px;font-size:14px;border-top:1px dashed var(--line);padding-top:6px}\n.mc-row span{color:var(--muted)}\n.mc-row b.pos{color:var(--prod)} .mc-row b.neg{color:var(--falla)}\n.mc-rng{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:-4px}\n.mc-note{margin:0;font-size:12px;background:var(--pausa-soft);border-radius:8px;padding:6px 8px}\n.mcard .gauge{min-width:0}\ndetails.more{border:2px dashed var(--line);border-radius:14px;background:var(--surface)}\ndetails.more>summary{cursor:pointer;list-style:none;padding:16px 18px;display:flex;flex-direction:column;gap:2px}\ndetails.more>summary::-webkit-details-marker{display:none}\ndetails.more>summary span{font-family:var(--display);font-size:20px;font-weight:700;text-transform:uppercase;color:var(--accent)}\ndetails.more>summary span::before{content:\"▸ \";display:inline-block;transition:transform .2s}\ndetails.more[open]>summary span::before{transform:rotate(90deg)}\ndetails.more>summary small{color:var(--muted)}\n.more-b{padding:0 16px 16px;display:flex;flex-direction:column;gap:18px}\n\n\n.revisar{border:2px solid var(--falla);background:var(--falla-soft)}\n.revisar .tbl{background:var(--surface)}\n\n\n.soloc{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;justify-content:flex-end;font-size:13px;color:var(--muted);margin-top:-4px}\n.soloc button{border:1.5px solid var(--prep);color:var(--prep);background:var(--prep-soft);font-weight:700}\n.chip.soloc-c{--c:var(--prep);--cs:var(--prep-soft)}\n\n@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n/* troquelados: descartonado aparte */\n.flow.fd{grid-template-columns:1fr auto 1fr}\n.descap{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:16px;padding:14px 16px;border:1.5px dashed var(--pausa);border-radius:12px;background:var(--pausa-soft)}\n.descap>div{flex:1 1 260px;display:flex;flex-direction:column;gap:2px}\n.descap>div b{font-family:var(--display);font-size:22px;text-transform:uppercase;color:var(--ink)}\n.descap>div span{font-size:14px;color:var(--muted)}\n.descap .dtile{flex:0 1 280px;min-height:0;padding:14px 18px;--c:var(--pausa)}\n/* troquelados: 4 pasos */\n.flow{grid-template-columns:1fr auto 1fr auto 1fr auto 1fr}\n.flow .fbtn span{font-size:21px}\n@media (max-width:980px){.flow{grid-template-columns:1fr 1fr}.flow .farrow{display:none}.flow.fd{grid-template-columns:1fr 1fr}}\n@media (max-width:560px){.flow,.flow.fd{grid-template-columns:1fr}}";
const FUENTES = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap';

/* ===== Base de datos local (cuando no se está dentro de Claude) ===== */
const DB_KEY = 'trq.react.db.v1';
const SEMILLA = {
  'config/general': {
    maquinas: ['PLANAS 1 MANDIBULA GRANDE', 'PLANAS MANDIBULA PEQUEÑA', 'HEIDELBERG-MINERVA I', 'HEIDELBERG-MINERVA II', 'BOBST SP', 'HEIDELBERG-CILINDRICA'],
    correoGerencia: '', correoCalidad: 'calidad@mundografic.com', personal: []
  }
};

let dbLocal = null;
function crearDbLocal() {
  if (dbLocal) return dbLocal;
  const clon = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
  const leer = () => { try { return JSON.parse(localStorage.getItem(DB_KEY)) || null } catch (e) { return null } };
  let st = leer();
  if (!st) { st = clon(SEMILLA); try { localStorage.setItem(DB_KEY, JSON.stringify(st)) } catch (e) {} }
  const subs = new Set();
  const guardar = () => { try { localStorage.setItem(DB_KEY, JSON.stringify(st)) } catch (e) {} };
  const avisar = () => subs.forEach(f => { try { f() } catch (e) { console.error(e) } });
  const cambio = () => { guardar(); avisar() };
  // sincroniza entre pestañas del mismo navegador
  window.addEventListener('storage', e => { if (e.key === DB_KEY) { st = leer() || {}; avisar() } });

  const snapDoc = p => ({ id: p.split('/').pop(), exists: Object.prototype.hasOwnProperty.call(st, p), data: () => clon(st[p]) });
  const escuchar = f => { subs.add(f); setTimeout(f, 0); return () => subs.delete(f) };

  const doc = p => ({
    id: p.split('/').pop(), path: p,
    get: async () => snapDoc(p),
    set: async (d, o) => { st[p] = o && o.merge ? { ...(st[p] || {}), ...clon(d) } : clon(d); cambio() },
    update: async d => {
      if (!(p in st)) { const e = new Error('El documento no existe'); e.code = 'not-found'; throw e }
      st[p] = { ...st[p], ...clon(d) }; cambio()
    },
    delete: async () => { delete st[p]; cambio() },
    onSnapshot: (cb, err) => escuchar(() => cb(snapDoc(p)))
  });

  const consulta = (col, orden, lim) => {
    const correr = () => {
      let docs = Object.keys(st)
        .filter(k => k.startsWith(col + '/') && !k.slice(col.length + 1).includes('/'))
        .map(k => ({ id: k.slice(col.length + 1), exists: true, data: () => clon(st[k]), _v: st[k] }));
      if (orden) {
        const [f, dir] = orden, s = dir === 'desc' ? -1 : 1;
        docs.sort((a, b) => { const x = a._v[f], y = b._v[f]; return x === y ? 0 : (x > y ? s : -s) });
      }
      if (lim) docs = docs.slice(0, lim);
      return { docs, size: docs.length, empty: !docs.length, forEach: fn => docs.forEach(fn) };
    };
    return {
      orderBy: (f, dir = 'asc') => consulta(col, [f, dir], lim),
      limit: n => consulta(col, orden, n),
      get: async () => correr(),
      onSnapshot: (cb, err) => escuchar(() => cb(correr()))
    };
  };

  dbLocal = { doc, collection: c => consulta(c) };
  return dbLocal;
}

const usuarioLocal = { canEdit: async () => true };
const descargasLocal = {
  save: async ({ filename, data }) => {
    const blob = data instanceof Blob ? data : new Blob([data], {
      type: /\.xlsx$/i.test(filename) ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        : /\.csv$/i.test(filename) ? 'text/csv;charset=utf-8' : 'application/octet-stream'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
};

/* Envuelve la base para poder cancelar las suscripciones al desmontar */
function envolverDb(db, ctl) {
  const envolver = obj => new Proxy(obj, {
    get(t, prop) {
      const v = t[prop];
      if (typeof v !== 'function') return v;
      return (...args) => {
        if (prop === 'onSnapshot' && ctl.muerto) return () => {};
        const r = v.apply(t, args);
        if (prop === 'onSnapshot' && typeof r === 'function') { ctl.subs.push(r); return r }
        return r && typeof r === 'object' && typeof r.then !== 'function' ? envolver(r) : r;
      };
    }
  });
  return envolver(db);
}

/* ===== Lógica del sistema (sin cambios respecto al original) ===== */
function iniciarApp(opciones) {
  const ctl = { muerto: false, subs: [], oyentes: [], intervalos: [] };
  const addEventListener = (t, f, o) => { window.addEventListener(t, f, o); ctl.oyentes.push([window, t, f, o]) };
  const docOn = (t, f, o) => { document.addEventListener(t, f, o); ctl.oyentes.push([document, t, f, o]) };
  const setInterval = (f, ms) => { const id = window.setInterval(f, ms); ctl.intervalos.push(id); return id };
  const __usar = async n => {
    let r = null;
    if (n === 'db' && opciones.baseDatos) r = opciones.baseDatos;
    else if (window.claude && window.claude.use) r = await window.claude.use(n).catch(() => null);
    else if (opciones.modoLocal !== false) r = n === 'db' ? crearDbLocal() : n === 'user' ? usuarioLocal : n === 'downloads' ? descargasLocal : null;
    if (r && n === 'db') r = envolverDb(r, ctl);
    return r;
  };

  /* ===== Catálogos ===== */
  const ACTS=[
   {k:'cuadre',c:'01',n:'Cuadre / Preparación máquina',g:'prep',orden:true},
   {k:'produccion',c:'02',n:'Troquelado',g:'prod',orden:true,prod:true},
   {k:'descartonado',c:'03',n:'Descartonado',g:'pausa',orden:true}
  ];
  const ACT=Object.fromEntries(ACTS.map(a=>[a.k,a]));
  const GRUPOS={prod:'Troquelado',prep:'Cuadre',pausa:'Descartonado',falla:'Paradas por falla'};
  const ES_TRAB=k=>k==='cuadre'||k==='produccion'||k==='descartonado';
  const nomProc=()=>'troquelado';
  const DESC='DESCARTONADO';const esD=()=>!!(T&&T.maquina===DESC);
  const PEGADOS=[];
  const DEFECTOS=['Corte incompleto / mal troquelado','Fuera de registro / descuadre','Hendido o doblez deficiente','Rayado / marcado','Arrugado o aplastado','Rotura al descartonar','Defecto de impresión','Color diverso','Falta de cantidad','Otro'];
  const DEF_CFG={maquinas:['PLANAS 1 MANDIBULA GRANDE','PLANAS MANDIBULA PEQUEÑA','HEIDELBERG-MINERVA I','HEIDELBERG-MINERVA II','BOBST SP','HEIDELBERG-CILINDRICA'],correoGerencia:'',correoCalidad:'calidad@mundografic.com',personal:[]};

  /* ===== Estado ===== */
  let DB=null,USER=null,DL=null,canAdmin=false;
  let CFG={...DEF_CFG};
  let T=null;              // turno activo en este equipo
  let TURNOS=[];           // todos (para gerencia)
  let fase='registro';     // registro | resumen | enviado
  let loaded=false;
  const now=()=>Date.now();
  const $=s=>document.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const pad=n=>String(n).padStart(2,'0');
  const hoy=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const hhmm=iso=>{if(!iso)return '';const d=new Date(iso);return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
  const fmtH=min=>{min=Math.round(min||0);return `${Math.floor(min/60)}:${pad(min%60)}`};
  const fmtN=n=>Math.round(n||0).toLocaleString('es-EC');
  const fmtP=x=>(isFinite(x)?(x*100).toFixed(1):'0.0')+'%';
  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};

  function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;t.classList.remove('in');void t.offsetWidth;t.classList.add('in');clearTimeout(toast._t);toast._t=setTimeout(()=>t.hidden=true,3200)}
  function setSync(s,txt){$('#syncDot').className='dot '+s;$('#syncTxt').textContent=txt}

  /* ===== Cálculos ===== */
  function durMin(a,t=now()){const i=Date.parse(a.inicio);const f=a.fin?Date.parse(a.fin):t;return isFinite(i)&&isFinite(f)?Math.max(0,(f-i)/60000):0}
  const VEL_DESC=20000;const VEL_TOPE=10000; // pliegos/h: ninguna troqueladora pasa de esto (máx. tabla 5.000 × 2)
  function dudoso(a,maq){if(!a||a.k!=='produccion'||!a.fin)return '';const m=durMin(a),b=+a.buenas||0;if(!b)return '';
    if(m<2)return 'Producción de menos de 2 minutos';
    const tope=maq&&+PRECIOS.vmax[maq]?Math.max(+PRECIOS.vmax[maq]*1.5,1):VEL_TOPE,v=b/(m/60);
    if(v>tope)return `Velocidad imposible: ${fmtN(v)} pliegos/h`;return ''}
  function resumen(list,t=now()){
    const r={total:0,g:{prod:0,prep:0,pausa:0,falla:0},act:{},buenas:0,contador:0,defectos:0,defT:{},ord:{}};
    for(const a of list){const d=ACT[a.k];if(!d)continue;const m=durMin(a,t);r.total+=m;r.g[d.g]+=m;r.act[a.k]=(r.act[a.k]||0)+m;
      let o=null;if(a.orden){o=r.ord[a.orden]||(r.ord[a.orden]={orden:a.orden,cliente:a.cliente||'',producto:a.producto||'',pegado:a.pegado||'',cant:a.cantOrden||'',cuadre:0,prod:0,buenas:0,defectos:0});
        if(a.cliente)o.cliente=a.cliente;if(a.producto)o.producto=a.producto;if(a.pegado)o.pegado=a.pegado;if(a.cantOrden)o.cant=a.cantOrden}
      if(o&&d.g==='prep')o.cuadre+=m;if(o&&d.g==='pausa')o.desc=(o.desc||0)+m;
      if(d.prod&&!dudoso(a)&&a.fin){r.bV=(r.bV||0)+(+a.buenas||0);r.mV=(r.mV||0)+m}
      if(d.prod){const b=+a.buenas||0;r.buenas+=b;r.contador+=+a.contador||0;let df=0;for(const x of a.defectos||[]){const c=+x.c||0;df+=c;r.defT[x.t]=(r.defT[x.t]||0)+c}r.defectos+=df;if(o){o.prod+=m;o.buenas+=b;o.defectos+=df}}}
    r.vel=r.mV?r.bV/(r.mV/60):0;
    r.merma=(r.buenas+r.defectos)?r.defectos/(r.buenas+r.defectos):0;
    r.disp=r.total?r.g.prod/r.total:0;
    return r;
  }
  function acumOrden(orden,excl){let s=0;const add=a=>{if(a.k==='produccion'&&a.orden===orden&&a.id!==excl)s+=+a.buenas||0};for(const t of TURNOS){if(T&&t.id===T.id)continue;(t.acts||[]).forEach(add)}if(T)T.acts.forEach(add);return s}
  function avanceOrdenes(turnos){const m={};for(const t of turnos)for(const a of t.acts||[]){if(!a.orden)continue;const o=m[a.orden]||(m[a.orden]={orden:a.orden,cliente:'',producto:'',cant:0,buenas:0,defectos:0,ult:''});if(a.cliente)o.cliente=a.cliente;if(a.producto)o.producto=a.producto;if(+a.cantOrden)o.cant=+a.cantOrden;if(a.k==='produccion'){o.buenas+=+a.buenas||0;o.defectos+=(a.defectos||[]).reduce((s,x)=>s+(+x.c||0),0)}if(t.fecha>o.ult)o.ult=t.fecha}return Object.values(m).sort((a,b)=>b.ult.localeCompare(a.ult))}
  function estadoOrden(o){if(!o.cant)return['abierto','Sin cantidad OC'];const r=o.buenas/o.cant;if(r>1.1)return['falla-c','Excede OC'];if(r>=1)return['enviado','Completa'];return['abierto','Pendiente']}
  const actual=()=>T&&T.acts.length?T.acts[T.acts.length-1]:null;

  /* ===== Guardado ===== */
  let saveTimer,dirty=false,chain=Promise.resolve();
  function save(inmediato){dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(flush,inmediato?0:700)}
  function flush(){
    clearTimeout(saveTimer);
    if(!dirty||!T)return chain;dirty=false;
    const body=JSON.parse(JSON.stringify(T));const id=body.id;delete body.id;body.actualizado=new Date().toISOString();
    chain=chain.then(async()=>{
      if(!DB){setSync('err','Sin base de datos: no se guarda');return}
      setSync('busy','Guardando…');
      try{await DB.doc('turnos/'+id).set(body);setSync('ok','Guardado '+hhmm(body.actualizado))}
      catch(e){
        if(e&&e.code==='unavailable'){dirty=true;setSync('busy','Reintentando…');setTimeout(flush,1500+Math.random()*1000)}
        else if(e&&e.code==='invalid_argument'){setSync('err','Sin permiso para guardar');toast('No tienes permiso para guardar. Pide acceso de Colaborador al responsable.')}
        else{setSync('err','Error al guardar');toast('No se pudo guardar: '+(e&&e.message||'error'))}
      }});
    return chain;
  }

  /* ===== Router ===== */
  function vista(){const h=(location.hash||'').slice(1);return ['registro','gerencia','ajustes'].includes(h)?h:'registro'}
  function render(){
    const v=vista();
    document.querySelectorAll('nav a').forEach(a=>{if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    $('#navAjustes').hidden=!canAdmin;
    const app=$('#app');
    const key=v+(T?fase:'inicio');app.classList.toggle('anim',key!==render._k);render._k=key;
    if(v==='gerencia')app.innerHTML=GER_OK?vGerencia():vClave('Gerencia');
    else if(v==='ajustes')app.innerHTML=GER_OK?vAjustes():vClave('Ajustes');
    else app.innerHTML=vRegistro();
    bind(v);
  }
  addEventListener('hashchange',render);

  /* ===== Vista: Registro ===== */
  const PASOS=[['OC','Llena <b>OC, Cliente, Detalle, Cantidad de pliegos</b> y el <b>Responsable</b>.'],['Cuadre','Toca <b>INICIAR CUADRE</b> cuando empieces a preparar la máquina.'],['Troquelado','Cuando la máquina esté lista, toca <b>INICIAR TROQUELADO</b>.'],['Finalizar','Si la OC lleva descartonado toca <b>INICIAR DESCARTONADO</b> (se registra el conteo de pliegos). Al terminar toca <b>FINALIZAR PRODUCCIÓN</b>.']];
  const PASOS_D=[['OC','Llena <b>OC, Cliente, Detalle, Cantidad de pliegos</b> y el <b>Responsable</b>.'],['Descartonado','Toca <b>INICIAR DESCARTONADO</b> cuando empiecen a descartonar.'],['Finalizar','Al terminar toca <b>FINALIZAR DESCARTONADO</b> y registra los pliegos descartonados.']];
  function nombresResp(){const c={};for(const t of TURNOS)for(const a of t.acts||[])if(a.pegado)c[a.pegado]=(c[a.pegado]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,30).map(x=>x[0])}
  function ordenLista(o){return !!(o&&o.orden&&+o.cant>0&&o.pegado)}
  function pasoActual(){const o=T.ordenActual||{},cur=actual(),run=cur&&!cur.fin?cur:null;if(esD())return run?3:ordenLista(o)?2:1;if(run&&(run.k==='produccion'||run.k==='descartonado'))return 4;if(run&&run.k==='cuadre')return 3;if(!ordenLista(o))return 1;return 2}
  const SV={"FIN": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3v9M6.3 7.3a8 8 0 1 0 11.4 0\"/></svg>", "PLUS": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg>", "MANT": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z\"/></svg>", "MAQ": "<svg viewBox=\"0 0 48 32\" aria-hidden=\"true\"><rect x=\"2\" y=\"18\" width=\"44\" height=\"8\" rx=\"2\"/><path d=\"M8 18V9h12l4 4h16v5\"/><circle cx=\"10\" cy=\"29\" r=\"2\"/><circle cx=\"38\" cy=\"29\" r=\"2\"/></svg>", "SOL": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>", "LUNA": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z\"/></svg>"};
  const hora=()=>{const d=new Date();return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
  const fechaLarga=()=>{try{const f=new Date().toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long'});return f.charAt(0).toUpperCase()+f.slice(1)}catch(e){return hoy()}};
  let LAST=null;
  function tileAct(a,run,ok){const on=run&&run.k===a.k,lk=a.orden&&!on;
    return `<button class="atile g-${a.g}${on?' on':''}${lk&&!ok?' lock':''}" data-act="${a.k}"><em>${a.c}</em><span>${esc(a.n)}</span>${on?'<small><i class="pulse"></i>EN CURSO</small>':lk?`<small class="lk" ${ok?'hidden':''}>Completa la orden</small>`:''}</button>`}
  function gruposAct(run,ok){const porCod=(x,y)=>x.c.localeCompare(y.c);
    return `<div class="agroup"><span class="glab">Trabajo</span><div class="atiles work">${ACTS.filter(a=>a.g==='prep'||a.g==='prod').map(a=>tileAct(a,run,ok)).join('')}</div></div>
    <div class="agroup"><span class="glab">Pausas</span><div class="atiles">${ACTS.filter(a=>a.g==='pausa').sort(porCod).map(a=>tileAct(a,run,ok)).join('')}</div></div>
    <div class="agroup"><span class="glab">Paradas por falla</span><div class="atiles">${ACTS.filter(a=>a.g==='falla').sort(porCod).map(a=>tileAct(a,run,ok)).join('')}</div></div>`}
  function vRegistro(){
    let h='';
    if(!DB&&loaded)h+=`<div class="banner">Esta vista no está conectada a la base de datos. Puedes probar el registro, pero no se guardará ni llegará a Gerencia.</div>`;
    if(!T)return h+(CIERRE?vCierre():vInicio());
    if(fase==='enviado')return h+vEnviado();
    if(fase==='resumen')return h+vResumenTurno();
    const cur=actual(),run=cur&&!cur.fin?cur:null,d=run?ACT[run.k]:null;
    const o=T.ordenActual||{},r=resumen(T.acts);
    const ocRun=run&&run.orden?run.orden:'';
    h+=`<section class="rep-sheet photo">
      <div class="rep-hero"><div><span class="eyebrow">Mundografic · Troquelados</span><b>${esD()?'Descartonado':'Reporte de '+esc(T.maquina)}</b></div>
        <div class="rh-right"><button type="button" class="backbtn btnMaqs">◂ Máquinas</button><span>${esc(T.fecha===hoy()?fechaLarga():T.fecha)}</span><b class="num" data-clock>${hora()}</b></div></div>
      <div class="rep-body">
      <div class="rep-head" id="repHead">
        <div class="rep-col">
          <label class="pf"><span>OC</span><input id="oOrden" inputmode="numeric" value="${esc(o.orden||'')}" placeholder="Nº de orden" autocomplete="off"></label>
          <label class="pf"><span>Cliente</span><input id="oCliente" value="${esc(o.cliente||'')}" autocomplete="off"></label>
        </div>
        <div class="rep-col">
          <label class="pf"><span>Detalle</span><input id="oProducto" value="${esc(o.producto||'')}" placeholder="Producto / trabajo" autocomplete="off"></label>
          <label class="pf"><span>Cantidad</span><input id="oCant" inputmode="numeric" value="${esc(o.cant||'')}" placeholder="Pliegos de la OC" autocomplete="off"></label>
        </div>
        <div class="pegrow"><label class="pf"><span>Responsable</span><input id="oResp" list="respList" value="${esc(o.pegado||'')}" placeholder="Quién hace el trabajo" autocomplete="off"></label><datalist id="respList">${nombresResp().map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div>
        <div class="ostat" id="oStat" aria-live="polite"></div>
        <p class="lockmsg" id="lockMsg" hidden>La OC está en producción. Para cambiar de OC primero toca <b>FINALIZAR PRODUCCIÓN</b>.</p>
      </div>
      ${esD()?'<p class="muted" style="margin:0">Registra aquí el descartonado que <b>no se hizo el mismo día</b> o que se hizo <b>fuera del proceso</b> de la troqueladora.</p>':''}
      <div class="flow${esD()?' fd':''}">
        <button type="button" class="fbtn g-prep" id="bCuadre" ${esD()?'hidden':''}><em>01</em><span id="bCuadreT">Iniciar cuadre</span><small id="bCuadreS"></small></button>
        <span class="farrow" aria-hidden="true" ${esD()?'hidden':''}>▸</span>
        <button type="button" class="fbtn g-prod" id="bPegado" ${esD()?'hidden':''}><em>02</em><span id="bPegadoT">Iniciar troquelado</span><small id="bPegadoS"></small></button>
        <span class="farrow" aria-hidden="true" ${esD()?'hidden':''}>▸</span>
        <button type="button" class="fbtn g-pausa" id="bDesc"><em>${esD()?'01':'03'}</em><span id="bDescT">Iniciar descartonado</span><small id="bDescS">Opcional</small></button>
        <span class="farrow" aria-hidden="true">▸</span>
        <button type="button" class="fbtn fprod" id="bFinProd"><em>✓</em><span>${esD()?'Finalizar descartonado':'Finalizar producción'}</span><small>${esD()?'Registra los pliegos descartonados':'Cierra la OC con su conteo de pliegos'}</small></button>
      </div>
      <div class="soloc" id="soloCuadre" hidden><span>¿Solo se cuadró la máquina y hoy no se va a troquelar esta OC?</span><button type="button" id="bFinCuadre">■ Terminar cuadre sin producir</button></div>
      <div id="guideBox"></div>
      <div class="rep-now ${d?'g-'+d.g:''} ${run&&run.id===LAST?'bump':''}">
        <div class="rn-main"><span class="lbl">${run?'<i class="pulse"></i>':''}En curso</span><b>${d?esc(d.c+' '+d.n):'Ninguna actividad'}</b>
        <span class="kv">${run?`desde <strong class="num">${hhmm(run.inicio)}</strong>${ocRun?` · OC <strong>${esc(ocRun)}</strong> · tiempo total de la OC <strong class="num" data-octot="${esc(ocRun)}">${fmtH(T.acts.filter(a=>a.orden===ocRun).reduce((s,a)=>s+durMin(a),0))}</strong>`:''}`:(esD()?'Llena la OC y toca INICIAR DESCARTONADO para empezar a contar el tiempo.':'Llena la OC y toca INICIAR CUADRE para empezar a contar el tiempo.')}</span></div>
        <span class="clock" data-live="${run?esc(run.inicio):''}">${run?fmtClock(durMin(run)):'--:--:--'}</span>
      </div>
      <div class="row"><h3 style="margin:0">Registro del día</h3><span class="spacer"></span><span class="muted" style="font-size:13px">Las horas se registran solas. <b>Editar</b> solo cambia observación o conteo.</span></div>
      ${tablaActs(T.acts,true)}
      <div class="rep-foot"><span>Total horas <strong class="num" data-total>${fmtH(r.total)}</strong></span><span>Unidades buenas <strong class="num">${fmtN(r.buenas)}</strong></span><span>Defectos <strong class="num">${fmtN(r.defectos)}</strong></span></div>
      <div class="row"><span class="spacer"></span><button class="tool btnMaqs">${SV.MAQ}<span>${esD()?'Volver a máquinas':'Nueva producción · otra máquina'}</span></button></div>
      </div>
    </section>`;
    return h;
  }
  function updOrdenUI(){
    if(!T||!$('#oStat'))return;
    const o=T.ordenActual||{},ok=ordenLista(o),cur=actual(),run=cur&&!cur.fin?cur:null;
    const falta=[!o.orden&&'OC',!(+o.cant>0)&&'cantidad',!o.pegado&&'responsable'].filter(Boolean);
    const prev=o.orden?acumOrden(o.orden):0,pct=+o.cant>0?Math.min(1,prev/(+o.cant)):0;
    const st=$('#oStat');st.className='ostat '+(ok?'ok':'pend');
    st.innerHTML=ok?`<div class="os-top"><b>✓ OC lista</b><span class="num">${fmtN(prev)} / ${fmtN(o.cant)}</span></div><span class="track"><i style="width:${(pct*100).toFixed(1)}%"></i></span><small>Faltan <b class="num">${fmtN(Math.max(0,o.cant-prev))}</b> pliegos para completar la OC</small>`
      :`<div class="os-top"><b>Completa la OC</b><span class="num">${3-falta.length}/3</span></div><span class="track"><i style="width:${((3-falta.length)/3*100).toFixed(0)}%"></i></span><small>Falta: ${falta.join(', ')}</small>`;
    const lock=!!(run&&run.orden);
    ['oOrden','oCliente','oProducto','oCant','oResp'].forEach(id=>{const el=$('#'+id);if(el)el.readOnly=lock});
    document.querySelectorAll('[data-peg]').forEach(b=>b.disabled=lock&&!b.classList.contains('on'));
    $('#lockMsg').hidden=!lock;
    const bc=$('#bCuadre'),bp=$('#bPegado'),bf=$('#bFinProd');
    const cRun=run&&run.k==='cuadre',pRun=run&&run.k==='produccion',dRun=run&&run.k==='descartonado',np=nomProc(o.pegado),NP=np.toUpperCase();
    bc.classList.toggle('on',!!cRun);bc.classList.toggle('off',!ok||(!!run&&!cRun));
    $('#bCuadreT').textContent=cRun?'Cuadre en curso':'Iniciar cuadre';$('#bCuadreS').innerHTML=cRun?'<i class="pulse"></i>contando tiempo':(!ok?'Primero completa la OC':run?'':'Preparación de máquina');
    bp.classList.toggle('on',!!pRun);bp.classList.toggle('off',!ok||!!pRun||!!dRun);
    $('#bPegadoT').textContent=pRun?'Troquelado en curso':cRun?'Terminar cuadre e iniciar '+np:'Iniciar '+np;
    $('#bPegadoS').innerHTML=pRun?'<i class="pulse"></i>contando tiempo':(!ok?'Primero completa la OC':dRun?'':'Producción de la OC');
    const bd=$('#bDesc');bd.classList.toggle('on',!!dRun);bd.classList.toggle('off',!(pRun||dRun));
    $('#bDescT').textContent=dRun?'Descartonado en curso':'Iniciar descartonado';
    $('#bDescS').innerHTML=dRun?'<i class="pulse"></i>contando tiempo':pRun?'Opcional · pide el conteo de pliegos':'Opcional · después del '+np;
    bf.classList.toggle('off',!(pRun||dRun));bf.classList.toggle('ready',!!(pRun||dRun));
    if(esD()){bd.classList.toggle('off',!ok||!!dRun);$('#bDescS').innerHTML=dRun?'<i class="pulse"></i>contando tiempo':(!ok?'Primero completa la OC':'Descartonado de la OC')}
    const sc=$('#soloCuadre');if(sc)sc.hidden=!cRun;
    const lm=$('#lockMsg');if(lm&&lock)lm.innerHTML=esD()?'El descartonado está en curso. Para cambiar de OC primero toca <b>FINALIZAR DESCARTONADO</b>.':cRun?`La OC está en cuadre. Para cambiar de OC toca <b>INICIAR ${NP}</b> y luego <b>FINALIZAR PRODUCCIÓN</b>, o <b>TERMINAR CUADRE SIN PRODUCIR</b>.`:'La OC está en producción. Para cambiar de OC primero toca <b>FINALIZAR PRODUCCIÓN</b>.';
    const p=pasoActual();
    const PS=esD()?PASOS_D:PASOS;
    bc.classList.toggle('next',p===2);bp.classList.toggle('next',p===3);bf.classList.toggle('next',esD()?p===3:p===4);if(esD())bd.classList.toggle('next',p===2);
    $('#guideBox').innerHTML=`<ol class="guide" aria-label="Pasos">${PS.map(([t],i)=>`<li class="${i+1<p?'done':i+1===p?'cur':''}"><b>${i+1<p?'✓':i+1}</b><span>${t}</span></li>`).join('')}</ol><div class="todo"><span>AHORA</span><p>${PS[p-1][1]}</p></div>`;
  }
  function terminarCuadre(){
    const cur=actual();if(!cur||cur.fin||cur.k!=='cuadre'){toast('No hay un cuadre en curso');return}
    const ops=['Producción continúa otro día','Falta material','Cambio de prioridad / otra OC','Falla de máquina','Solo prueba de arte / muestra','Otro'];
    modal(`<h2>Terminar solo el cuadre</h2><p class="muted" style="margin:0">OC <b>${esc(cur.orden||'')}</b> · ${esc(cur.producto||'')} · cuadre desde ${hhmm(cur.inicio)} (${fmtH(durMin(cur))} h). Se guarda el tiempo de cuadre y la OC queda como <b>Solo cuadre</b>, sin conteo de pliegos.</p>
      <span class="flab">¿Por qué no se produce?</span><div class="chips">${ops.map(o=>`<button type="button" class="nchip" data-op="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <label class="f">Motivo<input id="tcTxt" placeholder="Toca un motivo o escríbelo"></label><p id="tcErr" class="err" hidden>Toca o escribe el motivo.</p>
      <div class="row"><button id="tcNo">Cancelar</button><span class="spacer"></span><button class="primary big" id="tcOk">Terminar cuadre</button></div>`);
    document.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const i=$('#tcTxt');i.value=b.dataset.op==='Otro'?'':b.dataset.op;document.querySelectorAll('[data-op]').forEach(x=>x.classList.toggle('on',x===b));i.focus()});
    $('#tcNo').onclick=cerrarModal;
    $('#tcOk').onclick=()=>{const m=$('#tcTxt').value.trim();if(!m){$('#tcErr').hidden=false;return}
      cur.fin=new Date().toISOString();cur.obs=('Solo cuadre: '+m).slice(0,200);cur.soloCuadre=true;const oc=cur.orden,min=durMin(cur);T.ordenActual={};LAST=null;save(true);render();
      modal(`<div class="okhead"><svg class="okcheck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><div><h2 style="margin:0">Cuadre terminado</h2><p class="muted" style="margin:2px 0 0">OC <b>${esc(oc)}</b> · ${esc(T.maquina)} · ${fmtH(min)} h de cuadre · ${esc(m)}</p></div></div>
        <div class="row"><button id="fpSeguir">Otra OC en ${esc(T.maquina)}</button><span class="spacer"></span><button class="primary big" id="fpNueva">Nueva producción ▸</button></div>`);
      $('#fpSeguir').onclick=()=>{cerrarModal();const f=$('#oOrden');if(f)f.focus()};
      $('#fpNueva').onclick=()=>{cerrarModal();salirMaquina()}};
  }
  function finalizarProd(){
    const cur=actual();if(!cur||cur.fin||!(cur.k==='produccion'||cur.k==='descartonado')){toast('No hay troquelado ni descartonado en curso');return}
    const cierra=()=>{cur.fin=new Date().toISOString();const oc=cur.orden;T.ordenActual={};LAST=null;save(true);render();
      const de=T.acts.filter(a=>a.orden===oc),tot=de.reduce((s,a)=>s+durMin(a),0),cu=de.filter(a=>a.k==='cuadre').reduce((s,a)=>s+durMin(a),0),ds=de.filter(a=>a.k==='descartonado').reduce((s,a)=>s+durMin(a),0),
        pr=de.filter(a=>a.k==='produccion'),bu=pr.reduce((s,a)=>s+(+a.buenas||0),0),df=pr.reduce((s,a)=>s+(a.defectos||[]).reduce((x,y)=>x+(+y.c||0),0),0),pm=pr.reduce((s,a)=>s+durMin(a),0);
      modal(`<div class="okhead"><svg class="okcheck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><div><h2 style="margin:0">Producción finalizada</h2><p class="muted" style="margin:2px 0 0">OC <b>${esc(oc)}</b> · ${esc(cur.producto||'')} · ${esc(T.maquina)}</p></div></div>
        <div class="kpis">${kpi('Pliegos buenos',fmtN(bu),'','prod')}${kpi('Defectos',fmtN(df),'','falla')}${kpi('Tiempo total',fmtH(tot),'cuadre '+fmtH(cu)+' · troquelado '+fmtH(pm)+(ds?' · descartonado '+fmtH(ds):''),'prep')}${kpi('Pliegos por hora',fmtN(pm?bu/(pm/60):0),'de troquelado','pausa')}</div>
        <div class="row"><button id="fpSeguir">Otra OC en ${esc(T.maquina)}</button><span class="spacer"></span><button class="primary big" id="fpNueva">Nueva producción ▸</button></div>`);
      $('#fpSeguir').onclick=()=>{cerrarModal();const f=$('#oOrden');if(f)f.focus()};
      $('#fpNueva').onclick=()=>{cerrarModal();salirMaquina()};
    };
    if(esD()){if(cur.k!=='descartonado'){toast('No hay descartonado en curso');return}
      pedirDesc(cur,()=>{cur.fin=new Date().toISOString();const oc=cur.orden;T.ordenActual={};LAST=null;save(true);render();const m=durMin(cur),pl=+cur.pdesc||0;
        modal(`<div class="okhead"><svg class="okcheck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><div><h2 style="margin:0">Descartonado finalizado</h2><p class="muted" style="margin:2px 0 0">OC <b>${esc(oc)}</b> · ${esc(cur.producto||'')} · ${esc(cur.pegado||'')}</p></div></div>
          <div class="kpis">${kpi('Pliegos descartonados',fmtN(pl),'','prod')}${kpi('Dañados',fmtN(cur.pdan||0),'','falla')}${kpi('Tiempo',fmtH(m),'','prep')}${kpi('Pliegos por hora',fmtN(m?pl/(m/60):0),'de descartonado','pausa')}</div>
          <div class="row"><button id="fpSeguir">Otra OC para descartonar</button><span class="spacer"></span><button class="primary big" id="fpNueva">Volver a máquinas ▸</button></div>`);
        $('#fpSeguir').onclick=()=>{cerrarModal();const f=$('#oOrden');if(f)f.focus()};$('#fpNueva').onclick=()=>{cerrarModal();salirMaquina()}});
      return}
    if(cur.k==='produccion')pedirConteo(cur,cierra);else cierra();
  }
  function pickRecord(){
    const cur=actual(),run=cur&&!cur.fin?cur:null;
    modal(`<h2>Nuevo record</h2><p class="muted" style="margin:0">Toca la actividad que empieza ahora. La anterior se cierra con esta hora.</p><div class="newrec">${gruposAct(run,ordenLista(T.ordenActual))}</div><div class="row"><span class="spacer"></span><button id="pkNo">Cancelar</button></div>`);
    document.querySelectorAll('#modalBox [data-act]').forEach(b=>b.onclick=()=>{cerrarModal();iniciarAct(b.dataset.act)});$('#pkNo').onclick=cerrarModal;
  }
  function fmtClock(min){const s=Math.floor(min*60);return `${pad(Math.floor(s/3600))}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`}

  function tablaActs(list,edit){
    if(!list.length)return `<div class="sheet"><div class="empty">${esD()?'Aún no hay registros. Llena la OC y toca <strong>Iniciar descartonado</strong>.':'Aún no hay registros. El primero suele ser <strong>01 Cuadre / Preparación máquina</strong>.'}</div></div>`;
    return `<div class="sheet"><table class="rt"><thead><tr><th>Actividad</th><th>Observación</th><th>Orden</th><th class="c">Hora<br>inicial</th><th class="c">Hora<br>final</th><th class="c">Total<br>horas</th><th class="c">Total<br>contador</th><th class="c">Unidades<br>buenas</th><th>Referencias</th>${edit?'<th></th>':''}</tr></thead><tbody>
    ${list.map(a=>{const d=ACT[a.k]||{n:a.k,g:'pausa',c:'--'};const defs=a.defectos||[];const df=defs.reduce((s,x)=>s+(+x.c||0),0);
      const ref=[a.pegado?'Resp: '+a.pegado:'',a.pdesc!=null&&a.pdesc!==''?`Descartonados ${fmtN(a.pdesc)}${+a.pdan?' · dañados '+fmtN(a.pdan):''}`:'',df?`Def. ${df}: `+defs.map(x=>x.t+' '+x.c).join(', '):''].filter(Boolean).join(' · ');
      const bu=a.buenas===''||a.buenas==null?'—':fmtN(a.buenas);
      return `<tr data-id="${esc(a.id)}" class="g-${d.g}${a.id===LAST?' fresh':''}"><td class="act"><span class="actin"><i></i><em class="num">${esc(d.c)}</em>${esc(d.n)}</span></td>
      <td class="obs-t">${esc(a.obs||'')}</td>
      <td class="num">${esc(a.orden||(d.orden?'':'—'))}</td>
      <td class="c num">${hhmm(a.inicio)}</td>
      <td class="c">${a.fin?`<span class="num">${hhmm(a.fin)}</span>`:'<span class="chip abierto">En curso</span>'}</td>
      <td class="c num" ${!a.fin?`data-livedur="${esc(a.inicio)}"`:''}>${fmtH(durMin(a))}</td>
      <td class="c">${d.prod?`<span class="cell grey">${esc(a.contador?fmtN(a.contador):'—')}</span>`:(d.orden?'':'<span class="cell grey empty-c"></span>')}</td>
      <td class="c">${d.prod?(edit&&a.fin?`<button class="cell green" data-conteo="${esc(a.id)}" title="Editar conteo">${bu}</button>`:`<span class="cell green">${bu}</span>`):(d.orden?'':'<span class="cell green">0</span>')}</td>
      <td class="ref">${esc(ref)}</td>
      ${edit?`<td><button class="editbtn" data-edit="${esc(a.id)}">Editar</button></td>`:''}</tr>`}).join('')}
    </tbody></table></div>`;
  }

  let INI={maq:lsGet('trq.maq')||'',turno:(x=>x>=6&&x<18?'Día':'Noche')(new Date().getHours())};
  function nombresRecientes(){const c={};for(const t of TURNOS)for(const n of [t.operario,t.ayudante])if(n)c[n]=(c[n]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0])}
  function estadoMaq(m){const t=TURNOS.find(x=>x.maquina===m&&x.estado==='abierto');if(!t)return null;const cur=(t.acts||[]).slice(-1)[0];return {t,run:cur&&!cur.fin?cur:null}}
  function vInicio(){
    return `<section class="welcome sel"><div class="wl-txt"><span class="eyebrow">Mundografic · Área de troquelados</span><h2>Selecciona la máquina</h2><p>Toca tu máquina para entrar al registro de producción.</p></div>
      <div class="wl-clock"><b class="num" data-clock>${hora()}</b><span>${esc(fechaLarga())}</span></div></section>
    <section class="panel">
      <div class="tiles mq sel">${CFG.maquinas.map(m=>{const e=estadoMaq(m),run=e&&e.run,d=run&&ACT[run.k];
        const nOC=new Set(TURNOS.filter(t=>t.maquina===m&&t.fecha===(INI.fecha||hoy())).flatMap(t=>(t.acts||[]).map(x=>x.orden)).filter(Boolean)).size;
        return `<button type="button" class="tile mtile selt ${run?'g-'+d.g+' live':''}" data-maqgo="${esc(m)}">${SV.MAQ}<b>${esc(m)}</b>
          <small>${run?`<i class="pulse"></i>${esc(d.n)}${run.orden?' · OC '+esc(run.orden):''}`:'Disponible'+(nOC?' · '+nOC+' OC hoy':'')}</small>
          <span class="go">Entrar ▸</span></button>`}).join('')}</div>
      ${(()=>{const e=estadoMaq(DESC),run=e&&e.run,nOC=new Set(TURNOS.filter(t=>t.maquina===DESC&&t.fecha===(INI.fecha||hoy())).flatMap(t=>(t.acts||[]).map(x=>x.orden)).filter(Boolean)).size;
        return `<div class="descap"><div><b>Descartonado</b><span>Úsalo cuando el descartonado no se hace el mismo día o se hace fuera del proceso de la máquina.</span></div>
        <button type="button" class="tile mtile selt dtile ${run?'g-pausa live':''}" data-maqgo="${esc(DESC)}"><b>Registrar</b><small>${run?`<i class="pulse"></i>En curso${run.orden?' · OC '+esc(run.orden):''}`:'Disponible'+(nOC?' · '+nOC+' OC hoy':'')}</small><span class="go">Entrar ▸</span></button></div>`})()}
      <div class="row" style="margin-top:16px"><label class="f fecha">Fecha de producción<input type="date" id="iFecha" value="${esc(INI.fecha||hoy())}"></label><span class="spacer"></span><span class="muted" style="font-size:13px">Si la máquina tiene una producción abierta, se continúa donde quedó.</span></div>
    </section>
    ${(()=>{const f=INI.fecha||hoy(),pd=prodDia(f),c=CIERRES[f];return `<section class="dayclose ${c?'sent':''}"><div class="dc-txt"><span class="eyebrow">Producción del ${esc(f===hoy()?'día':f)}</span>
        <b>${pd.OD.length} producción(es) · ${fmtN(pd.r.buenas)} pliegos buenos · ${pd.prods.length} producto(s)</b>
        <span>${pd.run.length?`<i class="pulse" style="--c:var(--pausa)"></i> ${pd.run.length} en curso`:c?'✓ Enviada a las '+hhmm(c.enviado):'Aún no enviada'}</span></div>
        <button class="big primary" id="btnCierre">Cierre del día ▸</button></section>`})()}`;
  }
  function entrarMaquina(m){
    const fecha=($('#iFecha')&&$('#iFecha').value)||hoy();INI.fecha=fecha;
    const abiertos=TURNOS.filter(t=>t.maquina===m&&t.estado==='abierto');
    const t=abiertos.find(x=>x.fecha===fecha)||abiertos.find(x=>{const c=(x.acts||[]).slice(-1)[0];return c&&!c.fin});
    if(t){T=JSON.parse(JSON.stringify(t));T.acts=T.acts||[];T.ordenActual=T.ordenActual||{};fase='registro'}
    else{T={id:uid(),fecha,turno:'Único',maquina:m,operario:'',ayudante:'',estado:'abierto',creado:new Date().toISOString(),acts:[],ordenActual:{},obsTurno:''};fase='registro'}
    lsSet('trq.turno',T.id);render();scrollTo(0,0);
  }
  function salirMaquina(){flush();T=null;CIERRE=null;CIERRE_OK=null;fase='registro';lsSet('trq.turno',null);render();scrollTo(0,0)}
  /* ===== Cierre del día ===== */
  let CIERRE=null,CIERRE_OK=null,CIERRES={},OBSDIA={};
  function prodDia(f){
    const Ds=TURNOS.filter(t=>t.fecha===f&&t.maquina===DESC&&conProd(t)),desD=descAparte(Ds);
    const Ls=TURNOS.filter(t=>t.fecha===f&&t.maquina!==DESC&&conProd(t)),OD=ordenesDet(Ls),r=resumen(Ls.flatMap(t=>t.acts||[]).filter(a=>ES_TRAB(a.k)));
    const P={};for(const o of OD){const k=(o.producto||'SIN DETALLE')+'|'+(o.cliente||'');
      const x=P[k]||(P[k]={producto:o.producto||'SIN DETALLE',cliente:o.cliente||'',ocs:[],maqs:[],pegs:[],cant:0,buenas:0,def:0,cuadre:0,prod:0,desc:0,abierta:false});
      if(!x.ocs.includes(o.orden)){x.ocs.push(o.orden);x.cant+=o.cant}if(!x.maqs.includes(o.maq))x.maqs.push(o.maq);if(o.pegado&&!x.pegs.includes(o.pegado))x.pegs.push(o.pegado);
      x.buenas+=o.buenas;x.def+=o.def;x.cuadre+=o.cuadre;x.prod+=o.prod;x.desc+=o.desc;if(o.abierta)x.abierta=true;if(o.soloC)x.soloC=(x.soloC||0)+1}
    const prods=Object.values(P).map(x=>({...x,tot:x.cuadre+x.prod+x.desc,vel:x.prod?x.buenas/(x.prod/60):0})).sort((a,b)=>b.buenas-a.buenas);
    const M={};for(const o of OD){const x=M[o.maq]||(M[o.maq]={maq:o.maq,n:0,buenas:0,def:0,cuadre:0,prod:0,desc:0});x.n++;x.buenas+=o.buenas;x.def+=o.def;x.cuadre+=o.cuadre;x.prod+=o.prod;x.desc+=o.desc}
    return {Ls,Ds,desD,OD,r,run:[...OD.filter(o=>o.abierta),...desD.filter(x=>x.abierta)],prods,maqs:Object.values(M).sort((a,b)=>b.buenas-a.buenas)};
  }
  function vCierre(){
    const f=CIERRE,pd=prodDia(f),c=CIERRES[f];
    if(CIERRE_OK===f)return vCierreOk(f,pd);
    let h=`<section class="rep-sheet">
      <div class="rep-hero"><div><span class="eyebrow">Cierre del día</span><b>Producción diaria de troquelados</b></div>
        <div class="rh-right"><button type="button" class="backbtn btnMaqs">◂ Máquinas</button><label class="cdate">Fecha <input type="date" id="cFecha" value="${esc(f)}"></label></div></div>
      <div class="rep-body">`;
    if(!pd.OD.length&&!pd.desD.length)return h+`<div class="empty"><h3>Sin producción el ${esc(f)}</h3><p style="margin:0">Cuando las máquinas finalicen producciones, aquí se suman todas, separadas por producto.</p></div></div></section>`;
    if(pd.run.length)h+=`<div class="banner"><b>Hay ${pd.run.length} producción(es) sin finalizar:</b> ${pd.run.map(o=>esc(o.maq)+' (OC '+esc(o.orden)+')').join(', ')}. Entra a la máquina y toca FINALIZAR PRODUCCIÓN con su conteo antes de enviar.</div>`;
    if(c)h+=`<p class="okmsg">✓ Producción enviada el ${esc(f)} a las ${hhmm(c.enviado)}. Si hubo cambios después, puedes volver a enviarla.</p>`;
    h+=`<div class="kpis">
        ${kpi('Producciones (OC)',pd.OD.length,pd.run.length?pd.run.length+' sin finalizar':'todas finalizadas')}
        ${kpi('Productos',pd.prods.length,pd.maqs.length+' máquina(s)','prep')}
        ${kpi('Pliegos buenos',fmtN(pd.r.buenas),fmtN(pd.r.vel)+' pliegos/h de troquelado','prod')}
        ${kpi('Defectos',fmtN(pd.r.defectos),'merma '+fmtP(pd.r.merma),'falla')}
        ${kpi('Tiempo total',fmtH(pd.r.total),'cuadre '+fmtH(pd.r.g.prep)+' · troquelado '+fmtH(pd.r.g.prod)+(pd.r.g.pausa?' · descartonado '+fmtH(pd.r.g.pausa):''),'pausa')}
      </div>
      <h3 style="margin:6px 0 0">Producción por producto</h3>
      <div class="tbl"><table><thead><tr><th>Producto / detalle</th><th>Cliente</th><th>OC</th><th>Máquina</th><th>Responsable</th><th class="n">Cantidad OC</th><th class="n">Pliegos buenos</th><th class="n">Defectos</th><th class="n">Cuadre</th><th class="n">Troquelado</th><th class="n">Descartonado</th><th class="n">Tiempo total</th><th class="n">Pliegos/h</th></tr></thead><tbody>
      ${pd.prods.map(x=>`<tr><td><strong>${esc(x.producto)}</strong>${x.abierta?' <span class="chip abierto">en curso</span>':''}${x.soloC?' <span class="chip soloc-c">solo cuadre</span>':''}</td><td>${esc(x.cliente)}</td><td class="num">${esc(x.ocs.join(', '))}</td><td>${esc(x.maqs.join(', '))}</td><td>${esc(x.pegs.join(', '))}</td><td class="n">${x.cant?fmtN(x.cant):'—'}</td><td class="n"><strong>${fmtN(x.buenas)}</strong></td><td class="n">${fmtN(x.def)}</td><td class="n">${fmtH(x.cuadre)}</td><td class="n">${fmtH(x.prod)}</td><td class="n">${fmtH(x.desc)}</td><td class="n"><strong>${fmtH(x.tot)}</strong></td><td class="n">${fmtN(x.vel)}</td></tr>`).join('')}
      <tr class="totrow"><td colspan="6"><strong>TOTAL DEL DÍA</strong></td><td class="n"><strong>${fmtN(pd.r.buenas)}</strong></td><td class="n"><strong>${fmtN(pd.r.defectos)}</strong></td><td class="n">${fmtH(pd.r.g.prep)}</td><td class="n">${fmtH(pd.r.g.prod)}</td><td class="n">${fmtH(pd.r.g.pausa)}</td><td class="n"><strong>${fmtH(pd.r.total)}</strong></td><td class="n">${fmtN(pd.r.vel)}</td></tr>
      </tbody></table></div>
      <h3 style="margin:6px 0 0">Por máquina</h3>
      <div class="tbl"><table><thead><tr><th>Máquina</th><th class="n">Producciones</th><th class="n">Pliegos buenos</th><th class="n">Defectos</th><th class="n">Cuadre</th><th class="n">Troquelado</th><th class="n">Tiempo total</th><th class="n">Pliegos/h</th></tr></thead><tbody>
      ${pd.maqs.map(x=>`<tr><td><strong>${esc(x.maq)}</strong></td><td class="n">${x.n}</td><td class="n">${fmtN(x.buenas)}</td><td class="n">${fmtN(x.def)}</td><td class="n">${fmtH(x.cuadre)}</td><td class="n">${fmtH(x.prod)}</td><td class="n">${fmtH(x.cuadre+x.prod+x.desc)}</td><td class="n">${fmtN(x.prod?x.buenas/(x.prod/60):0)}</td></tr>`).join('')}
      </tbody></table></div>
      ${pd.desD.length?`<h3 style="margin:6px 0 0">Descartonado</h3>
      <div class="tbl"><table><thead><tr><th>OC</th><th>Cliente</th><th>Detalle</th><th>Responsable</th><th class="n">Descartonados</th><th class="n">Dañados</th><th class="n">Tiempo</th><th class="n">Pliegos/h</th></tr></thead><tbody>
      ${pd.desD.map(x=>`<tr><td class="num"><strong>${esc(x.orden)}</strong>${x.abierta?' <span class="chip abierto">en curso</span>':''}</td><td>${esc(x.cliente)}</td><td>${esc(x.producto)}</td><td>${esc(x.resp)}</td><td class="n">${fmtN(x.pl)}</td><td class="n">${fmtN(x.dan)}</td><td class="n">${fmtH(x.min)}</td><td class="n">${x.vel?fmtN(x.vel):'—'}</td></tr>`).join('')}</tbody></table></div>`:''}
      <div class="sendbox ${pd.run.length?'warn':''}">
        <div class="sb-h"><span class="sb-n">✉</span><div><h2>Enviar producción del día</h2><p>Se envía todo junto, separado por producto, a <b>${esc([CFG.correoGerencia,CFG.correoCalidad].filter(Boolean).join(', ')||'(sin correos configurados)')}</b> y queda registrado en Gerencia.</p></div></div>
        <label class="f">Observaciones del día <small>(opcional)</small><textarea id="obsDia" placeholder="Novedades de la producción de hoy">${esc(OBSDIA[f]??(c&&c.obs)??'')}</textarea></label>
        ${DL?'<button id="dCsv">⬇ Descargar Excel del día</button>':''}
        <button class="big primary full" id="btnEnviarDia" ${pd.run.length?'disabled':''}>${c?'Volver a enviar':'Enviar producción del día'} ▸</button>
      </div>
    </div></section>`;
    return h;
  }
  function textoDia(f,pd){
    const L=[`PRODUCCIÓN DIARIA – TROQUELADOS`,`Fecha: ${f}`,'',`Producciones (OC): ${pd.OD.length}   Productos: ${pd.prods.length}`,`Pliegos buenos: ${fmtN(pd.r.buenas)}   Defectos: ${fmtN(pd.r.defectos)} (merma ${fmtP(pd.r.merma)})`,`Tiempo total: ${fmtH(pd.r.total)} h (cuadre ${fmtH(pd.r.g.prep)} · troquelado ${fmtH(pd.r.g.prod)} · descartonado ${fmtH(pd.r.g.pausa)})`,'','POR PRODUCTO:'];
    for(const x of pd.prods)L.push(`- ${x.producto}${x.cliente?' ('+x.cliente+')':''} | OC ${x.ocs.join(', ')} | ${x.maqs.join(', ')} | ${x.pegs.join(', ')} | buenas ${fmtN(x.buenas)} | def ${fmtN(x.def)} | tiempo ${fmtH(x.tot)} h`);
    L.push('','POR MÁQUINA:');for(const x of pd.maqs)L.push(`- ${x.maq}: ${x.n} OC | buenas ${fmtN(x.buenas)} | def ${fmtN(x.def)} | tiempo ${fmtH(x.cuadre+x.prod+x.desc)} h`);
    if(pd.desD.length){L.push('','DESCARTONADO:');for(const x of pd.desD)L.push(`- OC ${x.orden} ${x.producto} | resp. ${x.resp} | descartonados ${fmtN(x.pl)} | dañados ${fmtN(x.dan)} | tiempo ${fmtH(x.min)} h`)}
    const ob=OBSDIA[f]??(CIERRES[f]&&CIERRES[f].obs);if(ob)L.push('','OBSERVACIONES: '+ob);
    return L.join('\n');
  }
  async function exportarDia(f,pd){
    const EJ=await cargarLib(['exceljs.min.js','https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js','https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'],'ExcelJS');
    const adm=canAdmin&&preciosListos(),c=CIERRES[f];
    const K={navy:'FF14325C',teal:'FF0B7A93',tealS:'FFD6EFF4',green:'FF16A34A',greenS:'FFDCF5E4',red:'FFDC2626',redS:'FFFDE2E2',orange:'FFD97706',orangeS:'FFFCEFD9',blue:'FF2563EB',blueS:'FFDDE8FD',gray:'FF56657A',light:'FFF2F5FA',white:'FFFFFFFF',line:'FFD4DCE7',ink:'FF0F1B2D'};
    const FILL=a=>({type:'pattern',pattern:'solid',fgColor:{argb:a}}),BOR={top:{style:'thin',color:{argb:K.line}},bottom:{style:'thin',color:{argb:K.line}},left:{style:'thin',color:{argb:K.line}},right:{style:'thin',color:{argb:K.line}}};
    const FMT={n:'#,##0',p:'0.0%',u:'"$"#,##0.00',h:'[<0.0416667][m]" min";[h]" h "mm" min"'},tm=m=>m/1440;
    const NC=14,wb=new EJ.Workbook();wb.creator='Mundografic · Troquelados';
    const W=wb.addWorksheet('Producción del día',{views:[{showGridLines:false,zoomScale:90}],properties:{tabColor:{argb:K.teal}},pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
    W.columns=[{width:2},{width:28},{width:16},{width:14},{width:16},{width:26},...Array(NC-5).fill(0).map(()=>({width:14})),{width:2}];
    const L=1+NC,col=i=>W.getColumn(i).letter;let R=1;
    const merge=(r,txt,font,fill,h)=>{W.mergeCells(r,2,r,L);const a=W.getCell(r,2);a.value=txt;a.font=font;if(fill)a.fill=FILL(fill);a.alignment={vertical:'middle',indent:1,wrapText:true};if(h)W.getRow(r).height=h};
    const titulo=(t,ay)=>{merge(R,t.toUpperCase(),{bold:true,size:13,color:{argb:K.navy}},null,22);W.getCell(R,2).border={bottom:{style:'medium',color:{argb:K.teal}}};R++;if(ay){merge(R,ay,{italic:true,size:9,color:{argb:K.gray}});R++}};
    const tabla=(heads,rows,fmts,total)=>{heads.forEach((h,i)=>{const x=W.getCell(R,2+i);x.value=h;x.font={bold:true,size:10,color:{argb:K.white}};x.fill=FILL(K.navy);x.alignment={wrapText:true,vertical:'middle',horizontal:i?'center':'left'};x.border=BOR});W.getRow(R).height=32;R++;const r1=R;
      rows.forEach((row,j)=>{row.forEach((v,i)=>{const x=W.getCell(R,2+i);x.value=v;if(fmts[i]&&typeof v==='number')x.numFmt=FMT[fmts[i]];x.border=BOR;x.fill=FILL(j%2?K.light:K.white);x.alignment={vertical:'middle',horizontal:typeof v==='number'?'right':'left',shrinkToFit:typeof v!=='number'};if(i===0)x.font={bold:true}});W.getRow(R).height=20;R++});
      const r2=R-1;if(total){total.forEach((v,i)=>{const x=W.getCell(R,2+i);x.value=v;if(fmts[i]&&typeof v==='number')x.numFmt=FMT[fmts[i]];x.font={bold:true,color:{argb:K.navy}};x.fill=FILL(K.tealS);x.border={...BOR,top:{style:'medium',color:{argb:K.teal}}};x.alignment={vertical:'middle',horizontal:i?'right':'left'}});W.getRow(R).height=22;R++}
      R++;return{r1,r2,c:i=>col(2+i)}};
    const barra=(t,i,color)=>{if(t.r2>=t.r1)W.addConditionalFormatting({ref:`${t.c(i)}${t.r1}:${t.c(i)}${t.r2}`,rules:[{type:'dataBar',priority:1,minLength:0,maxLength:100,gradient:false,cfvo:[{type:'num',value:0},{type:'max'}],color:{argb:color}}]})};
    const pinta=(t,i,fn)=>{for(let rr=t.r1;rr<=t.r2;rr++){const x=W.getCell(rr,2+i),tone=fn(x.value);if(tone){x.fill=FILL(tone[1]);x.font={bold:true,color:{argb:tone[0]}};x.alignment={horizontal:'center',vertical:'middle'}}}};
    // encabezado
    merge(R,'PRODUCCIÓN DIARIA · TROQUELADOS',{bold:true,size:20,color:{argb:K.white}},K.navy,38);R++;
    merge(R,`Mundografic · Fecha de producción: ${f}${c?' · Enviada a las '+hhmm(c.enviado):''} · Generado: ${new Date().toLocaleString('es-EC')}`,{size:11,color:{argb:K.white}},K.teal,22);R+=2;
    // tarjetas
    titulo('Resumen del día');
    const fin=pd.OD.filter(o=>!o.abierta&&!o.soloC),sc=pd.OD.filter(o=>o.soloC).length,ing=pd.OD.reduce((s,o)=>s+(o.ing||0),0);
    const kp=[['Producciones terminadas',fin.length,'n',(pd.run.length?pd.run.length+' en proceso':'ninguna pendiente')+(sc?' · '+sc+' solo cuadre':''),[K.blue,K.blueS]],['Productos',pd.prods.length,'n',pd.maqs.length+' máquina(s)',[K.teal,K.tealS]],['Pliegos buenos',pd.r.buenas,'n',fmtN(pd.r.vel)+' pliegos por hora de troquelado',[K.green,K.greenS]],['Merma',pd.r.merma,'p',fmtN(pd.r.defectos)+' pliegos con defecto',pd.r.merma>0.03?[K.red,K.redS]:[K.orange,K.orangeS]],['Tiempo total',tm(pd.r.total),'h','cuadre '+fmtH(pd.r.g.prep)+' · troquelado '+fmtH(pd.r.g.prod)+' · descartonado '+fmtH(pd.r.g.pausa),[K.orange,K.orangeS]]];
    if(adm)kp.push(['Valor comercial',ing,'u','millares buenos × valor comercial por millar de cada máquina',[K.green,K.greenS]]);
    kp.forEach(([l,v,fm,sub,tone],i)=>{const cc=2+i*2;[0,1,2].forEach(k=>W.mergeCells(R+k,cc,R+k,cc+1));const a=W.getCell(R,cc),b=W.getCell(R+1,cc),d=W.getCell(R+2,cc);
      a.value=l.toUpperCase();a.font={bold:true,size:9,color:{argb:K.gray}};a.fill=FILL(tone[1]);a.border={top:{style:'thick',color:{argb:tone[0]}}};a.alignment={indent:1,vertical:'middle'};
      b.value=v;b.numFmt=FMT[fm];b.font={bold:true,size:22,color:{argb:tone[0]}};b.fill=FILL(tone[1]);b.alignment={indent:1,vertical:'middle',horizontal:'left'};
      d.value=sub;d.font={size:9,color:{argb:K.gray}};d.fill=FILL(tone[1]);d.alignment={indent:1,vertical:'top',wrapText:true}});
    W.getRow(R).height=24;W.getRow(R+1).height=36;W.getRow(R+2).height=28;R+=4;
    // por producto
    titulo('Producción por producto','Cada producto del día con sus OC, máquinas y tiempos. La barra verde compara los pliegos entre productos.');
    const ph=['Producto / detalle','Cliente','OC','Máquina','Responsable','Cantidad OC','Pliegos buenos','Defectos','Cuadre','Troquelado','Descartonado','Tiempo total','Pliegos por hora'],pf=['','','','','','n','n','n','h','h','h','h','n'];
    if(adm){ph.push('Valor comercial');pf.push('u')}
    const pv=x=>pd.OD.filter(o=>(o.producto||'SIN DETALLE')===x.producto&&(o.cliente||'')===x.cliente).reduce((s,o)=>s+(o.ing||0),0);
    const tp=tabla(ph,pd.prods.map(x=>{const r=[x.producto+(x.soloC?' (solo cuadre)':'')+(x.abierta?' (en curso)':''),x.cliente,x.ocs.join(', '),x.maqs.join(', '),x.pegs.join(', '),x.cant||0,x.buenas,x.def,tm(x.cuadre),tm(x.prod),tm(x.desc),tm(x.tot),Math.round(x.vel)];if(adm)r.push(pv(x));return r}),pf,
      (()=>{const t=['TOTAL DEL DÍA','','','','','',pd.r.buenas,pd.r.defectos,tm(pd.r.g.prep),tm(pd.r.g.prod),tm(pd.r.g.pausa),tm(pd.r.total),Math.round(pd.r.vel)];if(adm)t.push(ing);return t})());
    barra(tp,6,'FF86EFAC');barra(tp,7,'FFFCA5A5');if(adm)barra(tp,13,'FF7DD3FC');
    // por máquina
    titulo('Por máquina');
    const mh=['Máquina','Producciones','Pliegos buenos','Defectos','Cuadre','Troquelado','Descartonado','Tiempo total','Pliegos por hora','Velocidad'];
    const tq=tabla(mh,pd.maqs.map(x=>{const v=x.prod?x.buenas/(x.prod/60):0;return [x.maq,x.n,x.buenas,x.def,tm(x.cuadre),tm(x.prod),tm(x.desc),tm(x.cuadre+x.prod+x.desc),Math.round(v),canAdmin&&velMaq(x.maq).max?estVel(v,x.maq)[1]:'—']}),['','n','n','n','h','h','h','h','n','']);
    barra(tq,2,'FF86EFAC');pinta(tq,9,v=>v==='Bajo el mínimo'?[K.red,K.redS]:v==='En rango'?[K.green,K.greenS]:v==='Sobre el máximo'?[K.blue,K.blueS]:null);
    // detalle OC
    titulo('Detalle por OC','Avance = pliegos buenos ÷ cantidad de la OC.');
    const oh=['OC','Producto','Cliente','Máquina','Responsable','Cantidad OC','Pliegos buenos','Avance','Cuadre','Troquelado','Descartonado','Tiempo total','Pliegos por hora','Estado'];
    const to=tabla(oh,pd.OD.map(o=>[String(o.orden),o.producto,o.cliente,o.maq,o.pegado,o.cant||0,o.buenas,o.cant?Math.min(o.buenas/o.cant,9.99):0,tm(o.cuadre),tm(o.prod),tm(o.desc),tm(o.tot),o.dud?0:Math.round(o.vel),o.abierta?'En proceso':o.soloC?'Solo cuadre':'Finalizada']),['','','','','','n','n','p','h','h','h','h','n','']);
    barra(to,7,'FF86EFAC');pinta(to,13,v=>v==='En proceso'?[K.orange,K.orangeS]:v==='Solo cuadre'?[K.blue,K.blueS]:[K.green,K.greenS]);
    if(pd.desD.length){titulo('Descartonado','Descartonado que no se hizo el mismo día o se hizo fuera del proceso de la máquina.');
      const tx=tabla(['OC','Producto','Cliente','Responsable','Cantidad OC','Descartonados','Dañados','Tiempo','Pliegos por hora','Estado'],pd.desD.map(x=>[String(x.orden),x.producto,x.cliente,x.resp,x.cant||0,x.pl,x.dan,tm(x.min),Math.round(x.vel),x.abierta?'En curso':'Finalizado']),['','','','','n','n','n','h','n','']);
      barra(tx,5,'FF86EFAC');barra(tx,6,'FFFCA5A5')}
    const ob=OBSDIA[f]??(c&&c.obs);if(ob){titulo('Observaciones del día');merge(R,ob,{size:11},K.light,40);R++}
    return await wb.xlsx.writeBuffer();
  }
  function csvDia(f,pd){
    const rows=[['Fecha','Producto','Cliente','OC','Maquina','Responsable','Cantidad OC','Pliegos buenos','Defectos','Cuadre min','Troquelado min','Descartonado min','Total min','Pliegos por hora']];
    for(const o of pd.OD)rows.push([f,o.producto||'',o.cliente||'',o.orden,o.maq,o.pegado||'',o.cant||'',o.buenas,o.def,Math.round(o.cuadre),Math.round(o.prod),Math.round(o.desc),Math.round(o.tot),Math.round(o.vel)]);
    rows.push([f,'TOTAL DEL DÍA','','','','','',pd.r.buenas,pd.r.defectos,Math.round(pd.r.g.prep),Math.round(pd.r.g.prod),Math.round(pd.r.g.pausa),Math.round(pd.r.total),Math.round(pd.r.vel)]);
    return '﻿'+rows.map(r=>r.map(v=>{v=String(v??'');return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')).join('\r\n');
  }
  function vCierreOk(f,pd){
    const to=[CFG.correoGerencia,CFG.correoCalidad].filter(Boolean);
    const href=`mailto:${to.join(',')}?subject=${encodeURIComponent('Producción diaria troquelados – '+f)}&body=${encodeURIComponent(textoDia(f,pd))}`;
    return `<section class="ok-panel"><div class="okhead"><svg class="okcheck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><h2>Producción del día enviada</h2></div>
      <p style="margin:0">La producción del ${esc(f)} quedó cerrada y registrada en Gerencia: ${pd.OD.length} producción(es), ${pd.prods.length} producto(s), ${fmtN(pd.r.buenas)} pliegos buenos.</p>
      ${to.length?`<p style="margin:0">Para enviarla también por correo, abre tu correo con el resumen listo y presiona Enviar ahí:</p><div class="mail">${esc(to.join(', '))}</div>`:''}
      <div class="row">${to.length?`<a class="linkbtn" href="${esc(href)}" target="_blank" rel="noopener">Abrir correo</a>`:''}<button id="dCopiar">Copiar resumen</button>${DL?'<button id="dCsv">⬇ Descargar Excel del día</button>':''}</div>
      <div class="row"><button class="big btnMaqs">◂ Volver a máquinas</button></div></section>`;
  }

  function updIni(){const st=n=>document.querySelector(`[data-step="${n}"]`);if(!st(1))return;const s1=!!INI.maq&&CFG.maquinas.includes(INI.maq),s3=!!$('#iOp').value.trim();
    st(1).classList.toggle('done',s1);st(3).classList.toggle('done',s3);const f=[!s1&&'máquina',!s3&&'operario'].filter(Boolean);
    $('#btnIniciar').classList.toggle('ready',!f.length);$('#iniTxt').textContent=f.length?'Falta: '+f.join(' y '):'Ingresar ▸'}

  function bloqueResumen(t){
    const r=resumen(t.acts||[]);
    const ords=Object.values(r.ord);
    return `<div class="kpis">
      ${kpi('Tiempo registrado',fmtH(r.total),'horas:min')}
      ${kpi('Producción',fmtH(r.g.prod),fmtP(r.disp)+' del turno','prod')}
      ${kpi('Cuadre',fmtH(r.g.prep),fmtP(r.total?r.g.prep/r.total:0)+' del turno','prep')}
      ${kpi('Órdenes (OC)',ords.length,ords.length?'promedio '+fmtH(r.total/ords.length)+' por OC':'—','pausa')}
      ${kpi('Unidades buenas',fmtN(r.buenas),fmtN(r.vel)+' unid/h en producción','prod')}
      ${kpi('Defectos',fmtN(r.defectos),'merma '+fmtP(r.merma),'falla')}
    </div>
    <div style="margin-top:14px">${barraTiempo(r)}</div>
    <div class="two" style="margin-top:16px">
      <div><h3>Tiempo por actividad</h3>${barras(ACTS.filter(a=>r.act[a.k]).map(a=>({l:a.n,v:r.act[a.k],g:a.g})),fmtH)}</div>
      <div><h3>Órdenes trabajadas</h3>${ords.length?`<div class="tbl"><table><thead><tr><th>Orden</th><th>Cliente</th><th>Troquelado</th><th class="n">Cuadre</th><th class="n">Prod.</th><th class="n">Buenas</th><th class="n">Def.</th><th class="n">Cant. OC</th></tr></thead><tbody>
        ${ords.map(o=>`<tr><td class="num">${esc(o.orden)}</td><td>${esc(o.cliente)}</td><td>${esc(o.pegado)}</td><td class="n">${fmtH(o.cuadre)}</td><td class="n">${fmtH(o.prod)}</td><td class="n">${fmtN(o.buenas)}</td><td class="n">${fmtN(o.defectos)}</td><td class="n">${o.cant?fmtN(o.cant):'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="tbl"><div class="empty">Sin órdenes registradas.</div></div>'}
        ${Object.keys(r.defT).length?`<h3 style="margin-top:16px">Defectos por tipo</h3>${barras(Object.entries(r.defT).sort((a,b)=>b[1]-a[1]).map(([l,v])=>({l,v,g:'falla'})),fmtN)}`:''}
      </div></div>`;
  }
  const kpi=(k,v,s,g)=>`<div class="kpi${g?' g-'+g:''}"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`;
  function barraTiempo(r){if(!r.total)return '';return `<div class="stackwrap"><div class="stack">${['prep','prod','pausa','falla'].filter(g=>r.g[g]).map(g=>`<i class="g-${g}" style="width:${(r.g[g]/r.total*100).toFixed(2)}%" title="${GRUPOS[g]} ${fmtH(r.g[g])}"></i>`).join('')}</div>
    <div class="legend">${['prep','prod','pausa','falla'].filter(g=>r.g[g]).map(g=>`<span class="g-${g}">${GRUPOS[g]} <b class="num">${fmtP(r.g[g]/r.total)}</b></span>`).join('')}</div></div>`}
  function barras(items,fmt){
    if(!items.length)return '<div class="empty">Sin datos.</div>';
    const max=Math.max(...items.map(i=>i.v),1);
    return `<div class="hb">${items.map(i=>`<span class="lab" title="${esc(i.l)}">${esc(i.l)}</span><span class="track"><i class="${i.g?'g-'+i.g:''}" style="width:${(i.v/max*100).toFixed(1)}%;background:var(--c,var(--accent))"></i></span><span class="val">${fmt(i.v)}</span>`).join('')}</div>`;
  }

  function vResumenTurno(){
    const to=[CFG.correoGerencia,CFG.correoCalidad].filter(Boolean);
    const falta=T.acts.filter(a=>ACT[a.k]&&ACT[a.k].prod&&a.buenas==='').length;
    return `<section class="rep-sheet">
      <div class="rep-hero"><div><span class="eyebrow">Resumen del día</span><b>${esc(T.maquina)}</b></div>
        <div class="rh-right"><button type="button" class="backbtn btnMaqs">◂ Máquinas</button><span>${esc(T.fecha)}</span></div></div>
      <div class="rep-body">
        <div class="row"><p class="muted" style="margin:0">Revisa los números. Si algo está mal, toca <b>Editar</b> en la tabla o vuelve a registrar.</p><span class="spacer"></span><button id="btnVolver">← Volver a registrar</button></div>
        ${bloqueResumen(T)}
        <h3 style="margin:6px 0 0">Detalle de actividades</h3>${tablaActs(T.acts,true)}
      </div></section>
    <section class="sendbox ${falta?'warn':''}">
      <div class="sb-h"><span class="sb-n">✉</span><div><h2>Enviar reporte</h2><p>Queda en Gerencia al instante y se prepara el correo para <b>${esc(to.join(', ')||'(sin correos configurados)')}</b>.</p></div></div>
      ${falta?`<div class="banner">Falta el conteo en ${falta} producción(es). Toca la casilla verde "—" de la tabla para llenarlo.</div>`:''}
      <label class="f">Observaciones del turno <small>(opcional)</small><textarea id="obsTurno" placeholder="Novedades, daños, pendientes para el siguiente turno">${esc(T.obsTurno||'')}</textarea></label>
      <button class="big primary full" id="btnEnviar">Enviar reporte ▸</button>
    </section>`;
  }

  function textoCorreo(t){
    const r=resumen(t.acts||[]);
    const L=[`REPORTE DE TROQUELADORA – ${t.maquina}`,`Fecha: ${t.fecha}`,'',
     `Tiempo registrado: ${fmtH(r.total)} h`,`Producción: ${fmtH(r.g.prod)} h (${fmtP(r.disp)})`,`Cuadre: ${fmtH(r.g.prep)} h`,
     `Unidades buenas: ${fmtN(r.buenas)}   Velocidad: ${fmtN(r.vel)} unid/h`,`Defectos: ${fmtN(r.defectos)}   Merma: ${fmtP(r.merma)}`,'','ÓRDENES:'];
    for(const o of Object.values(r.ord))L.push(`- ${o.orden} ${o.cliente} | ${o.pegado} | cuadre ${fmtH(o.cuadre)} | prod ${fmtH(o.prod)} | buenas ${fmtN(o.buenas)} | def ${fmtN(o.defectos)}`);
    L.push('','ACTIVIDADES:');
    for(const a of t.acts||[]){const d=ACT[a.k];L.push(`${hhmm(a.inicio)}-${hhmm(a.fin)} ${d?d.c+' '+d.n:a.k}${a.orden?' ['+a.orden+']':''} ${fmtH(durMin(a))}${d&&d.prod?` | contador ${a.contador||0} | buenas ${a.buenas||0}`:''}${a.obs?' | '+a.obs:''}`)}
    if(Object.keys(r.defT).length){L.push('','DEFECTOS:');for(const[k,v]of Object.entries(r.defT))L.push(`- ${k}: ${v}`)}
    if(t.obsTurno)L.push('','OBSERVACIONES: '+t.obsTurno);
    return L.join('\n');
  }
  function vEnviado(){
    const to=[CFG.correoGerencia,CFG.correoCalidad].filter(Boolean);
    const subj=`Reporte troqueladora ${T.maquina} – ${T.fecha}`;
    const href=`mailto:${to.join(',')}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(textoCorreo(T))}`;
    return `<section class="ok-panel"><div class="okhead"><svg class="okcheck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><h2>Reporte enviado a Gerencia</h2></div>
      <p style="margin:0">El turno quedó cerrado y ya aparece en la vista de Gerencia y Calidad.</p>
      ${to.length?`<p style="margin:0">Para enviarlo también por correo, abre tu correo con el resumen listo y presiona Enviar ahí. Destinatarios:</p><div class="mail">${esc(to.join(', '))}</div>
      <div class="row"><a class="linkbtn" href="${esc(href)}" target="_blank" rel="noopener">Abrir correo</a><button id="btnCopiar">Copiar resumen</button></div>
      <p class="muted" style="margin:0;font-size:13px">Si no se abre el correo en este equipo, usa Copiar resumen y pégalo en un correo nuevo.</p>`:`<p class="muted" style="margin:0">No hay correos configurados. Se configuran en Ajustes.</p><div class="row"><button id="btnCopiar">Copiar resumen</button></div>`}
      <div class="row"><button class="big" id="btnNuevo">◂ Volver a máquinas</button></div></section>
      <section class="panel">${bloqueResumen(T)}</section>`;
  }

  /* ===== Clave de Gerencia ===== */
  const GER_HASH='d950abf6eb7fdc6809cba2d5bb0bcfde431c9e9fe76769a8b8b7e95e97aec6c7';
  let GER_OK=false;try{GER_OK=sessionStorage.getItem('trq.ger')==='1'}catch(e){}
  async function sha256(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return null}}
  function vClave(que){return `<section class="lockwrap"><div class="lk-card"><span class="lk-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span><span class="eyebrow">Acceso restringido</span><h2>${esc(que)}</h2>
    <p>Esta sección es solo para Gerencia y Calidad. Ingresa la clave para continuar.</p>
    <form id="gForm" autocomplete="off"><label class="f">Clave<input id="gPass" type="password" autocomplete="off" autocapitalize="characters"></label>
    <p id="gErr" class="err" hidden>Clave incorrecta. Intenta de nuevo.</p><button class="big primary full" type="submit">Entrar ▸</button></form>
    <a class="linklike" href="#registro">◂ Volver al registro de producción</a></div></section>`}
  /* ===== Vista: Gerencia ===== */
  let F={desde:'',hasta:'',maq:'',op:'',rg:'7'};
  const PRECIOS_BASE={vmin:{'PLANAS 1 MANDIBULA GRANDE':700,'PLANAS MANDIBULA PEQUEÑA':800,'HEIDELBERG-MINERVA I':1000,'HEIDELBERG-MINERVA II':1500,'BOBST SP':3000,'HEIDELBERG-CILINDRICA':2000},
    vmax:{'PLANAS 1 MANDIBULA GRANDE':800,'PLANAS MANDIBULA PEQUEÑA':900,'HEIDELBERG-MINERVA I':2000,'HEIDELBERG-MINERVA II':2500,'BOBST SP':5000,'HEIDELBERG-CILINDRICA':3000},
    op:{'PLANAS 1 MANDIBULA GRANDE':5,'PLANAS MANDIBULA PEQUEÑA':5,'HEIDELBERG-MINERVA I':4,'HEIDELBERG-MINERVA II':4,'BOBST SP':8,'HEIDELBERG-CILINDRICA':4},
    com:{'PLANAS 1 MANDIBULA GRANDE':8,'PLANAS MANDIBULA PEQUEÑA':8,'HEIDELBERG-MINERVA I':5,'HEIDELBERG-MINERVA II':5,'BOBST SP':12,'HEIDELBERG-CILINDRICA':5}};
  let PRECIOS=JSON.parse(JSON.stringify(PRECIOS_BASE));
  const vCom=m=>+PRECIOS.com[m]||0,vOp=m=>+PRECIOS.op[m]||0;
  const fmtUSD=n=>(n<0?'-':'')+'$'+Math.abs(n||0).toLocaleString('es-EC',{minimumFractionDigits:2,maximumFractionDigits:2});
  function preciosListos(){return CFG.maquinas.some(m=>vCom(m)>0)}
  function velMaq(m){return{min:+PRECIOS.vmin[m]||0,max:+PRECIOS.vmax[m]||0}}
  function estVel(v,m){const r=velMaq(m);if(!r.max||!v)return['','—'];if(r.min&&v<r.min)return['falla-c','Bajo el mínimo'];if(v>r.max)return['enviado','Sobre el máximo'];return['enviado','En rango']}
  function calcCostos(L){
    const tip={},maq={};let ing=0,cop=0,perd=0,mill=0,minTot=0,opor=0;
    for(const t of L){const m=t.maquina,pv=vCom(m),po=vOp(m),M=maq[m]||(maq[m]={m,...velMaq(m),pv,po,minC:0,minP:0,minD:0,mill:0,ing:0,cop:0,perd:0});
      for(const a of t.acts||[]){const d=ACT[a.k];if(!d||!ES_TRAB(a.k)||!a.fin||dudoso(a,m))continue;
        const min=durMin(a),tk=a.pegado||'SIN RESPONSABLE';
        const x=tip[tk]||(tip[tk]={tipo:tk,min:0,minP:0,mill:0,ing:0,cop:0,perd:0,def:0});x.min+=min;minTot+=min;
        if(d.g==='prep'){M.minC+=min;continue}
        if(d.g==='pausa'){M.minD+=min;continue}
        M.minP+=min;x.minP+=min;const b=(+a.buenas||0)/1000,df=(a.defectos||[]).reduce((s,y)=>s+(+y.c||0),0)/1000;
        x.mill+=b;x.ing+=b*pv;x.cop+=b*po;x.perd+=df*pv;x.def+=df*1000;M.mill+=b;M.ing+=b*pv;M.cop+=b*po;M.perd+=df*pv;ing+=b*pv;cop+=b*po;perd+=df*pv;mill+=b}}
    const maqs=Object.values(maq).filter(x=>x.minC+x.minP+x.minD>0).map(x=>{const h=(x.minC+x.minP+x.minD)/60,hp=x.minP/60,vel=hp?x.mill*1000/hp:0,pm=x.pv,
        tStd=x.max?x.mill*1000/x.max*60:0,posible=x.max?hp*x.max/1000:0,op=Math.max(0,posible-x.mill)*pm;opor+=op;
        return {...x,h,hp,vel,pm,mar:x.ing-x.cop,efic:x.max&&vel?vel/x.max:0,valH:h?x.ing/h:0,marH:h?(x.ing-x.cop)/h:0,tStd,tExtra:Math.max(0,x.minP-tStd),opor:op}}).sort((a,b)=>b.valH-a.valH);
    const eficW=maqs.reduce((s,x)=>s+x.efic*x.hp,0),hpT=maqs.filter(x=>x.max).reduce((s,x)=>s+x.hp,0);
    return {ing,cop,mar:ing-cop,perd,mill,minTot,valH:minTot?ing/(minTot/60):0,marH:minTot?(ing-cop)/(minTot/60):0,efic:hpT?eficW/hpT:0,opor,maqs,
      tipos:Object.values(tip).map(x=>({...x,pv:x.mill?x.ing/x.mill:0,mar:x.ing-x.cop,vel:x.minP?x.mill*1000/(x.minP/60):0,valH:x.min?x.ing/(x.min/60):0,sinP:!(x.ing>0)})).sort((a,b)=>b.valH-a.valH)};
  }
  function barrasDiv(items,fmt){if(!items.length)return '<div class="empty">Sin datos.</div>';const max=Math.max(...items.map(i=>Math.abs(i.v)),1e-9);
    return `<div class="hb">${items.map(i=>`<span class="lab" title="${esc(i.l)}">${esc(i.l)}</span><span class="track"><i class="${i.v<0?'g-falla':'g-prod'}" style="width:${(Math.abs(i.v)/max*100).toFixed(1)}%;background:var(--c)"></i></span><span class="val">${fmt(i.v)}</span>`).join('')}</div>`}
  function gaugeVel(x){if(!x.max)return '<span class="muted">sin rango</span>';const top=Math.max(x.max*1.2,x.vel*1.05,1),p=v=>Math.min(100,v/top*100).toFixed(1);
    return `<div class="gauge" title="Mín ${fmtN(x.min)} · Máx ${fmtN(x.max)} · Real ${fmtN(x.vel)}"><span class="band" style="left:${p(x.min)}%;width:${(p(x.max)-p(x.min)).toFixed(1)}%"></span><span class="mark ${x.min&&x.vel<x.min?'low':''}" style="left:${p(x.vel)}%"></span></div>`}
  function vCostos(L){
    if(!canAdmin)return '';
    const c=calcCostos(L),okp=preciosListos();
    return `<section class="panel cost"><div class="row"><h3 style="margin:0">Velocidad, valor y costo del troquelado</h3><span class="chip lockchip">Solo gerencia</span><span class="spacer"></span><a class="linklike" href="#ajustes">Editar valores</a></div>
      ${okp?'':`<div class="banner" style="margin-top:12px">Faltan valores: ingresa en <a href="#ajustes">Ajustes</a> el costo operacional y comercial por millar de cada máquina.</div>`}
      <div class="kpis" style="margin-top:12px">
        ${kpi('Valor comercial',fmtUSD(c.ing),c.mill.toLocaleString('es-EC',{maximumFractionDigits:1})+' millares buenos × valor comercial por millar','prep')}
        ${kpi('Costo operacional',fmtUSD(c.cop),'millares buenos × costo operacional por millar','falla')}
        ${kpi('Margen',fmtUSD(c.mar),fmtUSD(c.marH)+' por hora de trabajo',c.mar<0?'falla':'prod')}
        ${kpi('Valor por hora',fmtUSD(c.valH),'sobre el tiempo total (cuadre + troquelado + descartonado)','prod')}
        ${kpi('Eficiencia de velocidad',fmtP(c.efic),'velocidad real ÷ velocidad máxima',c.efic<0.4?'falla':c.efic<0.7?'pausa':'prod')}
        ${kpi('Valor perdido por defectos',fmtUSD(c.perd),'pliegos con defecto × valor comercial por millar','falla')}
        ${kpi('Valor no logrado por velocidad',fmtUSD(c.opor),'lo que se habría troquelado a velocidad máxima','pausa')}
      </div>
      <h3 style="margin-top:18px">Velocidad por máquina <small class="muted" style="font-family:var(--body);font-size:12px;text-transform:none;letter-spacing:0">franja verde = rango mínimo–máximo · marca = velocidad real</small></h3>
      <div class="tbl"><table><thead><tr><th>Máquina</th><th class="n">Vel. mínima/h</th><th class="n">Vel. máxima/h</th><th class="n">Vel. real/h</th><th style="min-width:180px">Rango</th><th class="n">Eficiencia</th><th>Estado</th><th class="n">Troquelado real</th><th class="n">A vel. máxima</th><th class="n">Tiempo extra</th></tr></thead><tbody>
      ${c.maqs.map(x=>{const[ec,et]=estVel(x.vel,x.m);return `<tr><td><strong>${esc(x.m)}</strong></td><td class="n">${x.min?fmtN(x.min):'—'}</td><td class="n">${x.max?fmtN(x.max):'—'}</td><td class="n"><strong>${fmtN(x.vel)}</strong></td><td>${gaugeVel(x)}</td><td class="n">${x.max?fmtP(x.efic):'—'}</td><td>${et==='—'?'—':`<span class="chip ${ec}">${et}</span>`}</td><td class="n">${fmtH(x.minP)}</td><td class="n">${x.max?fmtH(x.tStd):'—'}</td><td class="n ${x.tExtra>0?'neg':''}">${x.max?fmtH(x.tExtra):'—'}</td></tr>`}).join('')}
      </tbody></table></div>
      <div class="two" style="margin-top:16px">
        <div style="min-width:0"><h3>Valor por hora según máquina</h3>${barrasDiv(c.maqs.map(x=>({l:x.m,v:x.valH})),v=>fmtUSD(v)+'/h')}</div>
        <div style="min-width:0"><h3>Margen por hora según máquina</h3>${barrasDiv(c.maqs.map(x=>({l:x.m,v:x.marH})),v=>fmtUSD(v)+'/h')}</div>
      </div>
      <div class="two" style="margin-top:16px">
        <div style="min-width:0"><h3>Valor por hora según responsable</h3>${barrasDiv(c.tipos.map(x=>({l:x.tipo,v:x.valH})),v=>fmtUSD(v)+'/h')}</div><div></div>
      </div>
      <h3 style="margin-top:18px">Por responsable</h3>
      <div class="tbl"><table><thead><tr><th>Responsable</th><th class="n">Valor promedio por millar</th><th class="n">Millares buenos</th><th class="n">Valor comercial</th><th class="n">Costo operacional</th><th class="n">Margen</th><th class="n">Tiempo total</th><th class="n">Pliegos/h</th><th class="n">Valor por hora</th><th class="n">Perdido por defectos</th></tr></thead><tbody>
      ${c.tipos.map(x=>`<tr><td><strong>${esc(x.tipo)}</strong>${x.sinP?' <span class="chip abierto">sin valor</span>':''}</td><td class="n">${fmtUSD(x.pv)}</td><td class="n">${x.mill.toLocaleString('es-EC',{maximumFractionDigits:1})}</td><td class="n pos">${fmtUSD(x.ing)}</td><td class="n">${fmtUSD(x.cop)}</td><td class="n ${x.mar<0?'neg':'pos'}"><strong>${fmtUSD(x.mar)}</strong></td><td class="n">${fmtH(x.min)}</td><td class="n">${fmtN(x.vel)}</td><td class="n"><strong>${fmtUSD(x.valH)}</strong></td><td class="n neg">${fmtUSD(x.perd)}</td></tr>`).join('')||'<tr><td colspan="10" class="empty">Sin producción en este rango.</td></tr>'}
      </tbody></table></div>
      <h3 style="margin-top:18px">Por máquina</h3>
      <div class="tbl"><table><thead><tr><th>Máquina</th><th class="n">Costo op. / millar</th><th class="n">Comercial / millar</th><th class="n">Millares buenos</th><th class="n">Valor comercial</th><th class="n">Costo operacional</th><th class="n">Margen</th><th class="n">Horas totales</th><th class="n">Valor por hora</th><th class="n">Margen por hora</th><th class="n">Perdido por defectos</th><th class="n">No logrado por velocidad</th></tr></thead><tbody>
      ${c.maqs.map(x=>`<tr><td><strong>${esc(x.m)}</strong></td><td class="n">${fmtUSD(x.po)}</td><td class="n">${fmtUSD(x.pv)}</td><td class="n">${x.mill.toLocaleString('es-EC',{maximumFractionDigits:1})}</td><td class="n pos">${fmtUSD(x.ing)}</td><td class="n">${fmtUSD(x.cop)}</td><td class="n ${x.mar<0?'neg':'pos'}"><strong>${fmtUSD(x.mar)}</strong></td><td class="n">${fmtH(x.h*60)}</td><td class="n"><strong>${fmtUSD(x.valH)}</strong></td><td class="n">${fmtUSD(x.marH)}</td><td class="n neg">${fmtUSD(x.perd)}</td><td class="n neg">${fmtUSD(x.opor)}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="muted" style="font-size:12px;margin:12px 0 0">Cálculo: valor comercial = pliegos buenos ÷ 1.000 × valor comercial por millar de la máquina. Costo operacional = pliegos buenos ÷ 1.000 × costo operacional por millar de la máquina. Margen = valor comercial − costo operacional. Valor por hora = valor comercial ÷ tiempo total (cuadre + troquelado + descartonado), así una producción lenta vale menos por hora. Velocidad real = pliegos buenos ÷ horas de troquelado, comparada con la velocidad mínima y máxima de la máquina. Valor no logrado = millares que faltaron para llegar a la velocidad máxima × valor comercial por millar.</p>
    </section>`;
  }
  const ABIERTOS=new Set();
  const conProd=t=>(t.acts||[]).some(a=>ES_TRAB(a.k));
  function descAparte(L){const out=[];for(const t of L)for(const a of t.acts||[]){if(a.k!=='descartonado')continue;const m=durMin(a),pl=+a.pdesc||0;
    out.push({fecha:t.fecha,orden:a.orden||'',cliente:a.cliente||'',producto:a.producto||'',resp:a.pegado||'',cant:+a.cantOrden||0,min:m,pl,dan:+a.pdan||0,abierta:!a.fin,maq:DESC,vel:m&&a.fin?pl/(m/60):0,ini:a.inicio||''})}
    return out.sort((a,b)=>b.ini.localeCompare(a.ini))}
  function filtradosD(){return TURNOS.filter(t=>t.maquina===DESC&&(!F.desde||t.fecha>=F.desde)&&(!F.hasta||t.fecha<=F.hasta)&&(!F.maq||F.maq===DESC))}
  function vDescAparte(D){if(!D.length)return '';const pl=D.reduce((s,x)=>s+x.pl,0),dn=D.reduce((s,x)=>s+x.dan,0),mn=D.reduce((s,x)=>s+x.min,0);
    return `<section class="panel"><h3>Descartonado</h3><p class="muted hintg">Descartonado que no se hizo el mismo día o se hizo fuera del proceso de la máquina.</p>
    <div class="kpis">${kpi('Registros',D.length,D.filter(x=>x.abierta).length?D.filter(x=>x.abierta).length+' en curso':'todos finalizados','prep')}${kpi('Pliegos descartonados',fmtN(pl),fmtN(mn?pl/(mn/60):0)+' pliegos por hora','prod')}${kpi('Pliegos dañados',fmtN(dn),fmtP(pl+dn?dn/(pl+dn):0)+' del total','falla')}${kpi('Tiempo total',fmtH(mn)+' h','','pausa')}</div>
    <div class="tbl" style="margin-top:12px"><table><thead><tr><th>Fecha</th><th>OC</th><th>Cliente</th><th>Detalle</th><th>Responsable</th><th class="n">Cantidad OC</th><th class="n">Descartonados</th><th class="n">Dañados</th><th class="n">Tiempo</th><th class="n">Pliegos/h</th><th>Estado</th></tr></thead><tbody>
    ${D.map(x=>`<tr><td class="num">${esc(x.fecha)}</td><td class="num"><strong>${esc(x.orden)}</strong></td><td>${esc(x.cliente)}</td><td>${esc(x.producto)}</td><td>${esc(x.resp)}</td><td class="n">${x.cant?fmtN(x.cant):'—'}</td><td class="n">${fmtN(x.pl)}</td><td class="n">${fmtN(x.dan)}</td><td class="n">${fmtH(x.min)}</td><td class="n">${x.vel?fmtN(x.vel):'—'}</td><td><span class="chip ${x.abierta?'abierto':'enviado'}">${x.abierta?'En curso':'Finalizado'}</span></td></tr>`).join('')}</tbody></table></div></section>`}
  function filtrados(){return TURNOS.filter(t=>t.maquina!==DESC&&conProd(t)&&(!F.desde||t.fecha>=F.desde)&&(!F.hasta||t.fecha<=F.hasta)&&(!F.maq||t.maquina===F.maq)&&(!F.op||t.operario===F.op||t.ayudante===F.op))}
  function ordenesDet(L){const m={};
    for(const t of L)for(const a of t.acts||[]){if(!a.orden||!ES_TRAB(a.k))continue;
      const key=a.orden+'|'+t.maquina;const o=m[key]||(m[key]={orden:a.orden,maq:t.maquina,fecha:t.fecha,cliente:'',producto:'',pegado:'',cant:0,cuadre:0,prod:0,desc:0,buenas:0,def:0,ini:a.inicio,abierta:false,ing:0,cop:0,perd:0});
      if(a.cliente)o.cliente=a.cliente;if(a.producto)o.producto=a.producto;if(a.pegado)o.pegado=a.pegado;if(+a.cantOrden)o.cant=+a.cantOrden;
      const min=durMin(a);if(dudoso(a,t.maquina))o.dud=true;if(a.k==='cuadre')o.cuadre+=min;else if(a.k==='descartonado')o.desc+=min;else{const b=+a.buenas||0,df=(a.defectos||[]).reduce((s,x)=>s+(+x.c||0),0);o.prod+=min;o.buenas+=b;o.def+=df;
        o.ing+=b/1000*vCom(t.maquina);o.cop+=b/1000*vOp(t.maquina);o.perd+=df/1000*vCom(t.maquina)}
      if(!a.fin)o.abierta=true;if(a.inicio<o.ini){o.ini=a.inicio;o.fecha=t.fecha}}
    return Object.values(m).map(o=>{const tot=o.cuadre+o.prod+o.desc;return {...o,tot,mar:o.ing-o.cop,soloC:!o.abierta&&o.prod===0,vel:o.prod&&!o.dud?o.buenas/(o.prod/60):0,valH:tot&&!o.dud&&!o.abierta?o.ing/(tot/60):0}}).sort((a,b)=>b.ini.localeCompare(a.ini))}
  function vGerencia(){
    if(!F.desde){const d=new Date();d.setDate(d.getDate()-6);F.desde=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;F.hasta=hoy()}
    F.op='';
    const maqs=[...new Set([...CFG.maquinas,...TURNOS.map(t=>t.maquina)].filter(Boolean))];
    const L=filtrados();const all=L.flatMap(t=>t.acts||[]);const r=resumen(all);const DA=descAparte(filtradosD());
    const rg=[['hoy','Hoy'],['7','7 días'],['30','30 días'],['mes','Este mes']];
    const vivos=[...new Set(TURNOS.filter(t=>{const c=(t.acts||[]).slice(-1)[0];return t.estado==='abierto'&&c&&!c.fin}).map(t=>t.maquina))];
    let h=`<section class="welcome ger"><div class="wl-txt"><span class="eyebrow">Gerencia y Calidad</span><h2>Producción de troquelados</h2>
        <p>${vivos.length?`<i class="pulse" style="--c:#4ade80"></i> Trabajando ahora: ${esc(vivos.join(', '))}`:'Ninguna máquina registrando en este momento.'}</p></div>
      <div class="wl-clock"><button type="button" class="backbtn" id="gLock">Salir de Gerencia</button><b class="num" data-clock>${hora()}</b><span>${esc(fechaLarga())}</span></div></section>
    <section class="panel"><div class="row" style="margin-bottom:12px"><div class="pegs">${rg.map(([k,n])=>`<button type="button" class="peg ${F.rg===k?'on':''}" data-rg="${k}">${n}</button>`).join('')}</div><span class="spacer"></span>${DL?'<button id="btnCsv" class="primary">⬇ Descargar Excel</button>':''}</div><div class="grid">
      <label class="f">Desde<input type="date" id="fDesde" value="${F.desde}"></label>
      <label class="f">Hasta<input type="date" id="fHasta" value="${F.hasta}"></label>
      <label class="f">Máquina<select id="fMaq"><option value="">Todas</option>${maqs.map(m=>`<option ${m===F.maq?'selected':''}>${esc(m)}</option>`).join('')}</select></label>
    </div></section>`;
    if(!L.length&&DA.length)return h+vDescAparte(DA);
    if(!L.length)return h+`<section class="panel empty"><h3>Sin registros en este rango</h3><p style="margin:0">Cuando las máquinas registren producción, aquí verás en vivo el tiempo de cuadre, troquelado y descartonado de cada OC, los pliegos buenos y los defectos.</p></section>`;
    const OD=ordenesDet(L),fin=OD.filter(o=>!o.abierta&&!o.soloC),enp=OD.filter(o=>o.abierta).length,nSC=OD.filter(o=>o.soloC).length;
    const prom=a=>a.length?a.reduce((s,o)=>s+o.tot,0)/a.length:0,promC=fin.length?fin.reduce((s,o)=>s+o.cuadre,0)/fin.length:0;
    const c=canAdmin?calcCostos(L):null,okp=canAdmin&&preciosListos();
    const nDud=dudosos(L).length;
    h+=frases(OD,r,okp?c:null,nDud);
    h+=`<section class="kpis">
      ${kpi('Pliegos buenos',fmtN(r.buenas),'total producido en el periodo','prod')}
      ${kpi('Producciones terminadas',fin.length,(enp?enp+' en proceso':'ninguna pendiente')+(nSC?' · '+nSC+' solo cuadre':''),'prep')}
      ${kpi('Tiempo promedio por producción',fmtH(prom(fin))+' h','desde el cuadre hasta terminar el descartonado','pausa')}
      ${kpi('Merma',fmtP(r.merma),fmtN(r.defectos)+' pliegos con defecto',r.merma>0.03?'falla':r.merma>0.015?'pausa':'prod')}
      ${okp?kpi('Valor comercial',fmtUSD(c.ing),fmtUSD(c.valH)+' por hora de trabajo','prod'):''}
      ${okp?kpi('Margen',fmtUSD(c.mar),'costo operacional '+fmtUSD(c.cop),c.mar<0?'falla':'prod'):''}
    </section>`;
    h+=tarjetasMaq(L,okp?c:null);
    const dias={};for(const t of L){const x=resumen(t.acts||[]);dias[t.fecha]=(dias[t.fecha]||0)+x.buenas}
    const dk=Object.keys(dias).sort();const dmax=Math.max(...dk.map(k=>dias[k]),1);
    h+=`<section class="two"><div class="panel"><h3>Pliegos buenos por día</h3><p class="muted hintg">Cuánto se produjo cada día del periodo.</p>
      <div class="vb">${dk.map(k=>`<div class="col"><b>${fmtN(dias[k])}</b><i style="height:${(dias[k]/dmax*100).toFixed(1)}%"></i></div>`).join('')}</div>
      <div class="vbx">${dk.map(k=>`<span>${k.slice(8)}/${k.slice(5,7)}</span>`).join('')}</div></div>
      <div class="panel"><h3>¿En qué se fue el tiempo?</h3><p class="muted hintg">Cuadre = preparar la máquina. Troquelado = producir. Descartonado = retirar el desperdicio.</p>${barraTiempo(r)}
        <h3 style="margin-top:18px">Defectos más comunes</h3>${barras(Object.entries(r.defT).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([l,v])=>({l,v,g:'falla'})),fmtN)}</div></section>`;
    h+=vDescAparte(DA);
    h+=vRevisar(L);
    h+=`<details class="more" id="gMore" ${MORE_OPEN?'open':''}><summary><span>Ver tablas detalladas</span><small>Velocidad, valor, costo y margen por máquina y responsable, cada OC y reportes diarios</small></summary><div class="more-b">`;
    h+=vCostos(L);
    // por máquina
    const porMaq={};for(const t of L){(porMaq[t.maquina]||(porMaq[t.maquina]=[])).push(...(t.acts||[]))}
    const maqRows=Object.entries(porMaq).map(([m,a])=>[m,resumen(a)]);
    const rank=[...maqRows].sort((x,y)=>y[1].buenas-x[1].buenas);const rmax=Math.max(...rank.map(r=>r[1].buenas),1);
    const pegM={};for(const t of L)for(const ac of t.acts||[]){if(ac.k!=='produccion')continue;const p=ac.pegado||'SIN TIPO';const m=t.maquina;((pegM[m]||(pegM[m]={}))[p]=(pegM[m][p]||0)+(+ac.buenas||0))}
    const pegs=[...new Set(Object.values(pegM).flatMap(o=>Object.keys(o)))];
    h+=`<section class="panel"><h3>Producción por máquina</h3><p class="muted" style="margin:-4px 0 12px;font-size:13px">Ordenado de mayor a menor producción en el rango elegido.</p>
      <div class="tbl"><table><thead><tr><th>#</th><th>Máquina</th><th style="min-width:160px">Pliegos buenos</th><th class="n">OC</th><th class="n">Cuadre</th><th class="n">Troquelado</th><th class="n">Descartonado</th><th class="n">Tiempo total</th><th class="n">Pliegos/h</th><th class="n">Merma</th></tr></thead><tbody>
      ${rank.map(([m,x],i)=>`<tr><td class="num">${i+1}</td><td><strong>${esc(m)}</strong></td><td><div class="rk"><span class="track"><i style="width:${(x.buenas/rmax*100).toFixed(1)}%"></i></span><span class="num">${fmtN(x.buenas)}</span></div></td><td class="n">${OD.filter(o=>o.maq===m).length}</td><td class="n">${fmtH(x.g.prep)}</td><td class="n">${fmtH(x.g.prod)}</td><td class="n">${fmtH(x.g.pausa)}</td><td class="n">${fmtH(x.total)}</td><td class="n">${fmtN(x.vel)}</td><td class="n">${fmtP(x.merma)}</td></tr>`).join('')}</tbody></table></div>
      ${pegs.length?`<h3 style="margin-top:16px">Pliegos buenos por responsable</h3><div class="tbl"><table><thead><tr><th>Máquina</th>${pegs.map(p=>`<th class="n">${esc(p)}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>
      ${rank.map(([m,x])=>`<tr><td>${esc(m)}</td>${pegs.map(p=>`<td class="n">${pegM[m]&&pegM[m][p]?fmtN(pegM[m][p]):'—'}</td>`).join('')}<td class="n"><strong>${fmtN(x.buenas)}</strong></td></tr>`).join('')}</tbody></table></div>`:''}
    </section>`;
    // producciones por OC
    const cst=canAdmin;
    h+=`<section><h3>Producciones por OC</h3><p class="muted" style="margin:-4px 0 10px;font-size:13px">Tiempo total de cada producción, desde el inicio del cuadre hasta finalizar el troquelado o el descartonado.</p><div class="tbl"><table><thead><tr><th>Fecha</th><th>OC</th><th>Cliente</th><th>Detalle</th><th>Máquina</th><th>Responsable</th><th class="n">Cantidad</th><th class="n">Pliegos buenos</th><th class="n">Avance</th><th class="n">Cuadre</th><th class="n">Troquelado</th><th class="n">Descartonado</th><th class="n">Tiempo total</th><th class="n">Pliegos/h</th>${cst?'<th>Velocidad</th><th class="n">Comercial/millar</th><th class="n">Valor comercial</th><th class="n">Costo operacional</th><th class="n">Margen</th><th class="n">Valor por hora</th>':''}<th>Estado</th></tr></thead><tbody>
      ${OD.map(o=>`<tr><td class="num">${esc(o.fecha)}</td><td class="num"><strong>${esc(o.orden)}</strong></td><td>${esc(o.cliente)}</td><td>${esc(o.producto)}</td><td>${esc(o.maq)}</td><td>${esc(o.pegado)}</td><td class="n">${o.cant?fmtN(o.cant):'—'}</td><td class="n">${fmtN(o.buenas)}</td><td class="n">${o.cant?fmtP(o.buenas/o.cant):'—'}</td><td class="n">${fmtH(o.cuadre)}</td><td class="n">${fmtH(o.prod)}</td><td class="n">${fmtH(o.desc)}</td><td class="n"><strong>${fmtH(o.tot)}</strong></td><td class="n">${o.dud?'<span class="chip falla-c">revisar</span>':fmtN(o.vel)}</td>${cst?`<td>${(()=>{const[ec,et]=estVel(o.vel,o.maq);return et==='—'?'—':`<span class="chip ${ec}">${et}</span>`})()}</td><td class="n">${fmtUSD(vCom(o.maq))}</td><td class="n pos">${fmtUSD(o.ing)}</td><td class="n">${fmtUSD(o.cop)}</td><td class="n ${o.mar<0?'neg':'pos'}">${fmtUSD(o.mar)}</td><td class="n">${o.valH?fmtUSD(o.valH):'—'}</td>`:''}<td><span class="chip ${o.abierta?'abierto':o.soloC?'soloc-c':'enviado'}">${o.abierta?'En proceso':o.soloC?'Solo cuadre':'Finalizada'}</span></td></tr>`).join('')}</tbody></table></div></section>`;
    // reportes del día
    h+=`<section><h3>Reportes diarios por máquina</h3><div class="tbl" style="overflow:visible">
      ${L.map(t=>{const x=resumen(t.acts||[]);const ocs=[...new Set((t.acts||[]).map(a=>a.orden).filter(Boolean))];return `<details class="rep" data-tid="${esc(t.id)}" ${ABIERTOS.has(t.id)?'open':''}><summary><span class="num">${esc(t.fecha)}</span><span>${esc(t.maquina)}</span><span>${ocs.length} OC${ocs.length?': '+esc(ocs.join(', ')):''}</span><span class="num">${fmtH(x.total)} h</span><span class="num">${fmtN(x.buenas)} u</span><span class="chip ${t.estado==='enviado'?'enviado':'abierto'}">${t.estado==='enviado'?'Enviado':'En curso'}</span></summary>
        <div class="body">${bloqueResumen(t)}<div style="height:12px"></div>${tablaActs(t.acts||[],false)}${t.obsTurno?`<p><strong>Observaciones:</strong> ${esc(t.obsTurno)}</p>`:''}</div></details>`}).join('')}
    </div></section>`;
    h+='</div></details>';
    if(!canAdmin)h+=`<p class="muted" style="font-size:12px">Los costos y la comparación de velocidad solo se muestran a usuarios con acceso de Editor.</p>`;
    return h;
  }
  let MORE_OPEN=false;
  function dudosos(L){const out=[];for(const t of L)for(const a of t.acts||[]){const why=dudoso(a,t.maquina);if(why)out.push({t,a,why})}return out}
  function vRevisar(L){const D=dudosos(L);if(!D.length)return '';
    return `<section class="panel revisar"><h3>Registros a revisar (${D.length})</h3><p class="muted hintg">Estos registros tienen tiempos o cantidades que no son posibles (por ejemplo, pruebas hechas en segundos). <b>No se usan</b> para velocidad, costos ni beneficio. Corrige el conteo desde el registro de la máquina o elimínalos.</p>
    <div class="tbl"><table><thead><tr><th>Fecha</th><th>Máquina</th><th>OC</th><th>Producto</th><th class="n">Minutos</th><th class="n">Pliegos buenos</th><th>Motivo</th></tr></thead><tbody>
    ${D.map(({t,a,why})=>`<tr><td class="num">${esc(t.fecha)}</td><td>${esc(t.maquina)}</td><td class="num">${esc(a.orden||'')}</td><td>${esc(a.producto||'')}</td><td class="n">${durMin(a).toFixed(1)}</td><td class="n">${fmtN(a.buenas)}</td><td><span class="chip falla-c">${esc(why)}</span></td></tr>`).join('')}</tbody></table></div></section>`}
  function frases(OD,r,c,nDud){
    const F=[],fin=OD.filter(o=>!o.abierta&&!o.soloC),nSC=OD.filter(o=>o.soloC);
    if(nDud)F.push(['bad',`Hay <b>${nDud}</b> registro(s) con tiempos o cantidades imposibles (por ejemplo, pruebas de segundos). No se usan en velocidad ni costos; están al final en <b>Registros a revisar</b>.`]);
    F.push(['ok',`Se terminaron <b>${fin.length}</b> producciones (OC) con <b>${fmtN(r.buenas)}</b> pliegos buenos.${OD.filter(o=>o.abierta).length?` Hay <b>${OD.filter(o=>o.abierta).length}</b> todavía en proceso.`:''}`]);
    if(nSC.length)F.push(['warn',`<b>${nSC.length}</b> OC solo tuvieron cuadre, sin producción (${fmtH(nSC.reduce((s,o)=>s+o.cuadre,0))} h de cuadre): ${nSC.slice(0,6).map(o=>esc(o.orden)).join(', ')}${nSC.length>6?'…':''}.`]);
    if(fin.length){const pr=fin.reduce((s,o)=>s+o.tot,0)/fin.length,pc=fin.reduce((s,o)=>s+o.cuadre,0)/fin.length;
      F.push(['info',`Cada producción tomó en promedio <b>${fmtH(pr)} h</b>: ${fmtH(pc)} h preparando la máquina (cuadre) y ${fmtH(pr-pc)} h troquelando y descartonando.`])}
    const pm={};for(const o of OD)pm[o.maq]=(pm[o.maq]||0)+o.buenas;const top=Object.entries(pm).sort((a,b)=>b[1]-a[1])[0];
    if(top&&top[1]&&Object.keys(pm).length>1)F.push(['ok',`La máquina que más produjo fue <b>${esc(top[0])}</b> con ${fmtN(top[1])} pliegos.`]);
    if(r.total){const sh=r.g.prep/r.total;F.push([sh>0.35?'warn':'ok',`El cuadre ocupó el <b>${fmtP(sh)}</b> del tiempo.${sh>0.35?' Es alto: más de un tercio del tiempo se va en preparar la máquina.':' Está en un nivel razonable.'}`])}
    const dt=Object.entries(r.defT).sort((a,b)=>b[1]-a[1])[0];
    F.push([r.merma>0.03?'bad':r.merma>0.015?'warn':'ok',`La merma fue <b>${fmtP(r.merma)}</b> (${fmtN(r.defectos)} pliegos con defecto)${dt?`; el defecto más común fue <b>${esc(dt[0])}</b>`:''}.`]);
    if(c){F.push(['ok',`El valor comercial del troquelado fue <b>${fmtUSD(c.ing)}</b>, es decir <b>${fmtUSD(c.valH)} por cada hora</b> de trabajo (cuadre + troquelado + descartonado).`]);
      F.push([c.mar<0?'bad':'ok',`El costo operacional fue <b>${fmtUSD(c.cop)}</b>, así que el margen fue <b>${fmtUSD(c.mar)}</b> (${fmtUSD(c.marH)} por hora).`]);
      const bt=c.tipos.filter(x=>x.ing>0)[0];if(bt&&c.tipos.length>1)F.push(['info',`El responsable que más valor genera por hora es <b>${esc(bt.tipo)}</b> (${fmtUSD(bt.valH)} por hora).`]);
      const best=c.maqs[0];if(best&&c.maqs.length>1)F.push(['info',`La máquina que más valor genera por hora es <b>${esc(best.m)}</b> (${fmtUSD(best.valH)} por hora).`]);
      const lentas=c.maqs.filter(x=>x.min&&x.vel&&x.vel<x.min);
      if(lentas.length)F.push(['bad',`Trabajaron más lento que su velocidad mínima: ${lentas.map(x=>`<b>${esc(x.m)}</b> (${fmtN(x.vel)} pliegos/h, su mínimo es ${fmtN(x.min)})`).join(', ')}.`]);
      else if(c.maqs.some(x=>x.min))F.push(['ok','Todas las máquinas trabajaron dentro de su velocidad mínima o más.']);
      if(c.perd>1)F.push(['warn',`Los pliegos con defecto representan <b>${fmtUSD(c.perd)}</b> de valor perdido.`]);
      if(c.opor>1)F.push(['warn',`Si las máquinas hubieran trabajado a su velocidad máxima, en el mismo tiempo se habría troquelado <b>${fmtUSD(c.opor)}</b> más.`])}
    return `<section class="panel plain"><h3>Resumen en palabras</h3><ul class="frases">${F.map(([t,x])=>`<li class="fr-${t}"><span class="fi">${{ok:'✓',info:'i',warn:'!',bad:'✕'}[t]}</span><p>${x}</p></li>`).join('')}</ul></section>`;
  }
  function tarjetasMaq(L,c){
    const porMaq={};for(const t of L)(porMaq[t.maquina]||(porMaq[t.maquina]=[])).push(...(t.acts||[]));
    const rows=Object.entries(porMaq).map(([m,a])=>({m,r:resumen(a),k:c&&c.maqs.find(x=>x.m===m)})).sort((a,b)=>b.r.buenas-a.r.buenas);
    return `<section><h3>¿Cómo le fue a cada máquina?</h3><div class="mcards">${rows.map(({m,r,k})=>{
      const v=k?k.vel:r.vel,et=k?estVel(k.vel,m)[1]:'—',sem=et==='Bajo el mínimo'?'rojo':(et==='En rango'||et==='Sobre el máximo')?'verde':'gris',
        lab=sem==='rojo'?'Lenta':et==='Sobre el máximo'?'Muy rápida':sem==='verde'?'Velocidad normal':'Producción';
      return `<div class="mcard s-${sem}"><div class="mc-h"><b>${esc(m)}</b><span class="sem">${lab}</span></div>
        <div class="mc-big"><b class="num">${fmtN(r.buenas)}</b><span>pliegos buenos</span></div>
        <div class="mc-row"><span>Velocidad de troquelado</span><b>${fmtN(v)} pliegos/h</b></div>
        ${k&&k.max?gaugeVel(k)+`<div class="mc-rng"><span>mín ${fmtN(k.min)}</span><span>máx ${fmtN(k.max)}</span></div>`:''}
        <div class="mc-row"><span>Tiempo trabajado</span><b>${fmtH(r.total)} h</b></div>
        <div class="mc-row"><span>Merma</span><b>${fmtP(r.merma)}</b></div>
        ${k?`<div class="mc-row"><span>Valor comercial</span><b class="pos">${fmtUSD(k.ing)}</b></div><div class="mc-row"><span>Costo operacional</span><b>${fmtUSD(k.cop)}</b></div><div class="mc-row"><span>Margen</span><b class="${k.mar<0?'neg':'pos'}">${fmtUSD(k.mar)}</b></div><div class="mc-row"><span>Valor por hora</span><b>${fmtUSD(k.valH)}</b></div>${k.opor>1?`<p class="mc-note">A velocidad máxima habría troquelado ${fmtUSD(k.opor)} más en el mismo tiempo.</p>`:''}`:''}
      </div>`}).join('')}</div></section>`;
  }
  function cargarLib(url,glob){if(window[glob])return Promise.resolve(window[glob]);if(Array.isArray(url))return url.reduce((pr,u)=>pr.catch(()=>cargarLib(u,glob)),Promise.reject());return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=url;sc.onload=()=>window[glob]?res(window[glob]):rej(new Error(glob));sc.onerror=()=>rej(new Error(glob));setTimeout(()=>rej(new Error(glob+' timeout')),15000);document.head.appendChild(sc)})}
  function filasDetalle(){const t=csv().replace(/^﻿/,'').split('\r\n').map(l=>{const out=[];let cur='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch==='"'&&l[i+1]==='"'){cur+='"';i++}else if(ch==='"')q=false;else cur+=ch}else if(ch==='"')q=true;else if(ch===';'){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out});const io=t[0].indexOf('Orden');return t.map((r,k)=>k===0?r:r.map((v,j)=>j!==io&&/^-?\d+(,\d+)?$/.test(v)?+v.replace(',','.'):v))}
  async function exportarExcel(){
    const EJ=await cargarLib(['exceljs.min.js','https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js','https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'],'ExcelJS');
    const L=filtrados(),r=resumen(L.flatMap(t=>t.acts||[])),OD=ordenesDet(L),fin=OD.filter(o=>!o.abierta&&!o.soloC),adm=canAdmin,c=adm?calcCostos(L):null,okp=!!(adm&&preciosListos());
    const prom=fin.length?fin.reduce((s,o)=>s+o.tot,0)/fin.length:0,hh=m=>m/1440;
    const frs=[...new DOMParser().parseFromString(frases(OD,r,okp?c:null,dudosos(L).length),'text/html').querySelectorAll('.frases li')].map(li=>[(li.className.match(/fr-(\w+)/)||[])[1]||'info',li.querySelector('p').textContent]);
    const K={navy:'FF14325C',teal:'FF0B7A93',tealS:'FFD6EFF4',green:'FF16A34A',greenS:'FFDCF5E4',red:'FFDC2626',redS:'FFFDE2E2',orange:'FFD97706',orangeS:'FFFCEFD9',blue:'FF2563EB',blueS:'FFDDE8FD',gray:'FF56657A',light:'FFF2F5FA',white:'FFFFFFFF',line:'FFD4DCE7',ink:'FF0F1B2D'};
    const FILL=a=>({type:'pattern',pattern:'solid',fgColor:{argb:a}}),BOR={top:{style:'thin',color:{argb:K.line}},bottom:{style:'thin',color:{argb:K.line}},left:{style:'thin',color:{argb:K.line}},right:{style:'thin',color:{argb:K.line}}};
    const FMT={n:'#,##0',d:'#,##0.0',h:'[<0.0416667][m]" min";[h]" h "mm" min"',p:'0.0%',u:'"$"#,##0.00',t:'@'};
    const wb=new EJ.Workbook();wb.creator='Mundografic · Troquelados';wb.created=new Date();
    const periodo=`${F.desde||'inicio'} a ${F.hasta||hoy()}`+(F.maq?` · ${F.maq}`:' · todas las máquinas');
    // ===== helpers del tablero =====
    const W=wb.addWorksheet('Tablero',{views:[{showGridLines:false,zoomScale:90}],properties:{tabColor:{argb:K.teal}},pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
    W.columns=[{width:2},{width:27},...Array(11).fill(0).map(()=>({width:15})),{width:2}];
    const col=i=>W.getColumn(i).letter;let R=1;
    const banda=(texto,sub)=>{W.mergeCells(R,2,R,13);const a=W.getCell(R,2);a.value=texto;a.font={bold:true,size:20,color:{argb:K.white}};a.fill=FILL(K.navy);a.alignment={vertical:'middle',indent:1};W.getRow(R).height=38;R++;
      W.mergeCells(R,2,R,13);const b=W.getCell(R,2);b.value=sub;b.font={size:11,color:{argb:K.white}};b.fill=FILL(K.teal);b.alignment={vertical:'middle',indent:1};W.getRow(R).height=22;R+=2};
    const titulo=(t,ayuda)=>{W.mergeCells(R,2,R,13);const a=W.getCell(R,2);a.value=t.toUpperCase();a.font={bold:true,size:13,color:{argb:K.navy}};a.border={bottom:{style:'medium',color:{argb:K.teal}}};W.getRow(R).height=22;R++;
      if(ayuda){W.mergeCells(R,2,R,13);const b=W.getCell(R,2);b.value=ayuda;b.font={italic:true,size:9,color:{argb:K.gray}};R++}};
    const tarjetas=lista=>{if(lista.length>6){tarjetas(lista.slice(0,6));tarjetas(lista.slice(6));return}lista.forEach((k,i)=>{const c1=2+i*2+(lista.length<6?Math.floor((6-lista.length)):0)*0,cc=2+i*2;const tone={prod:[K.green,K.greenS],prep:[K.blue,K.blueS],pausa:[K.orange,K.orangeS],falla:[K.red,K.redS],teal:[K.teal,K.tealS]}[k.g||'teal'];
        W.mergeCells(R,cc,R,cc+1);W.mergeCells(R+1,cc,R+1,cc+1);W.mergeCells(R+2,cc,R+2,cc+1);
        const a=W.getCell(R,cc),b=W.getCell(R+1,cc),d=W.getCell(R+2,cc);
        a.value=k.l.toUpperCase();a.font={bold:true,size:9,color:{argb:K.gray}};a.fill=FILL(tone[1]);a.border={top:{style:'thick',color:{argb:tone[0]}}};a.alignment={indent:1,vertical:'middle',wrapText:true};
        b.value=k.v;b.numFmt=FMT[k.f]||FMT.n;b.font={bold:true,size:22,color:{argb:tone[0]}};b.fill=FILL(tone[1]);b.alignment={indent:1,vertical:'middle',horizontal:'left'};
        d.value=k.s||'';d.font={size:9,color:{argb:K.gray}};d.fill=FILL(tone[1]);d.alignment={indent:1,vertical:'top',wrapText:true}});
      W.getRow(R).height=26;W.getRow(R+1).height=36;W.getRow(R+2).height=28;R+=4};
    const tabla=(heads,rows,fmts,opt={})=>{const r0=R;heads.forEach((h,i)=>{const x=W.getCell(R,2+i);x.value=h;x.font={bold:true,size:10,color:{argb:K.white}};x.fill=FILL(K.navy);x.alignment={wrapText:true,vertical:'middle',horizontal:i?'center':'left'};x.border=BOR});W.getRow(R).height=32;R++;
      rows.forEach((row,j)=>{row.forEach((v,i)=>{const x=W.getCell(R,2+i);x.value=v;if(fmts[i]&&typeof v==='number')x.numFmt=FMT[fmts[i]];x.border=BOR;x.fill=FILL(j%2?K.light:K.white);x.alignment={vertical:'middle',horizontal:i?'right':'left',shrinkToFit:i===0};if(i===0)x.font={bold:true,color:{argb:K.ink}}});W.getRow(R).height=20;R++});
      const r1=r0+1,r2=R-1;R++;return{r1,r2,c:i=>col(2+i)}};
    const barra=(t,i,color)=>{if(t.r2<t.r1)return;W.addConditionalFormatting({ref:`${t.c(i)}${t.r1}:${t.c(i)}${t.r2}`,rules:[{type:'dataBar',priority:1,minLength:0,maxLength:100,gradient:false,cfvo:[{type:'num',value:0},{type:'max'}],color:{argb:color}}]})};
    const semaf=(t,i,a,b)=>{if(t.r2<t.r1)return;W.addConditionalFormatting({ref:`${t.c(i)}${t.r1}:${t.c(i)}${t.r2}`,rules:[{type:'iconSet',priority:1,iconSet:'3TrafficLights1',showValue:true,cfvo:[{type:'num',value:0},{type:'num',value:a},{type:'num',value:b}]}]})};
    const escala=(t,i,inv)=>{if(t.r2<t.r1)return;W.addConditionalFormatting({ref:`${t.c(i)}${t.r1}:${t.c(i)}${t.r2}`,rules:[{type:'colorScale',priority:1,cfvo:[{type:'min'},{type:'max'}],color:inv?[{argb:'FF63BE7B'},{argb:'FFF8696B'}]:[{argb:'FFF8696B'},{argb:'FF63BE7B'}]}]})};
    const pinta=(t,i,fn)=>{for(let rr=t.r1;rr<=t.r2;rr++){const x=W.getCell(rr,2+i),tone=fn(x.value);if(tone){x.fill=FILL(tone[1]);x.font={bold:true,color:{argb:tone[0]}};x.alignment={horizontal:'center',vertical:'middle'}}}};
    // ===== TABLERO =====
    banda('PRODUCCIÓN DE TROQUELADOS · TABLERO DE GERENCIA',`Mundografic · Periodo: ${periodo} · Generado: ${new Date().toLocaleString('es-EC')}`);
    titulo('Indicadores principales');
    const kp=[{l:'Pliegos buenos',v:r.buenas,f:'n',s:'total producido',g:'prod'},{l:'Producciones terminadas',v:fin.length,f:'n',s:OD.filter(o=>o.abierta).length+' en proceso · '+OD.filter(o=>o.soloC).length+' solo cuadre',g:'prep'},{l:'Tiempo promedio por producción',v:prom/1440,f:'h',s:'cuadre + troquelado + descartonado',g:'pausa'},{l:'Merma',v:r.merma,f:'p',s:fmtN(r.defectos)+' pliegos con defecto',g:r.merma>0.03?'falla':r.merma>0.015?'pausa':'prod'}];
    if(okp)kp.push({l:'Valor comercial',v:c.ing,f:'u',s:fmtUSD(c.valH)+' por hora',g:'teal'},{l:'Margen',v:c.mar,f:'u',s:'costo operacional '+fmtUSD(c.cop),g:c.mar<0?'falla':'prod'});
    else kp.push({l:'Velocidad promedio',v:r.vel,f:'n',s:'pliegos por hora de troquelado',g:'teal'});
    tarjetas(kp);
    titulo('Resumen en palabras');
    frs.forEach(([t,x])=>{const tone={ok:[K.green,K.greenS],info:[K.blue,K.blueS],warn:[K.orange,K.orangeS],bad:[K.red,K.redS]}[t]||[K.gray,K.light];
      const a=W.getCell(R,2);a.value={ok:'✓ Bien',info:'ℹ Dato',warn:'! Atención',bad:'✕ Problema'}[t]||'';a.font={bold:true,color:{argb:K.white}};a.fill=FILL(tone[0]);a.alignment={horizontal:'center',vertical:'middle'};
      W.mergeCells(R,3,R,13);const b=W.getCell(R,3);b.value=x;b.fill=FILL(tone[1]);b.alignment={wrapText:true,vertical:'middle',indent:1};b.font={size:11,color:{argb:K.ink}};W.getRow(R).height=x.length>120?36:22;R++});
    R++;
    // máquinas
    titulo('¿Cómo le fue a cada máquina?','Semáforo de eficiencia: verde = 70% o más de la velocidad máxima · amarillo = 40–70% · rojo = menos de 40%. Las barras comparan las máquinas entre sí.');
    const porMaq={};for(const t of L)(porMaq[t.maquina]||(porMaq[t.maquina]=[])).push(...(t.acts||[]));
    const mq=Object.entries(porMaq).map(([m,a])=>{const x=resumen(a),k=c&&c.maqs.find(y=>y.m===m),vm=velMaq(m);return{m,x,k,vm}}).sort((a,b)=>b.x.buenas-a.x.buenas);
    const mh=['Máquina','Velocidad','Pliegos buenos','Pliegos por hora','Vel. mínima','Vel. máxima','Eficiencia','Tiempo total','Merma'],mf=['','','n','n','n','n','p','h','p'];
    if(okp){mh.push('Valor comercial','Costo operacional','Margen','Valor por hora');mf.push('u','u','u','u')}
    const tm=tabla(mh,mq.map(({m,x,k,vm})=>{const v=k?k.vel:x.vel,row=[m,k&&vm.max?estVel(v,m)[1]:'Sin rango',x.buenas,Math.round(v),vm.min||'—',vm.max||'—',k&&vm.max?k.efic:'—',hh(x.total),x.merma];if(okp)row.push(k?k.ing:0,k?k.cop:0,k?k.mar:0,k?k.valH:0);return row}),mf);
    pinta(tm,1,v=>v==='Bajo el mínimo'?[K.red,K.redS]:v==='En rango'?[K.green,K.greenS]:v==='Sobre el máximo'?[K.blue,K.blueS]:[K.gray,K.light]);
    barra(tm,2,'FF86EFAC');semaf(tm,6,0.4,0.7);escala(tm,8,true);if(okp){barra(tm,9,'FF7DD3FC');barra(tm,11,'FF86EFAC');barra(tm,12,'FF93C5FD')}
    // tipos de troquelado
    if(okp&&c.tipos.length){titulo('Valor por responsable','Ordenado por valor por hora: muestra quién rinde más por cada hora de máquina.');
      const tt=tabla(['Responsable','Valor prom. por millar','Millares buenos','Valor comercial','Costo operacional','Margen','Tiempo total','Pliegos por hora','Valor por hora','Perdido por defectos'],c.tipos.map(x=>[x.tipo,x.pv,Math.round(x.mill*10)/10,x.ing,x.cop,x.mar,hh(x.min),Math.round(x.vel),x.valH,x.perd]),['','u','d','u','u','u','h','n','u','u']);
      barra(tt,3,'FF7DD3FC');barra(tt,5,'FF86EFAC');barra(tt,8,'FF93C5FD');barra(tt,9,'FFFCA5A5')}
    // por día y defectos
    const dias={};for(const t of L){const x=resumen(t.acts||[]);const d=dias[t.fecha]||(dias[t.fecha]={b:0,d:0,m:0});d.b+=x.buenas;d.d+=x.defectos;d.m+=x.total}
    titulo('Pliegos buenos por día','La barra verde funciona como gráfico: mientras más larga, más se produjo ese día.');
    const td=tabla(['Fecha','Pliegos buenos','Defectos','Tiempo total'],Object.keys(dias).sort().map(k=>[k,dias[k].b,dias[k].d,hh(dias[k].m)]),['t','n','n','h']);
    W.mergeCells;barra(td,1,'FF86EFAC');barra(td,2,'FFFCA5A5');
    const dt=Object.entries(r.defT).sort((a,b)=>b[1]-a[1]);
    if(dt.length){titulo('Defectos más comunes');const tf=tabla(['Defecto','Pliegos','% del total'],dt.map(([k,v])=>[k,v,r.defectos?v/r.defectos:0]),['','n','p']);barra(tf,1,'FFFCA5A5')}
    const du=dudosos(L);
    if(du.length){titulo('Registros a revisar','No se usan en velocidad ni valor: tiempos o cantidades imposibles.');const tr=tabla(['Fecha','Máquina','OC','Tiempo','Pliegos buenos','Motivo'],du.map(({t,a,why})=>[t.fecha,t.maquina,a.orden||'',durMin(a)/1440,+a.buenas||0,why]),['t','','t','h','n','']);pinta(tr,5,()=>[K.red,K.redS])}
    // ===== hojas con tablas filtrables =====
    const hojaTabla=(nombre,tname,heads,rows,fmts,widths,cf)=>{if(!rows.length)return;const ws=wb.addWorksheet(nombre,{views:[{state:'frozen',ySplit:1,showGridLines:false}]});
      ws.addTable({name:tname,ref:'A1',headerRow:true,style:{theme:'TableStyleMedium2',showRowStripes:true},columns:heads.map(h=>({name:h,filterButton:true})),rows});
      heads.forEach((h,i)=>{const cl=ws.getColumn(i+1);cl.width=widths[i]||14;if(fmts[i]&&fmts[i]!=='t')cl.numFmt=FMT[fmts[i]]});ws.getRow(1).height=30;ws.getRow(1).alignment={wrapText:true,vertical:'middle'};
      if(cf)cf(ws,rows.length+1);};
    const oh=['Fecha','OC','Cliente','Detalle','Máquina','Responsable','Cantidad OC','Pliegos buenos','Defectos','Avance','Cuadre','Troquelado','Descartonado','Tiempo total','Pliegos por hora','Velocidad','Estado'],of=['t','t','','','','','n','n','n','p','h','h','h','h','n','',''];
    if(okp){oh.push('Comercial por millar','Valor comercial','Costo operacional','Margen','Valor por hora');of.push('u','u','u','u','u')}
    hojaTabla('Producciones por OC','TProducciones',oh,OD.map(o=>{const row=[o.fecha,String(o.orden),o.cliente,o.producto,o.maq,o.pegado,o.cant||0,o.buenas,o.def,o.cant?Math.min(o.buenas/o.cant,9.99):0,hh(o.cuadre),hh(o.prod),hh(o.desc),hh(o.tot),o.dud?0:Math.round(o.vel),o.dud?'Registro a revisar':estVel(o.vel,o.maq)[1],o.abierta?'En proceso':o.soloC?'Solo cuadre':'Finalizada'];if(okp)row.push(vCom(o.maq),o.ing,o.cop,o.mar,o.valH||0);return row}),of,[11,10,22,26,24,14,12,12,10,10,10,12,12,12,12,16,12,12,14,14,13,13],
      (ws,n)=>{ws.addConditionalFormatting({ref:`J2:J${n}`,rules:[{type:'dataBar',priority:1,cfvo:[{type:'num',value:0},{type:'num',value:1}],color:{argb:'FF86EFAC'}}]});
        ws.addConditionalFormatting({ref:`P2:P${n}`,rules:[{type:'containsText',operator:'containsText',text:'Bajo',priority:1,style:{fill:FILL(K.redS),font:{color:{argb:K.red},bold:true}}},{type:'containsText',operator:'containsText',text:'En rango',priority:2,style:{fill:FILL(K.greenS),font:{color:{argb:K.green},bold:true}}},{type:'containsText',operator:'containsText',text:'revisar',priority:3,style:{fill:FILL(K.orangeS),font:{color:{argb:K.orange},bold:true}}}]});
        ws.addConditionalFormatting({ref:`Q2:Q${n}`,rules:[{type:'containsText',operator:'containsText',text:'proceso',priority:1,style:{fill:FILL(K.orangeS),font:{color:{argb:K.orange},bold:true}}}]})});
    if(okp)hojaTabla('Costos por máquina','TMaquinas',['Máquina','Costo op. por millar','Comercial por millar','Millares buenos','Valor comercial','Costo operacional','Margen','Horas totales','Valor por hora','Margen por hora','Perdido por defectos'],c.maqs.map(x=>[x.m,x.po,x.pv,Math.round(x.mill*10)/10,x.ing,x.cop,x.mar,hh(x.h*60),x.valH,x.marH,x.perd]),['','u','u','d','u','u','u','h','u','u','u'],[30,14,14,14,16,16,14,12,14,14,16],
      (ws,n)=>ws.addConditionalFormatting({ref:`G2:G${n}`,rules:[{type:'dataBar',priority:1,cfvo:[{type:'num',value:0},{type:'max'}],color:{argb:'FF86EFAC'}}]}));
    if(okp)hojaTabla('Responsables','TTipos',['Responsable','Valor prom. por millar','Millares buenos','Valor comercial','Costo operacional','Margen','Tiempo total','Pliegos por hora','Valor por hora','Perdido por defectos'],c.tipos.map(x=>[x.tipo,x.pv,Math.round(x.mill*10)/10,x.ing,x.cop,x.mar,hh(x.min),Math.round(x.vel),x.valH,x.perd]),['','u','d','u','u','u','h','n','u','u'],[24,14,14,16,16,14,12,14,14,18],
      (ws,n)=>ws.addConditionalFormatting({ref:`I2:I${n}`,rules:[{type:'dataBar',priority:1,cfvo:[{type:'num',value:0},{type:'max'}],color:{argb:'FF93C5FD'}}]}));
    const DAx=descAparte(filtradosD());
    hojaTabla('Descartonado','TDescAparte',['Fecha','OC','Cliente','Detalle','Responsable','Cantidad OC','Descartonados','Dañados','Tiempo','Pliegos por hora','Estado'],DAx.map(x=>[x.fecha,String(x.orden),x.cliente,x.producto,x.resp,x.cant||0,x.pl,x.dan,x.min/1440,Math.round(x.vel),x.abierta?'En curso':'Finalizado']),['t','t','','','','n','n','n','h','n',''],[11,10,22,26,20,12,13,11,12,13,12],
      (ws,n)=>ws.addConditionalFormatting({ref:`G2:G${n}`,rules:[{type:'dataBar',priority:1,cfvo:[{type:'num',value:0},{type:'max'}],color:{argb:'FF86EFAC'}}]}));
    hojaTabla('Defectos','TDefectos',['Defecto','Pliegos','% del total'],dt.map(([k,v])=>[k,v,r.defectos?v/r.defectos:0]),['','n','p'],[32,12,12],(ws,n)=>ws.addConditionalFormatting({ref:`B2:B${n}`,rules:[{type:'dataBar',priority:1,cfvo:[{type:'num',value:0},{type:'max'}],color:{argb:'FFFCA5A5'}}]}));
    const det=filasDetalle(),im=det[0].indexOf('Minutos');if(im>=0){det[0][im]='Tiempo trabajado';for(let k=1;k<det.length;k++)det[k][im]=typeof det[k][im]==='number'?det[k][im]/1440:det[k][im]}
    hojaTabla('Detalle de registros','TDetalle',det[0].map((h,i)=>h||('Col'+i)),det.slice(1).map(r=>r.map(v=>v===''?null:v)),det[0].map((h,i)=>i===im?'h':''),det[0].map(h=>/Producto|Cliente|Actividad|Detalle|Tipo/.test(h)?22:/Tiempo/.test(h)?16:12));
    return await wb.xlsx.writeBuffer();
  }
  function csv(){
    const cst=canAdmin;const n2=x=>x.toFixed(2).replace('.',',');
    const rows=[['Fecha','Maquina','Estado','Actividad','Grupo','Orden','Cliente','Producto','Responsable','Cant. orden','Inicio','Fin','Minutos','Contador','Pliegos buenos','Defectos','Detalle defectos','Observacion',...(cst?['Comercial por millar USD','Valor comercial USD','Costo operacional USD','Velocidad pliegos/h']:[])]];
    for(const t of filtrados())for(const a of t.acts||[]){const d=ACT[a.k]||{n:a.k,g:''};const df=(a.defectos||[]);const ndf=df.reduce((s,x)=>s+(+x.c||0),0);
      let extra=[];if(cst){const ing=d.prod?(+a.buenas||0)/1000*vCom(t.maquina):0,co=d.prod?(+a.buenas||0)/1000*vOp(t.maquina):0;const vel=d.prod&&durMin(a)?(+a.buenas||0)/(durMin(a)/60):0;extra=[d.prod?n2(vCom(t.maquina)):'',n2(ing),n2(co),vel?Math.round(vel):'']}
      rows.push([t.fecha,t.maquina,t.estado,d.n,GRUPOS[d.g]||'',a.orden||'',a.cliente||'',a.producto||'',a.pegado||'',a.cantOrden||'',hhmm(a.inicio),hhmm(a.fin),Math.round(durMin(a)),a.contador||'',a.buenas||'',ndf,df.map(x=>x.t+': '+x.c).join(' / '),a.obs||'',...extra])}
    return '﻿'+rows.map(r=>r.map(v=>{v=String(v??'');return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')).join('\r\n');
  }

  /* ===== Vista: Ajustes ===== */
  function vAjustes(){
    if(!canAdmin)return `<section class="panel empty">Solo el responsable del sistema puede cambiar los ajustes.</section>`;
    return `<section class="panel"><h2>Ajustes</h2><p class="muted" style="margin:4px 0 14px">Estos datos los ven todos los equipos de planta.</p>
      <div class="grid">
        <label class="f">Correo de Gerencia<input id="aGer" type="email" value="${esc(CFG.correoGerencia)}" placeholder="gerencia@empresa.com"></label>
        <label class="f">Correo de Calidad<input id="aCal" type="email" value="${esc(CFG.correoCalidad)}"></label>
      </div>
      <label class="f" style="margin-top:12px">Máquinas (una por línea)<textarea id="aMaq" rows="5">${esc(CFG.maquinas.join('\n'))}</textarea></label>
      <div class="row" style="margin-top:14px"><button class="primary big" id="btnCfg">Guardar ajustes</button></div></section>
    <section class="panel"><div class="row"><h2>Velocidades y valores</h2><span class="chip lockchip">Solo gerencia</span></div><p class="muted" style="margin:4px 0 14px">Los operarios no ven estos valores. Se usan para el análisis de velocidad, valor comercial, costo operacional y margen.</p>
      <h3>Velocidad y costos por máquina</h3>
      <div class="tbl"><table><thead><tr><th>Máquina</th><th class="n">Velocidad mínima<br><small>pliegos por hora</small></th><th class="n">Velocidad máxima<br><small>pliegos por hora</small></th><th class="n">Costo operacional<br><small>USD por millar</small></th><th class="n">Costo comercial<br><small>USD por millar</small></th></tr></thead><tbody>
      ${CFG.maquinas.map((m,i)=>`<tr><td><strong>${esc(m)}</strong></td>${['vmin','vmax','op','com'].map(k=>`<td class="n"><input class="money" data-pk="${k}" data-pm="${i}" inputmode="decimal" value="${esc(PRECIOS[k][m]??'')}" placeholder="0"></td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      <div class="row" style="margin-top:14px"><button class="primary big" id="btnPrecios">Guardar valores</button></div></section>`;
  }

  /* ===== Modales ===== */
  function modal(html){$('#modalBox').innerHTML=html;$('#modal').hidden=false;const f=$('#modalBox input,#modalBox select,#modalBox textarea');if(f)f.focus()}
  function cerrarModal(){$('#modal').hidden=true;$('#modalBox').innerHTML=''}
  const MOTIVOS={mantenimiento:['Falla mecánica','Falla eléctrica','Banda / transporte','Encolador / cola','Ajuste de guías','Cambio de repuesto','Otro'],otro:['Falta de personal','Corte de energía','Pedido del supervisor','Prueba de material','Otro']};
  function soloNum(el){el.addEventListener('input',()=>{const v=el.value.replace(/\D/g,'');if(v!==el.value)el.value=v})}
  function pedirConteo(a,listo){
    const cant=+a.cantOrden||0,prev=acumOrden(a.orden,a.id);
    const dv={};for(const x of a.defectos||[])dv[x.t]=x.c;
    modal(`<h2>Registro y conteo de pliegos</h2>
      <p class="muted" style="margin:0">Orden <strong>${esc(a.orden||'—')}</strong> · ${esc(a.producto||'')} · desde ${hhmm(a.inicio)}</p>
      <div class="oc-info"><span>Cantidad OC <strong class="num">${cant?fmtN(cant):'—'}</strong></span><span>Ya producido <strong class="num">${fmtN(prev)}</strong></span><span>Faltan <strong class="num">${cant?fmtN(Math.max(0,cant-prev)):'—'}</strong></span></div>
      <div class="grid2">
        <label class="bf"><span>1 · Contador de máquina</span><small>El número que marca el contador</small><input id="cCont" class="bignum" inputmode="numeric" value="${esc(a.contador||'')}"></label>
        <label class="bf"><span>2 · Pliegos buenos</span><small>Los pliegos buenos que contaste</small><input id="cBue" class="bignum" inputmode="numeric" value="${esc(a.buenas||'')}"></label>
      </div>
      <div><span class="flab">3 · Defectos <small>escribe la cantidad solo donde hubo</small></span>
        <div class="defgrid">${DEFECTOS.map((t,i)=>`<label class="defi"><span>${esc(t)}</span><input data-di="${i}" inputmode="numeric" value="${esc(dv[t]||'')}" placeholder="0"></label>`).join('')}</div></div>
      <div class="check" id="cCheck" aria-live="polite"></div>
      <label class="f">Observación<input id="cObs" value="${esc(a.obs||'')}" placeholder="Obligatoria si el conteo no cuadra"></label>
      <p id="cErr" class="err" hidden></p>
      <div class="row"><button id="cCancel">Cancelar</button><span class="spacer"></span><button class="primary big" id="cOk">Guardar y finalizar</button></div>`);
    document.querySelectorAll('#modalBox input[inputmode=numeric]').forEach(soloNum);
    const val=()=>{const c=$('#cCont').value,b=$('#cBue').value;const defs=[...document.querySelectorAll('[data-di]')].map(i=>({t:DEFECTOS[+i.dataset.di],c:i.value})).filter(x=>+x.c>0);return{c,b,defs,sd:defs.reduce((s,x)=>s+(+x.c),0)}};
    const chk=()=>{const{c,b,sd}=val(),el=$('#cCheck');
      document.querySelectorAll('.defi').forEach(l=>l.classList.toggle('has',+l.querySelector('input').value>0));
      if(c===''||b===''){el.className='check';el.textContent='Llena el contador y las unidades buenas para ver si cuadra.';return}
      const tot=+b+sd,dif=+c-tot;el.className='check '+(dif<0?'bad':(+c&&dif/(+c)>0.05)?'warn':'good');
      el.innerHTML=`Buenas <b>${fmtN(b)}</b> + defectos <b>${fmtN(sd)}</b> = <b>${fmtN(tot)}</b> · contador <b>${fmtN(c)}</b> → ${dif<0?'<b>No cuadra:</b> supera al contador':dif===0?'<b>Cuadra ✓</b>':`diferencia <b>${fmtN(dif)}</b>${(+c&&dif/(+c)>0.05)?' (registra el defecto o explica)':''}`}`};
    document.querySelectorAll('#modalBox input').forEach(i=>i.addEventListener('input',chk));chk();
    $('#cCancel').onclick=cerrarModal;
    $('#cOk').onclick=()=>{const{c,b,defs,sd}=val(),ob=$('#cObs').value.trim();
      const err=m=>{const e=$('#cErr');e.textContent=m;e.hidden=false};
      if(c==='')return err('Escribe el contador de la máquina.');
      if(b==='')return err('Escribe las unidades buenas (0 si no hubo).');
      if(+b+sd>+c)return err(`Buenas + defectos (${fmtN(+b+sd)}) no puede ser mayor que el contador (${fmtN(c)}). Revisa los números.`);
      if(+c>0&&(+c-(+b+sd))/(+c)>0.05&&!ob)return err(`Faltan ${fmtN(+c-(+b+sd))} unidades por explicar. Regístralas como defecto o escribe el motivo en Observación.`);
      const tot=prev+(+b);
      {const mins=durMin({inicio:a.inicio,fin:a.fin||new Date().toISOString()}),vv=mins?(+b)/(mins/60):0;
       if(+b>0&&vv>VEL_TOPE)return err(`En ${fmtH(mins)} h no es posible troquelar ${fmtN(b)} pliegos (serían ${fmtN(vv)} pliegos por hora). Revisa el número o finaliza cuando la producción termine de verdad.`);}
      if(cant&&tot>cant*1.05&&!ob)return err(`La orden ${a.orden} sumaría ${fmtN(tot)} buenas y la OC es de ${fmtN(cant)}. Revisa el conteo o explica en Observación.`);
      a.contador=c;a.buenas=b;a.defectos=defs;a.obs=ob;cerrarModal();listo()};
  }
  function pedirDesc(a,listo){
    modal(`<h2>Pliegos descartonados</h2><p class="muted" style="margin:0">OC <strong>${esc(a.orden||'—')}</strong> · ${esc(a.producto||'')} · ${esc(a.pegado||'')} · desde ${hhmm(a.inicio)} (${fmtH(durMin(a))} h)</p>
      <div class="grid2"><label class="bf"><span>1 · Pliegos descartonados</span><small>Los pliegos que quedaron listos</small><input id="dPl" class="bignum" inputmode="numeric" value="${esc(a.pdesc||'')}"></label>
      <label class="bf"><span>2 · Pliegos dañados</span><small>Rotos o dañados al descartonar (0 si no hubo)</small><input id="dDan" class="bignum" inputmode="numeric" value="${esc(a.pdan||'')}"></label></div>
      <label class="f">Observación<input id="dObs" value="${esc(a.obs||'')}" placeholder="Opcional"></label><p id="dErr" class="err" hidden></p>
      <div class="row"><button id="dNo">Cancelar</button><span class="spacer"></span><button class="primary big" id="dOk">Guardar y finalizar</button></div>`);
    soloNum($('#dPl'));soloNum($('#dDan'));$('#dNo').onclick=cerrarModal;
    $('#dOk').onclick=()=>{const pl=$('#dPl').value,dn=$('#dDan').value,err=m=>{const x=$('#dErr');x.textContent=m;x.hidden=false};
      if(pl==='')return err('Escribe los pliegos descartonados (0 si no hubo).');
      const mins=durMin({inicio:a.inicio,fin:a.fin||new Date().toISOString()});if(+pl>0&&mins&&(+pl)/(mins/60)>VEL_DESC)return err(`En ${fmtH(mins)} h no es posible descartonar ${fmtN(pl)} pliegos. Revisa el número.`);
      a.pdesc=pl;a.pdan=dn||'0';a.obs=$('#dObs').value.trim();cerrarModal();listo()};
  }
  function pedirTexto(titulo,ayuda,listo,ops=[]){
    modal(`<h2>${esc(titulo)}</h2>${ops.length?`<span class="flab">Toca el motivo</span><div class="chips">${ops.map(o=>`<button type="button" class="nchip" data-op="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:''}
    <label class="f">${esc(ayuda)}<input id="tTxt" placeholder="Escribe o toca un motivo"></label><p id="tErr" class="err" hidden>Toca o escribe el motivo.</p>
    <div class="row"><button id="tCancel">Cancelar</button><span class="spacer"></span><button class="primary big" id="tOk">Empezar</button></div>`);
    document.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const i=$('#tTxt');i.value=b.dataset.op==='Otro'?'':b.dataset.op;document.querySelectorAll('[data-op]').forEach(x=>x.classList.toggle('on',x===b));i.focus()});
    $('#tCancel').onclick=cerrarModal;
    const ok=()=>{const v=$('#tTxt').value.trim();if(!v){$('#tErr').hidden=false;return}cerrarModal();listo(v)};
    $('#tOk').onclick=ok;$('#tTxt').onkeydown=e=>{if(e.key==='Enter')ok()};
  }
  function ultimaOrden(n){let r=null;const scan=acts=>{for(const a of acts||[])if(a.orden===n)r={cliente:a.cliente,producto:a.producto,pegado:a.pegado,cant:a.cantOrden}};for(const t of [...TURNOS].sort((x,y)=>(x.fecha||'').localeCompare(y.fecha||'')))if(!T||t.id!==T.id)scan(t.acts);if(T)scan(T.acts);return r}
  function pedirOrden(){
    const o={...(T.ordenActual||{})};let peg=o.pegado||'';
    modal(`<h2>Cargar orden</h2><p class="muted" style="margin:0">Copia los datos de la orden de producción impresa.</p>
      <label class="f">Nº de orden (OP)<input id="pOP" class="bignum" inputmode="numeric" value="${esc(o.orden||'')}" placeholder="Ej. 323502"></label>
      <p class="okmsg" id="pFound" hidden></p>
      <div class="grid2"><label class="f">Cliente<input id="pCli" value="${esc(o.cliente||'')}"></label>
      <label class="f">Cantidad de la OC<input id="pCant" class="bignum" inputmode="numeric" value="${esc(o.cant||'')}" placeholder="Unidades"></label></div>
      <label class="f">Concepto / producto<input id="pPro" value="${esc(o.producto||'')}"></label>
      <div><span class="flab">Proceso</span><div class="tiles peg">${PEGADOS.map(x=>`<button type="button" class="tile sm ${peg===x?'on':''}" data-peg="${x}">${x}</button>`).join('')}</div></div>
      <p id="pErr" class="err" hidden></p>
      <div class="row"><button id="pNo">Cancelar</button><span class="spacer"></span><button class="primary big" id="pOk">Guardar orden</button></div>`);
    const setPeg=v=>{peg=v;document.querySelectorAll('[data-peg]').forEach(x=>x.classList.toggle('on',x.dataset.peg===v))};
    document.querySelectorAll('[data-peg]').forEach(b=>b.onclick=()=>setPeg(b.dataset.peg));
    soloNum($('#pOP'));soloNum($('#pCant'));
    $('#pOP').onchange=()=>{const n=$('#pOP').value,f=$('#pFound');if(!n){f.hidden=true;return}const u=ultimaOrden(n);
      if(u){if(!$('#pCli').value)$('#pCli').value=u.cliente||'';if(!$('#pPro').value)$('#pPro').value=u.producto||'';if(!$('#pCant').value)$('#pCant').value=u.cant||'';if(!peg&&u.pegado)setPeg(u.pegado);
        f.textContent=`Orden ${n} ya registrada antes: datos cargados. Llevan ${fmtN(acumOrden(n))} unidades buenas.`;f.hidden=false}else f.hidden=true};
    $('#pNo').onclick=cerrarModal;
    $('#pOk').onclick=()=>{const err=m=>{const e=$('#pErr');e.textContent=m;e.hidden=false};
      const op=$('#pOP').value,cant=$('#pCant').value;
      if(!op){$('#pOP').focus();return err('Escribe el número de orden.')}
      if(!(+cant>0)){$('#pCant').focus();return err('Escribe la cantidad de la OC.')}
      if(!peg)return err('Toca el proceso.');
      T.ordenActual={orden:op,cliente:$('#pCli').value.trim().toUpperCase(),producto:$('#pPro').value.trim().toUpperCase(),pegado:peg,cant};
      cerrarModal();save(true);render();toast('Orden '+op+' cargada')};
  }
  function editarRegistro(a){
    const d=ACT[a.k]||{n:a.k,c:''};
    modal(`<h2>Detalle del registro</h2><p class="muted" style="margin:0"><strong>${esc(d.c+' '+d.n)}</strong>${a.orden?' · OC '+esc(a.orden):''} · ${hhmm(a.inicio)}–${a.fin?hhmm(a.fin):'en curso'} (${fmtH(durMin(a))} h)</p>
      <p class="muted" style="margin:0;font-size:12px">Las horas las registra el sistema automáticamente y no se pueden modificar.</p>
      <label class="f">Observación<input id="eObs" value="${esc(a.obs||'')}"></label>
      ${d.prod&&a.fin?'<button id="eCont">Corregir conteo y defectos</button>':''}
      <div class="row">${canAdmin?'<button class="danger" id="eDel">Eliminar</button>':''}<button id="eNo">Cancelar</button><span class="spacer"></span><button class="primary big" id="eOk">Guardar</button></div>`);
    $('#eNo').onclick=cerrarModal;
    if($('#eCont'))$('#eCont').onclick=()=>pedirConteo(a,()=>{save(true);render()});
    if($('#eDel'))$('#eDel').onclick=()=>confirmar('¿Eliminar esta actividad?',()=>{T.acts=T.acts.filter(x=>x!==a);save(true);render()});
    $('#eOk').onclick=()=>{a.obs=$('#eObs').value.trim();cerrarModal();save(true);render()};
  }
  function confirmar(msg,listo,si='Sí, eliminar',det=''){
    modal(`<h2>${esc(msg)}</h2>${det?`<p class="muted" style="margin:0">${esc(det)}</p>`:''}<div class="row"><button id="qNo">Cancelar</button><span class="spacer"></span><button class="primary big" id="qSi" style="background:var(--falla);border-color:var(--falla);color:#fff">${esc(si)}</button></div>`);
    $('#qNo').onclick=cerrarModal;$('#qSi').onclick=()=>{cerrarModal();listo()};
  }

  /* ===== Acciones ===== */
  function cerrarActual(luego){
    const cur=actual();
    if(cur&&!cur.fin){
      const fin=()=>{cur.fin=new Date().toISOString();luego()};
      if(ACT[cur.k]&&ACT[cur.k].prod)pedirConteo(cur,fin);else fin();
    }else luego();
  }
  function iniciarAct(k){
    const d=ACT[k],cur=actual();
    if(cur&&!cur.fin&&cur.k===k){toast('Esa actividad ya está en curso');return}
    const o=T.ordenActual||{};
    if(d.orden&&!ordenLista(o)){const id=!o.orden?'oOrden':!(+o.cant>0)?'oCant':'oResp';toast(id==='oResp'?'Escribe el responsable':'Primero completa la OC');const hd=$('#repHead');if(hd){hd.classList.remove('shake');void hd.offsetWidth;hd.classList.add('shake');hd.scrollIntoView({behavior:'smooth',block:'center'})}if(id&&$('#'+id))$('#'+id).focus();return}
    const arranca=obs=>cerrarActual(()=>{
      const a={id:uid(),k,inicio:new Date().toISOString(),fin:null,obs:obs||''};
      if(d.orden)Object.assign(a,{orden:o.orden,cliente:o.cliente||'',producto:o.producto||'',pegado:o.pegado||'',cantOrden:o.cant||'',instr:o.instr||''});
      if(d.prod)Object.assign(a,{contador:'',buenas:'',defectos:[]});
      T.acts.push(a);LAST=a.id;save(true);render();setTimeout(()=>{LAST=null},1500);
    });
    if(d.obs)pedirTexto(d.c+' '+d.n,'Detalle del motivo',arranca,MOTIVOS[k]||[]);else arranca('');
  }
  function editarHora(a,f,val){
    if(!val)return false;const old=a[f];
    const base=new Date(a.inicio);const [hh,mm]=val.split(':').map(Number);
    const d=new Date(base);d.setHours(hh,mm,0,0);
    if(f==='fin'&&d<new Date(a.inicio))d.setDate(d.getDate()+1);
    if(f==='inicio'){const prevDay=new Date(T.fecha+'T00:00');if(d<prevDay)d.setDate(d.getDate()+1)}
    a[f]=d.toISOString();
    const i=T.acts.indexOf(a),prev=T.acts[i-1],next=T.acts[i+1],P=x=>Date.parse(x);
    const bad=(a.fin&&P(a.fin)<=P(a.inicio))||(prev&&prev.fin&&P(a.inicio)<P(prev.fin))||(next&&a.fin&&P(a.fin)>P(next.inicio))||P(a[f])>Date.now()+60000;
    if(bad){a[f]=old;return false}
    return true;
  }

  /* ===== Eventos ===== */
  function bind(v){
    const gf=$('#gForm');if(gf){gf.onsubmit=async e=>{e.preventDefault();const val=$('#gPass').value.trim().toUpperCase();const h=await sha256(val);
      if(h?h===GER_HASH:val==='CALIDAD'){GER_OK=true;try{sessionStorage.setItem('trq.ger','1')}catch(x){}render();scrollTo(0,0)}
      else{const er=$('#gErr');er.hidden=false;const c=$('.lk-card');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');$('#gPass').select()}};setTimeout(()=>{const x=$('#gPass');if(x)x.focus()},50)}
    const gl=$('#gLock');if(gl)gl.onclick=()=>{GER_OK=false;try{sessionStorage.removeItem('trq.ger')}catch(x){}location.hash='registro'};
    if(v==='registro'){
      document.querySelectorAll('[data-maqgo]').forEach(b=>b.onclick=()=>entrarMaquina(b.dataset.maqgo));
      const iF=$('#iFecha');if(iF&&!T)iF.onchange=()=>{INI.fecha=iF.value||hoy();render()};
      const bci=$('#btnCierre');if(bci)bci.onclick=()=>{CIERRE=($('#iFecha')&&$('#iFecha').value)||hoy();CIERRE_OK=null;render();scrollTo(0,0)};
      const cF=$('#cFecha');if(cF)cF.onchange=()=>{CIERRE=cF.value||hoy();CIERRE_OK=null;render()};
      const od=$('#obsDia');if(od)od.oninput=()=>{OBSDIA[CIERRE]=od.value};
      const bed=$('#btnEnviarDia');if(bed)bed.onclick=async()=>{const f=CIERRE,pd=prodDia(f);
        if(pd.run.length){toast('Primero finaliza las producciones en curso');return}
        if(!DB){toast('Sin base de datos: no se puede enviar');return}
        bed.disabled=true;const ts=new Date().toISOString();
        try{for(const t of [...pd.Ls,...pd.Ds]){if(t.estado!=='enviado')await DB.doc('turnos/'+t.id).update({estado:'enviado',enviado:ts,cerrado:ts})}
          await DB.doc('cierres/'+f).set({fecha:f,enviado:ts,obs:(OBSDIA[f]??'').trim(),producciones:pd.OD.length,productos:pd.prods.length,buenas:pd.r.buenas,defectos:pd.r.defectos,minutos:Math.round(pd.r.total),
            detalle:pd.prods.map(x=>({producto:x.producto,cliente:x.cliente,ocs:x.ocs,maquinas:x.maqs,buenas:x.buenas,defectos:x.def,minutos:Math.round(x.tot)}))});
          CIERRES[f]={fecha:f,enviado:ts,obs:(OBSDIA[f]??'').trim()};CIERRE_OK=f;render();scrollTo(0,0)}
        catch(e){bed.disabled=false;toast('No se pudo enviar: '+(e.message||e.code))}};
      const dcp=$('#dCopiar');if(dcp)dcp.onclick=async()=>{const txt=textoDia(CIERRE,prodDia(CIERRE));try{await navigator.clipboard.writeText(txt);toast('Resumen copiado')}catch(e){modal(`<h2>Copia el resumen</h2><textarea id="cpTxt" rows="14" readonly>${esc(txt)}</textarea><div class="row"><span class="spacer"></span><button id="cpOk" class="primary">Listo</button></div>`);$('#cpTxt').select();$('#cpOk').onclick=cerrarModal}};
      const dcs=$('#dCsv');if(dcs)dcs.onclick=async()=>{const tx=dcs.textContent;dcs.disabled=true;dcs.textContent='Preparando Excel…';let data,fn=`produccion_troquelados_${CIERRE}.xlsx`;
        try{data=await exportarDia(CIERRE,prodDia(CIERRE))}catch(e){data=csvDia(CIERRE,prodDia(CIERRE));fn=fn.replace('.xlsx','.csv');toast('No se pudo crear el Excel con formato; se descarga en CSV')}
        try{await DL.save({filename:fn,data})}catch(e){if(e&&e.code!=='cancelled'&&e.code!=='declined')toast('No se pudo descargar el archivo')}dcs.disabled=false;dcs.textContent=tx};
      document.querySelectorAll('.btnMaqs').forEach(b=>b.onclick=salirMaquina);
      document.querySelectorAll('[data-maq]').forEach(b=>b.onclick=()=>{INI.maq=b.dataset.maq;lsSet('trq.maq',INI.maq);document.querySelectorAll('[data-maq]').forEach(x=>x.classList.toggle('on',x===b));updIni()});
      const iop=$('#iOp');if(iop){iop.addEventListener('input',updIni);updIni()}
      document.querySelectorAll('[data-turno]').forEach(b=>b.onclick=()=>{INI.turno=b.dataset.turno;document.querySelectorAll('[data-turno]').forEach(x=>x.classList.toggle('on',x===b))});
      document.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.fill);if(i){i.value=b.dataset.name;updIni()}});
      const ini=$('#btnIniciar');
      if(ini)ini.onclick=()=>{
        if(!INI.maq||!CFG.maquinas.includes(INI.maq)){toast('Paso 1: toca la máquina');return}
        const op=$('#iOp').value.trim();if(!op){toast('Escribe o toca el nombre del operario');$('#iOp').focus();return}
        const enLista=n=>!CFG.personal.length||CFG.personal.includes(n.toUpperCase());
        if(!enLista(op)){toast(op.toUpperCase()+' no está en el personal del área. Tócalo de la lista o pide que lo agreguen en Ajustes.');$('#iOp').focus();return}
        const ay=$('#iAy').value.trim();if(ay&&!enLista(ay)){toast(ay.toUpperCase()+' no está en el personal del área.');$('#iAy').focus();return}
        T={id:uid(),fecha:$('#iFecha').value||hoy(),turno:'Único',maquina:INI.maq,operario:op.toUpperCase(),ayudante:$('#iAy').value.trim().toUpperCase(),estado:'abierto',creado:new Date().toISOString(),acts:[],ordenActual:{},obsTurno:''};
        lsSet('trq.turno',T.id);fase='registro';save(true);render();scrollTo(0,0);
      };
      document.querySelectorAll('[data-reanudar]').forEach(b=>b.onclick=()=>{const t=TURNOS.find(x=>x.id===b.dataset.reanudar);if(!t)return;T=JSON.parse(JSON.stringify(t));T.acts=T.acts||[];T.ordenActual=T.ordenActual||{};lsSet('trq.turno',T.id);fase=t.cerrado?'resumen':'registro';render()});
      const oMap={oOrden:'orden',oCliente:'cliente',oProducto:'producto',oCant:'cant',oInstr:'instr',oResp:'pegado'};
      for(const[id,k]of Object.entries(oMap)){const el=$('#'+id);if(!el)continue;const num=k==='orden'||k==='cant';if(num)soloNum(el);
        el.addEventListener('input',()=>{T.ordenActual=T.ordenActual||{};T.ordenActual[k]=num?el.value:el.value.toUpperCase();updOrdenUI();save()});
        el.addEventListener('change',()=>{T.ordenActual[k]=el.value.trim().toUpperCase();
          if(k==='orden'&&el.value){const u=ultimaOrden(el.value);if(u){const fill=(fid,fk,v)=>{const f=$('#'+fid);if(f&&!f.value&&v){f.value=v;T.ordenActual[fk]=v}};fill('oCliente','cliente',u.cliente);fill('oProducto','producto',u.producto);fill('oCant','cant',u.cant);toast('Orden '+el.value+' encontrada: datos cargados')}}
          updOrdenUI();save(true)})}
      document.querySelectorAll('[data-peg]').forEach(b=>b.onclick=()=>{T.ordenActual=T.ordenActual||{};T.ordenActual.pegado=b.dataset.peg;document.querySelectorAll('[data-peg]').forEach(x=>x.classList.toggle('on',x===b));updOrdenUI();save(true)});
      const bc=$('#bCuadre');if(bc)bc.onclick=()=>{const cur=actual(),run=cur&&!cur.fin?cur:null;
        if(run&&run.k==='cuadre'){toast('El cuadre ya está en curso');return}
        if(run){toast('Hay una producción en curso. Finalízala primero.');return}
        iniciarAct('cuadre')};
      const bp=$('#bPegado');if(bp)bp.onclick=()=>{const cur=actual(),run=cur&&!cur.fin?cur:null;
        if(run&&run.k==='produccion'){toast('El troquelado ya está en curso');return}
        if(run&&run.k==='descartonado'){toast('Ya se está descartonando. Toca FINALIZAR PRODUCCIÓN al terminar.');return}iniciarAct('produccion')};
      const bd=$('#bDesc');if(bd)bd.onclick=()=>{const cur=actual(),run=cur&&!cur.fin?cur:null;
        if(run&&run.k==='descartonado'){toast('El descartonado ya está en curso');return}
        if(esD()){if(run){toast('Hay un descartonado en curso');return}iniciarAct('descartonado');return}
        if(!run||run.k!=='produccion'){toast('Primero inicia el troquelado de la OC');return}iniciarAct('descartonado')};
      const bf=$('#bFinProd');if(bf)bf.onclick=finalizarProd;
      const bfc=$('#bFinCuadre');if(bfc)bfc.onclick=terminarCuadre;
      document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>iniciarAct(b.dataset.act));
      document.querySelectorAll('.btnFin').forEach(fin=>fin.onclick=()=>{if(!T.acts.length){toast('No hay actividades registradas');return}confirmar('¿Terminar la jornada?',()=>cerrarActual(()=>{T.cerrado=new Date().toISOString();fase='resumen';save(true);render();scrollTo(0,0)}),'Sí, terminar','Se cierra la actividad en curso (si hay troquelado se pide el conteo) y verás el resumen del día para enviarlo.')});
      const vol=$('#btnVolver');if(vol)vol.onclick=()=>{fase='registro';T.cerrado=null;save();render()};
      const obs=$('#obsTurno');if(obs)obs.onchange=()=>{T.obsTurno=obs.value.trim();save()};
      const env=$('#btnEnviar');if(env)env.onclick=async()=>{
        const falta=T.acts.find(a=>ACT[a.k]&&ACT[a.k].prod&&a.buenas==='');
        if(falta){toast('Falta el conteo de una producción. Usa el botón Conteo.');return}
        if(obs)T.obsTurno=obs.value.trim();
        T.estado='enviado';T.enviado=new Date().toISOString();env.disabled=true;
        save(true);await flush();
        fase='enviado';render();scrollTo(0,0);
      };
      const cp=$('#btnCopiar');if(cp)cp.onclick=async()=>{const txt=textoCorreo(T);try{await navigator.clipboard.writeText(txt);toast('Resumen copiado')}catch(e){modal(`<h2>Copia el resumen</h2><textarea id="cpTxt" rows="12" readonly>${esc(txt)}</textarea><div class="row"><span class="spacer"></span><button id="cpOk" class="primary">Listo</button></div>`);$('#cpTxt').select();$('#cpOk').onclick=cerrarModal}};
      const nv=$('#btnNuevo');if(nv)nv.onclick=salirMaquina;
      updOrdenUI();
      document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const a=T.acts.find(x=>x.id===b.dataset.edit);if(a)editarRegistro(a)});
      document.querySelectorAll('[data-conteo]').forEach(b=>b.onclick=()=>{const a=T.acts.find(x=>x.id===b.dataset.conteo);if(a)pedirConteo(a,()=>{save(true);render()})});
    }
    if(v==='gerencia'){
      const up=()=>{F.desde=$('#fDesde').value;F.hasta=$('#fHasta').value;F.maq=$('#fMaq').value;F.op='';F.rg='';render()};
      document.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{const d=new Date(),f=x=>`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`;let a=new Date(d);
        if(b.dataset.rg==='7')a.setDate(d.getDate()-6);else if(b.dataset.rg==='30')a.setDate(d.getDate()-29);else if(b.dataset.rg==='mes')a=new Date(d.getFullYear(),d.getMonth(),1);
        F.desde=f(a);F.hasta=f(d);F.rg=b.dataset.rg;render()});
      ['#fDesde','#fHasta','#fMaq'].forEach(s=>{const e=$(s);if(e)e.onchange=up});
      const gm=$('#gMore');if(gm)gm.ontoggle=()=>{MORE_OPEN=gm.open};
      document.querySelectorAll('details.rep').forEach(d=>d.ontoggle=()=>{d.open?ABIERTOS.add(d.dataset.tid):ABIERTOS.delete(d.dataset.tid)});
      const c=$('#btnCsv');if(c)c.onclick=async()=>{const nb=`gerencia_troquelados_${F.desde||'inicio'}_${F.hasta||hoy()}`;c.disabled=true;const tx=c.textContent;c.textContent='Preparando Excel…';
        let data=null,fn=nb+'.xlsx';try{data=await exportarExcel()}catch(e){data=csv();fn=nb+'.csv';toast('No se pudo crear el Excel con hojas; se descarga en CSV')}
        try{await DL.save({filename:fn,data})}catch(e){if(e&&e.code!=='cancelled'&&e.code!=='declined')toast('No se pudo descargar el archivo')}c.disabled=false;c.textContent=tx};
    }
    if(v==='ajustes'){
      const guardaPersonal=async lista=>{if(!DB){toast('Sin base de datos');return false}
        try{await DB.doc('config/general').set({maquinas:CFG.maquinas,correoGerencia:CFG.correoGerencia,correoCalidad:CFG.correoCalidad,personal:lista});CFG.personal=lista;return true}catch(e){toast('No se pudo guardar: '+(e.message||e.code));return false}};
      const pa=$('#pAdd'),pn=$('#pNom');
      const add=async()=>{const n=pn.value.trim().replace(/\s+/g,' ').toUpperCase();if(!n){pn.focus();return}
        if(CFG.personal.includes(n)){toast(n+' ya está en la lista');return}
        pa.disabled=true;if(await guardaPersonal([...CFG.personal,n].sort((a,b)=>a.localeCompare(b,'es')))){toast(n+' añadido');render();const x=$('#pNom');if(x)x.focus()}else pa.disabled=false};
      if(pa){pa.onclick=add;pn.onkeydown=e=>{if(e.key==='Enter')add()}}
      document.querySelectorAll('[data-prm]').forEach(b=>b.onclick=()=>{const n=CFG.personal[+b.dataset.prm];
        confirmar('¿Quitar a '+n+' del personal?',async()=>{if(await guardaPersonal(CFG.personal.filter(x=>x!==n))){toast(n+' quitado');render()}},'Sí, quitar','Sus turnos anteriores se conservan.')});
      const bp=$('#btnPrecios');if(bp)bp.onclick=async()=>{
        const num=el=>{const v=String(el.value).trim().replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');return v===''?'':(isFinite(+v)&&+v>=0?+v:NaN)};
        const nv={vmin:{...PRECIOS.vmin},vmax:{...PRECIOS.vmax},op:{...PRECIOS.op},com:{...PRECIOS.com}};let bad=false;
        document.querySelectorAll('[data-pk]').forEach(el=>{const x=num(el),m=CFG.maquinas[+el.dataset.pm];if(Number.isNaN(x))bad=true;else if(x==='')delete nv[el.dataset.pk][m];else nv[el.dataset.pk][m]=x});
        for(const m of CFG.maquinas){if(+nv.vmin[m]&&+nv.vmax[m]&&+nv.vmin[m]>+nv.vmax[m]){toast(m+': la velocidad mínima no puede ser mayor que la máxima');return}}
        if(bad){toast('Revisa los valores: solo números, por ejemplo 12,50');return}
        if(!DB){toast('Sin base de datos');return}
        bp.disabled=true;try{await DB.doc('precios/general').set(nv);PRECIOS=nv;toast('Precios guardados')}catch(e){toast('No se pudo guardar: '+(e.message||e.code))}bp.disabled=false;
      };
      const b=$('#btnCfg');if(b)b.onclick=async()=>{
        const maq=$('#aMaq').value.split('\n').map(s=>s.trim().toUpperCase()).filter(Boolean);
        if(!maq.length){toast('Agrega al menos una máquina');return}
        const nuevo={maquinas:maq,correoGerencia:$('#aGer').value.trim(),correoCalidad:$('#aCal').value.trim(),personal:[...CFG.personal]};
        if(!DB){toast('Sin base de datos');return}
        b.disabled=true;try{await DB.doc('config/general').set(nuevo);CFG=nuevo;toast('Ajustes guardados')}catch(e){toast('No se pudo guardar: '+(e.message||e.code))}b.disabled=false;
      };
    }
  }
  $('#modal').addEventListener('click',e=>{if(e.target.id==='modal')cerrarModal()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)cerrarModal()});

  /* Reloj en vivo */
  setInterval(()=>{
    document.querySelectorAll('[data-live]').forEach(el=>{const i=el.dataset.live;if(i)el.textContent=fmtClock(durMin({inicio:i}))});
    document.querySelectorAll('[data-livedur]').forEach(el=>el.textContent=fmtH(durMin({inicio:el.dataset.livedur})));
    document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=hora());
    document.querySelectorAll('[data-octot]').forEach(el=>{if(T)el.textContent=fmtH(T.acts.filter(a=>a.orden===el.dataset.octot).reduce((s,a)=>s+durMin(a),0))});
    const t=document.querySelector('[data-total]');if(t&&T)t.textContent=fmtH(resumen(T.acts).total);
  },1000);
  addEventListener('pagehide',()=>{flush()});
  docOn('visibilitychange',()=>{if(document.hidden)flush()});

  /* ===== Arranque ===== */
  render();
  (async()=>{
    const use=n=>__usar(n);
    [DB,USER,DL]=await Promise.all([use('db'),use('user'),use('downloads')]);
    loaded=true;
    if(USER){try{canAdmin=!!(await USER.canEdit())}catch(e){}}
    if(!DB){setSync('err','Sin conexión a la base');render();return}
    setSync('ok','Conectado');
    if(canAdmin)DB.doc('precios/general').onSnapshot(s=>{if(s.exists){const d=s.data();PRECIOS={vmin:{...(d.vmin||{})},vmax:{...(d.vmax||{})},op:{...(d.op||{})},com:{...(d.com||{})}}}if(vista()!=='registro')render()},e=>{});
    DB.doc('config/general').onSnapshot(s=>{if(s.exists){const d=s.data();CFG={...DEF_CFG,...d,maquinas:(d.maquinas&&d.maquinas.length)?[...d.maquinas]:DEF_CFG.maquinas,personal:Array.isArray(d.personal)?[...d.personal]:[]}}if(vista()!=='registro'||!T)render()},e=>{});
    let primero=true;
    DB.collection('cierres').limit(1000).onSnapshot(s=>{CIERRES={};s.docs.forEach(d=>{CIERRES[d.id]=JSON.parse(JSON.stringify(d.data()))});if(vista()==='registro'&&!T)render()},e=>{});
    DB.collection('turnos').orderBy('fecha','desc').limit(1000).onSnapshot(s=>{
      TURNOS=s.docs.map(d=>({id:d.id,...JSON.parse(JSON.stringify(d.data()))}));
      if(primero){primero=false;const id=lsGet('trq.turno');const t=id&&TURNOS.find(x=>x.id===id);
        if(t&&!T){T=JSON.parse(JSON.stringify(t));T.acts=T.acts||[];T.ordenActual=T.ordenActual||{};fase=t.estado==='enviado'?'enviado':(t.cerrado?'resumen':'registro');if(t.estado==='enviado'){T=null;lsSet('trq.turno',null);fase='registro'}}
        render();return}
      // no re-render del registro en curso (evita perder lo que se escribe)
      if(vista()==='gerencia'||(vista()==='registro'&&!T))render();
    },e=>{setSync('err','Error leyendo datos')});
  })();

  return () => {
    ctl.muerto = true;
    ctl.subs.forEach(u => { try { u() } catch (e) {} });
    ctl.oyentes.forEach(([el, t, f, o]) => el.removeEventListener(t, f, o));
    ctl.intervalos.forEach(id => window.clearInterval(id));
  };
}

/* ===== Componente ===== */
export default function TroqueladosApp({ baseDatos = null, modoLocal = true }) {
  useEffect(() => {
    document.title = 'Registro de Troquelados';
    const estilo = document.createElement('style');
    estilo.setAttribute('data-troquelados', '');
    estilo.textContent = CSS;
    document.head.appendChild(estilo);
    let fuentes = document.querySelector('link[data-troquelados-fuentes]');
    if (!fuentes) {
      const pre = document.createElement('link');
      pre.rel = 'preconnect'; pre.href = 'https://fonts.googleapis.com';
      pre.setAttribute('data-troquelados-fuentes', '');
      document.head.appendChild(pre);
      fuentes = document.createElement('link');
      fuentes.rel = 'stylesheet'; fuentes.href = FUENTES;
      fuentes.setAttribute('data-troquelados-fuentes', '');
      document.head.appendChild(fuentes);
    }
    const detener = iniciarApp({ baseDatos, modoLocal });
    return () => { detener(); estilo.remove() };
  }, [baseDatos, modoLocal]);

  return (
    <>
      <header className="top"><div className="wrap">
        <h1 className="brand">Troquelados<small>REGISTRO DE PRODUCCIÓN · MUNDOGRAFIC</small></h1>
        <div className="sync" id="sync"><span className="dot" id="syncDot"></span><span id="syncTxt">Conectando…</span></div>
        <nav aria-label="Secciones">
          <a href="#registro" data-v="registro">Registro</a>
          <a href="#gerencia" data-v="gerencia">Gerencia</a>
          <a href="#ajustes" data-v="ajustes" id="navAjustes">Ajustes</a>
        </nav>
      </div></header>
      <main className="wrap" id="app"></main>
      <div className="modal" id="modal" hidden><div className="box" id="modalBox" role="dialog" aria-modal="true"></div></div>
      <div className="toast" id="toast" hidden></div>
    </>
  );
}
