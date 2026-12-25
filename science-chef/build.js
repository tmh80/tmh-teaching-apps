#!/usr/bin/env node
/* ==========================================================================
   Science Chef Academy — Offline Single-File App Builder
   Usage: node science-chef/build.js
   - Syntax-checks every shared/ and src/ JS file with `node --check`
   - Packs all assets/*.webp into window.SC_ART as data URIs (keeps raw base64
     out of src/ files for readability and token efficiency)
   - Outputs:
       science-chef/Science-Chef-offline.html        (Toddle deliverable)
       science-chef/dist/Science-Chef-offline.html   (dist copy)
       science-chef/dist/test.html                   (with __WAB_TEST_MODE)
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const APP_DIR = __dirname;
const SHARED_DIR = path.resolve(APP_DIR, '..', 'shared');

const SHARED_MODULES = [
  'shell-core.js',
  'shell-flow.js',
  'shell-tools.js',
  'shell-scaffolding.js',
  'shell-questions.js',
  'shell-literacy.js',
  'shell-worksheet.js',
  'shell-teacher.js',
  'particle-engine.js'
];

const SRC_JS = [
  'src/01-content-data.js',
  'src/11-class1-pantry.js',
  'src/12-class2-stove.js',
  'src/13-class3-mixing.js',
  'src/14-class4-grill.js',
  'src/15-class5-fizz.js',
  'src/16-class6-test-kitchen.js',
  'src/20-explore-sandbox.js',
  'src/22-workshop-builders.js',
  'src/23-bistro-sfx.js',
  'src/25-bistro-data.js',
  'src/24-bistro-kitchen.js',
  'src/30-app.js'
];

function checkSyntax(filePath) {
  execFileSync(process.execPath, ['--check', filePath], { stdio: 'inherit' });
}

function packAssets(assetsDir) {
  const map = {};
  if (!fs.existsSync(assetsDir)) return map;
  const files = fs.readdirSync(assetsDir).filter(f => /\.(webp|png|jpg|jpeg)$/i.test(f)).sort();
  for (const f of files) {
    const ext = path.extname(f).slice(1).toLowerCase();
    const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
    const key = path.basename(f, path.extname(f));
    const buf = fs.readFileSync(path.join(assetsDir, f));
    map[key] = `data:${mime};base64,${buf.toString('base64')}`;
  }
  return map;
}

function buildTableGraphWrapper(sharedDir) {
  const fpath = path.join(sharedDir, 'table-graph-maker.js');
  checkSyntax(fpath);
  const raw = fs.readFileSync(fpath, 'utf8');
  return `/* === shared/table-graph-maker.js (scoped factory wrapper) === */
window.SC_createTableGraphMaker = function (env) {
  const { $, esc, toast, saveSoon, RQ, rqSt, rqShot, MAXEV, renderRq } = env;
  const NB = true, NBV = 'rq';
${raw.replace(
  /const TB_QUICK=\[[^\]]*\];/,
  'const TB_QUICK = Array.isArray(env.quickHeadings) ? env.quickHeadings : ["Water Temp (°C)","Dissolve Time (s)","Rise Height (cm)"];'
)}
  return { makerHTML, tbAction, grAction, tbInput, rqItem, evFigHTML, cleanTable, cleanGraph, gmImage, gmOpen, gmClose, gmEval, gmDraw, TB_QUICK };
};`;
}

function build() {
  const cssParts = [
    fs.readFileSync(path.join(SHARED_DIR, 'shell-tokens.css'), 'utf8'),
    fs.readFileSync(path.join(APP_DIR, 'src', 'science-chef.css'), 'utf8')
  ];

  const assets = packAssets(path.join(APP_DIR, 'assets'));
  const artScript = `/* === packed cartoon assets (${Object.keys(assets).length} files) === */\nwindow.SC_ART = ${JSON.stringify(assets)};\n`;

  const jsParts = [artScript];
  for (const fname of SHARED_MODULES) {
    const fpath = path.join(SHARED_DIR, fname);
    checkSyntax(fpath);
    jsParts.push(`/* === shared/${fname} === */\n` + fs.readFileSync(fpath, 'utf8'));
  }
  jsParts.push(buildTableGraphWrapper(SHARED_DIR));
  for (const rel of SRC_JS) {
    const fpath = path.join(APP_DIR, rel);
    checkSyntax(fpath);
    jsParts.push(`/* === ${rel} === */\n` + fs.readFileSync(fpath, 'utf8'));
  }

  const bodyHtml = fs.readFileSync(path.join(APP_DIR, 'src', 'body.html'), 'utf8');

  function renderHTML(isTest) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Science Chef Academy — Grade 6 Chemistry in the Kitchen</title>
<style>
${cssParts.join('\n')}
</style>
</head>
<body>
${bodyHtml}
<script>
${isTest ? 'window.__WAB_TEST_MODE = true;\n' : ''}${jsParts.join('\n\n')}
</script>
</body>
</html>
`;
  }

  const distDir = path.join(APP_DIR, 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  const offlineHtml = renderHTML(false);
  const testHtml = renderHTML(true);

  const rootOut = path.join(APP_DIR, 'Science-Chef-offline.html');
  const distOut = path.join(distDir, 'Science-Chef-offline.html');
  const testOut = path.join(distDir, 'test.html');

  fs.writeFileSync(rootOut, offlineHtml, 'utf8');
  fs.writeFileSync(distOut, offlineHtml, 'utf8');
  fs.writeFileSync(testOut, testHtml, 'utf8');

  const kb = (fs.statSync(rootOut).size / 1024).toFixed(1);
  console.log(`Built Science-Chef-offline.html (${kb} KB, ${Object.keys(assets).length} packed sprites) + dist/test.html`);
}

if (require.main === module) build();
module.exports = { build };
