const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');
const wf = () => read('docs/asdlc/work/issue-4/pages.yml.template');

test('workflow exists and triggers on main push', () => {
  assert.match(wf(), /push:\s*\n\s*branches:\s*\[main\]/);
  assert.match(wf(), /workflow_dispatch/);
  assert.match(wf(), /pages: write/);
  assert.match(wf(), /id-token: write/);
});

test('workflow has no npm/pnpm/build step', () => {
  const runs = wf().split('\n').filter((l) => /^\s*(- )?run:|^\s{10,}\S/.test(l)).join('\n');
  assert.doesNotMatch(runs, /pnpm|npm|build/);
});

test('workflow publishes only the three static files', () => {
  assert.match(wf(), /cp index\.html styles\.css app\.js _site\//);
  assert.match(wf(), /path: _site/);
});
