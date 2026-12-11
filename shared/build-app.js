#!/usr/bin/env node
/* ==========================================================================
   WAB Science Shared Shell — Offline Single-File App Bundler
   Usage: node shared/build-app.js <app-dir>
   Reads <app-dir>/app.config.json, syntax-checks every JS file with
   `node --check`, bundles selected shared/ modules + app src/ files into:
     - <app-dir>/dist/<outFile>   (clean offline Toddle deliverable)
     - <app-dir>/dist/test.html   (with window.__app debug hook flag)
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SHARED_DIR = __dirname;
const MODULE_FILES = {
  core: 'shell-core.js',
  flow: 'shell-flow.js',
  tools: 'shell-tools.js',
  scaffolding: 'shell-scaffolding.js',
  questions: 'shell-questions.js',
  literacy: 'shell-literacy.js',
  worksheet: 'shell-worksheet.js',
  teacher: 'shell-teacher.js',
  tableGraph: 'table-graph-maker.js',
  particles: 'particle-engine.js',
  graphMaker: 'shell-graph-maker.js'
};

function checkSyntax(filePath) {
  execFileSync(process.execPath, ['--check', filePath], { stdio: 'inherit' });
}

function buildApp(appDir) {
  const absApp = path.resolve(appDir);
  const cfgPath = path.join(absApp, 'app.config.json');
  if (!fs.existsSync(cfgPath)) {
    throw new Error(`Missing app.config.json in ${absApp}`);
  }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const modules = cfg.modules || ['core', 'flow', 'tools', 'scaffolding', 'questions', 'literacy', 'worksheet', 'teacher'];

  // Collect CSS
  const cssParts = [fs.readFileSync(path.join(SHARED_DIR, 'shell-tokens.css'), 'utf8')];
  for (const rel of (cfg.css || [])) {
    cssParts.push(fs.readFileSync(path.join(absApp, rel), 'utf8'));
  }

  // Collect & syntax-check JS
  const jsParts = [];
  for (const mod of modules) {
    const fname = MODULE_FILES[mod];
    if (!fname) throw new Error(`Unknown shared module: ${mod}`);
    const fpath = path.join(SHARED_DIR, fname);
    checkSyntax(fpath);
    jsParts.push(`/* === shared/${fname} === */\n` + fs.readFileSync(fpath, 'utf8'));
  }
  for (const rel of (cfg.js || [])) {
    const fpath = path.join(absApp, rel);
    checkSyntax(fpath);
    jsParts.push(`/* === ${rel} === */\n` + fs.readFileSync(fpath, 'utf8'));
  }

  const bodyHtml = cfg.body ? fs.readFileSync(path.join(absApp, cfg.body), 'utf8') : '<div id="app"></div>';

  function renderHTML(isTest) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${cfg.title || 'WAB Science App'}</title>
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

  const distDir = path.join(absApp, 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  const outName = cfg.outFile || `${(cfg.title || 'App').replace(/\s+/g, '-')}-offline.html`;
  const offlinePath = path.join(distDir, outName);
  const testPath = path.join(distDir, 'test.html');

  fs.writeFileSync(offlinePath, renderHTML(false), 'utf8');
  fs.writeFileSync(testPath, renderHTML(true), 'utf8');

  const kb = (fs.statSync(offlinePath).size / 1024).toFixed(1);
  console.log(`Built ${offlinePath} (${kb} KB) and ${testPath}`);
}

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Usage: node shared/build-app.js <app-dir>');
    process.exit(1);
  }
  buildApp(dir);
}

module.exports = { buildApp };
