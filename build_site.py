"""Build a standalone index.html from the Qoder Canvas component.

The Canvas component only runs inside Qoder's host, so GitHub Pages cannot
execute it. This script bundles:

  1. a small `qoder/canvas` runtime shim (plain HTML + CSS components),
  2. the TypeScript-transpiled component (React.createElement calls),
  3. React 18 UMD served from ./vendor/

into one self-contained index.html that GitHub Pages can deploy.

Usage:
    node transpile first -> .validation/component.js
    python3 build_site.py
"""

import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
COMPONENT = ROOT / ".validation" / "component.js"
OUTPUT = ROOT / "index.html"

GAP_TABLE = """var GAP = { micro:4, inline:8, compact:14, component:12, container:16,
              sectionCompact:20, section:40, reportSection:40, page:40 };
function gapOf(v, d) { if (typeof v === 'number') return v;
  return (v !== undefined && GAP[v] !== undefined) ? GAP[v] : d; }
function strip(p, keys) { var o = {}; for (var k in p) {
  if (keys.indexOf(k) < 0) o[k] = p[k]; } return o; }
"""

TOKENS = """var tokens = {
  bg: { editor:'#ffffff', elevated:'#f8fafd', chrome:'#f1f3f4', panel:'#ffffff' },
  text: { primary:'#202124', secondary:'#5f6368', tertiary:'#80868b', quaternary:'#9aa0a6', base:'#202124', link:'#1a73e8' },
  stroke: { primary:'#9aa0a6', secondary:'#c8ccd0', tertiary:'#d7dadd', quaternary:'#e8eaed' },
  fill: { primary:'#dadce0', secondary:'#e8eaed', tertiary:'#e8eee9', quaternary:'#f1f3f4' },
  accent: { control:'#1a73e8', primary:'#1a73e8' },
  status: { danger:'#d93025', warning:'#e37400', success:'#188038', info:'#1a73e8' },
  chart: { blue:'#1a73e8', cyan:'#00a6a6', goldenYellow:'#f9ab00', deepOrange:'#e8710a',
           green:'#34a853', red:'#ea4335', purple:'#a142f2' },
  radius: { none:0, xs:4, sm:6, md:10, lg:14, xl:20, full:999 },
  fontSize: { xs:'11px', sm:'12px', base:'14px', lg:'16px', xl:'18px' },
};
"""

SHIM_BODY = r"""
var React = window.React;
var ReactDOM = window.ReactDOM;

function gapOfLocal(v, d) { if (typeof v === 'number') return v;
  return (v !== undefined && GAP[v] !== undefined) ? GAP[v] : d; }

function Stack(p) {
  var gap = gapOfLocal(p.gap, 16);
  var align = p.align === 'center' ? 'center' : p.align === 'end' ? 'flex-end'
            : p.align === 'stretch' ? 'stretch' : p.align === 'start' ? 'flex-start' : undefined;
  return React.createElement('div', Object.assign(strip(p, ['gap','align','justify','className','style']), {
    className: 'c-stack ' + (p.className || ''),
    style: { display:'flex', flexDirection:'column', gap:gap,
             alignItems:align, justifyContent:p.justify, ...p.style } }), p.children);
}

function Row(p) {
  var gap = gapOfLocal(p.gap, 10);
  var align = p.align === 'center' ? 'center' : p.align === 'end' ? 'flex-end'
            : p.align === 'stretch' ? 'stretch' : p.align === 'start' ? 'flex-start' : undefined;
  return React.createElement('div', Object.assign(strip(p, ['gap','align','justify','wrap','className','style']), {
    className: 'c-row ' + (p.className || ''),
    style: { display:'flex', flexDirection:'row', gap:gap,
             flexWrap: p.wrap === false ? 'nowrap' : 'wrap',
             alignItems:align, justifyContent:p.justify, ...p.style } }), p.children);
}

function Grid(p) {
  var cols = p.columns === undefined ? 2 : p.columns;
  var minW = p.minColumnWidth === undefined ? 220 : p.minColumnWidth;
  var template;
  if (typeof cols === 'number') {
    template = (p.responsive === false)
      ? 'repeat(' + cols + ', 1fr)'
      : 'repeat(auto-fit, minmax(' + minW + 'px, 1fr))';
  } else { template = cols; }
  return React.createElement('div', Object.assign(strip(p, ['columns','gap','minColumnWidth','responsive','className','style']), {
    className: 'c-grid ' + (p.className || ''),
    style: { display:'grid', gridTemplateColumns:template,
             gap: gapOfLocal(p.gap, 14), ...p.style } }), p.children);
}

function Text(p) {
  var toneColor = { primary: tokens.text.primary, secondary: tokens.text.secondary,
                    tertiary: tokens.text.tertiary, quaternary: tokens.text.quaternary };
  var as = p.as || 'span';
  var st = { color: toneColor[p.tone], margin:0,
             fontSize: p.size === 'small' ? 12 : p.size === 'sm' ? 12 : 14,
             lineHeight: 1.6,
             fontWeight: p.weight === 'semibold' ? 600 : p.weight === 'bold' ? 700
                       : p.weight === 'medium' ? 500 : 400,
             fontStyle: p.italic ? 'italic' : undefined,
             whiteSpace: p.truncate ? 'nowrap' : undefined,
             overflow: p.truncate ? 'hidden' : undefined,
             textOverflow: p.truncate ? 'ellipsis' : undefined, ...p.style };
  return React.createElement(as, Object.assign(strip(p, ['tone','size','weight','italic','truncate','as','className','style']), { style: st }), p.children);
}

function H1(p) { return React.createElement('h1', Object.assign(strip(p, ['className','style']), { className:'c-h1 ' + (p.className||''), style: p.style }), p.children); }
function H2(p) { return React.createElement('h2', Object.assign(strip(p, ['className','style']), { className:'c-h2 ' + (p.className||''), style: p.style }), p.children); }
function H3(p) { return React.createElement('h3', Object.assign(strip(p, ['className','style']), { className:'c-h3 ' + (p.className||''), style: p.style }), p.children); }

function Button(p) {
  var variant = p.variant || 'secondary';
  var size = p.size || 'md';
  return React.createElement('button', Object.assign(strip(p, ['variant','size','rounded','prefixIcon','suffixIcon','textButton','className','style']), {
    type: p.type || 'button',
    className: 'c-btn c-btn-' + variant + ' c-btn-' + size + ' ' + (p.className || ''),
    disabled: p.disabled, onClick: p.onClick, style: p.style }),
    p.prefixIcon, p.children, p.suffixIcon);
}

function Tag(p) {
  return React.createElement('button', Object.assign(strip(p, ['active','tone','size','onClick','className','style']), {
    type:'button',
    className: 'c-tag ' + (p.active ? 'c-tag-active' : '') + ' ' + (p.className || ''),
    'data-tone': p.tone, onClick: p.onClick, style: p.style }), p.children);
}

function Link(p) {
  return React.createElement('a', Object.assign(strip(p, ['href','className','style']), {
    href: p.href, target: '_blank', rel: 'noreferrer',
    className: 'c-link ' + (p.className || ''), style: p.style }), p.children);
}

function Callout(p) {
  var tone = p.tone || p.type || 'info';
  return React.createElement('aside', Object.assign(strip(p, ['title','tone','type','className','style']), {
    className: 'c-callout c-callout-' + tone + ' ' + (p.className || ''), style: p.style }),
    p.title ? React.createElement('div', { className:'c-callout-title' }, React.createElement('strong', null, p.title)) : null,
    React.createElement('div', { className:'c-callout-body' }, p.children));
}

function Card(p) {
  return React.createElement('div', Object.assign(strip(p, ['variant','size','stickyHeader','collapsible','defaultOpen','open','onOpenChange','className','style']), {
    className: 'c-card ' + (p.className || ''), style: p.style }), p.children);
}
function CardBody(p) {
  return React.createElement('div', Object.assign(strip(p, ['className','style']), { className:'c-card-body ' + (p.className||''), style: p.style }), p.children);
}
function Divider(p) { return React.createElement('hr', Object.assign(strip(p, ['className','style']), { className:'c-divider ' + (p.className||''), style: p.style })); }

function ReportShell(p) {
  return React.createElement('main', Object.assign(strip(p, ['width','density','ariaLabel','testId','className','style']), {
    'aria-label': p.ariaLabel,
    className: 'c-shell ' + (p.className || ''),
    style: { maxWidth: p.width === 'wide' ? 1180 : 760, margin:'0 auto', padding:'24px 20px 64px', ...p.style } }), p.children);
}

function ReportSection(p) {
  var head = React.createElement('header', { className:'c-section-head' },
    React.createElement(p.level === 3 ? 'h3' : 'h2', { className:'c-section-title' }, p.title),
    p.description ? React.createElement('p', { className:'c-section-desc' }, p.description) : null,
    p.meta ? React.createElement('small', { className:'c-section-meta' }, p.meta) : null);
  return React.createElement('section', Object.assign(strip(p, ['title','description','meta','level','divided','compact','id','contentStyle','className','style']), {
    id: p.id, className:'c-section ' + (p.divided ? 'c-section-divided ' : '') + (p.className || ''),
    style: p.style }), head, React.createElement('div', { style: p.contentStyle }, p.children));
}

function Table(p) {
  var cols = p.columns || [];
  var rows = p.rows || [];
  var key = p.rowKey;
  return React.createElement('table', Object.assign(strip(p, ['columns','rows','rowKey','density','className','style']), {
    className:'c-table ' + (p.className || ''), style: p.style }),
    React.createElement('thead', null, React.createElement('tr', null,
      cols.map(function (c) { return React.createElement('th', { key:c.key, scope:'col' }, c.title !== undefined ? c.title : c.header); }))),
    React.createElement('tbody', null,
      rows.map(function (r, i) {
        return React.createElement('tr', { key: key ? String(r[key]) : String(i) },
          cols.map(function (c) { return React.createElement('td', { key:c.key }, r[c.key]); }));
      })));
}

function useCanvasState(key, initial) { return React.useState(initial); }
function useHostTheme() { return { tokens: tokens }; }

window.__qoderCanvas = {
  Stack: Stack, Row: Row, Grid: Grid, Text: Text,
  H1: H1, H2: H2, H3: H3, Button: Button, Tag: Tag, Link: Link,
  Callout: Callout, Card: Card, CardBody: CardBody, Divider: Divider,
  ReportShell: ReportShell, ReportSection: ReportSection, Table: Table,
  useCanvasState: useCanvasState, useHostTheme: useHostTheme,
};

var exports = {};
var module = { exports: exports };
var require = function (name) {
  if (name === 'qoder/canvas') return window.__qoderCanvas;
  throw new Error('Unknown module: ' + name);
};
"""

RENDER = """
ReactDOM.createRoot(document.getElementById('root')).render(
  React.createElement(exports.default)
);
"""

CSS = """
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin:0; background:#f7f8fa; color:#202124;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  font-size:14px; line-height:1.6; -webkit-font-smoothing:antialiased; }
.c-shell { color:#202124; }
.c-stack { display:flex; flex-direction:column; }
.c-row { display:flex; flex-direction:row; flex-wrap:wrap; }
.c-grid { display:grid; }
.c-h1 { font-size:28px; line-height:1.3; font-weight:700; margin:0 0 8px; letter-spacing:-0.01em; }
.c-h2 { font-size:20px; line-height:1.4; font-weight:650; margin:0; }
.c-h3 { font-size:16px; line-height:1.45; font-weight:650; margin:0; }
.c-section { margin-top:28px; padding-top:20px; }
.c-section-divided { border-top:1px solid #d7dadd; }
.c-section-head { margin-bottom:14px; }
.c-section-title { font-size:20px; font-weight:650; margin:0 0 6px; line-height:1.4; }
.c-section-desc { margin:0 0 4px; color:#5f6368; font-size:14px; }
.c-section-meta { color:#80868b; font-size:12px; }
.c-card { border:1px solid #d7dadd; border-radius:10px; background:#fff; overflow:hidden; }
.c-card-body { padding:16px; }
.c-divider { border:0; border-top:1px solid #d7dadd; margin:16px 0; }
.c-callout { border:1px solid; border-radius:10px; padding:14px 16px; font-size:14px; }
.c-callout-title { margin-bottom:6px; font-size:14px; }
.c-callout-body > * + * { margin-top:8px; }
.c-callout-warning { border-color:#f6c26b; background:#fff8e1; }
.c-callout-info { border-color:#aecbfa; background:#e8f0fe; }
.c-callout-success { border-color:#a8dab5; background:#e6f4ea; }
.c-callout-neutral { border-color:#d7dadd; background:#f1f3f4; }
.c-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px;
  border:1px solid #c8ccd0; border-radius:8px; background:#fff; color:#202124;
  font:inherit; font-size:13px; font-weight:550; padding:7px 14px; cursor:pointer;
  transition:background .15s,border-color .15s,box-shadow .15s; }
.c-btn:hover:not(:disabled) { background:#f1f3f4; border-color:#9aa0a6; }
.c-btn:disabled { opacity:.55; cursor:not-allowed; }
.c-btn-sm { padding:5px 11px; font-size:12.5px; }
.c-btn-primary { background:#1a73e8; border-color:#1a73e8; color:#fff; }
.c-btn-primary:hover:not(:disabled) { background:#1765cc; border-color:#1765cc; }
.c-btn-secondary { background:#fff; }
.c-btn-tertiary { background:transparent; border-color:transparent; color:#1a73e8; }
.c-btn-tertiary:hover:not(:disabled) { background:#e8f0fe; border-color:transparent; }
.c-tag { display:inline-flex; align-items:center; border:1px solid #c8ccd0; border-radius:999px;
  background:#fff; color:#3c4043; font:inherit; font-size:12.5px; padding:5px 12px;
  cursor:pointer; transition:background .15s,border-color .15s; }
.c-tag:hover { background:#f1f3f4; }
.c-tag-active { background:#e8f0fe; border-color:#8ab4f8; color:#174ea6; font-weight:600; }
.c-link { color:#1a73e8; text-decoration:none; }
.c-link:hover { text-decoration:underline; }
.c-table { width:100%; border-collapse:collapse; font-size:13.5px; }
.c-table th, .c-table td { border:1px solid #d7dadd; padding:9px 11px; text-align:left; vertical-align:top; }
.c-table th { background:#f1f3f4; font-weight:650; color:#3c4043; }
.c-table tbody tr:nth-child(even) { background:#fafbfc; }
input[type=range] { width:100%; accent-color:#1a73e8; }
svg text { font-family:inherit; }
@media (max-width:760px) {
  .c-h1 { font-size:23px; }
  .c-section-title { font-size:18px; }
}
"""

HTML = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>福岛核处理水：从排放口到北太平洋的输运时间线</title>
<meta name="description" content="福岛核处理水海洋输运动态地图：基于已发表海洋输运模拟的太平洋中心 Canvas 动画">
<style>
__CSS__
</style>
</head>
<body>
<div id="root"></div>
<script src="./react.production.min.js"></script>
<script src="./react-dom.production.min.js"></script>
<script>
__SHIM__
</script>
<script>
__COMPONENT__
</script>
<script>
__RENDER__
</script>
</body>
</html>
"""


def main() -> None:
    component = COMPONENT.read_text(encoding="utf-8")
    if 'require("qoder/canvas")' not in component:
        raise SystemExit("unexpected component output: qoder/canvas require missing")
    html = (
        HTML.replace("__CSS__", CSS)
        .replace("__SHIM__", GAP_TABLE + TOKENS + SHIM_BODY)
        .replace("__COMPONENT__", component)
        .replace("__RENDER__", RENDER)
    )
    OUTPUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
