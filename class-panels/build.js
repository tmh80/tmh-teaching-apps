#!/usr/bin/env node
/**
 * build.js — ClassPanels build script
 *
 * Bundles src/entry.jsx + src/theme/*.css → index.html using esbuild.
 * Run via: npm run build
 * Run + launch: npm start
 * Package for distribution: npm run dist
 */

const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const TEMPLATE  = path.join(__dirname, 'src', 'index-template.html');
const ENTRY     = path.join(__dirname, 'src', 'entry.jsx');
const FONTS_CSS = path.join(__dirname, 'src', 'theme', 'fonts.css');
const TOKEN_CSS = path.join(__dirname, 'src', 'theme', 'tokens.css');
const OUT_HTML  = path.join(__dirname, 'index.html');
const OUT_JS    = path.join(__dirname, '_bundle_tmp.js');

async function build() {
  console.log('Building ClassPanels…');

  await esbuild.build({
    entryPoints: [ENTRY],
    bundle: true,
    minify: true,
    platform: 'browser',
    jsx: 'automatic',
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"' },
    outfile: OUT_JS,
  });

  const template = fs.readFileSync(TEMPLATE, 'utf8');
  const bundle   = fs.readFileSync(OUT_JS, 'utf8');
  const styles   = [FONTS_CSS, TOKEN_CSS]
    .filter(p => fs.existsSync(p))
    .map(p => fs.readFileSync(p, 'utf8'))
    .join('\n');

  // Function replacements avoid $&, $`, $', $$ expansion in minified JS/CSS.
  const html = template
    .replace('<!-- STYLES_PLACEHOLDER -->', () => `<style>\n${styles}\n</style>`)
    .replace('<!-- BUNDLE_PLACEHOLDER -->', () => `<script>\n${bundle}\n</script>`);

  fs.writeFileSync(OUT_HTML, html);
  fs.unlinkSync(OUT_JS);

  const size = (fs.statSync(OUT_HTML).size / 1024).toFixed(0);
  console.log(`Done. index.html → ${size} KB`);
}

build().catch(err => {
  console.error('Build failed:', err.message);
  process.exit(1);
});
