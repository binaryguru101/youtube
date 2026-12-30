'use strict';

const fs = require('node:fs');
const { TextDecoder } = require('node:util');
const readStoryboard = require('../dashboard/storyboard-import');
const { buildShotPlan } = require('../utils/narration-shot-planner');

const HELP = `Usage: node scripts/import-storyboard.js export.json [--text | --tsv | --check]

Import a storyboard export (JSON, up to 1 MiB) and print the scenes with an
estimated shot plan as JSON.

  --check    validate the export and print only the scene count
  --tsv      print spreadsheet columns with start and end times in seconds
  --text     print a numbered shot list instead of JSON
  -h, --help show this text

Example:
  node scripts/import-storyboard.js examples/storyboard.json
  node scripts/import-storyboard.js examples/storyboard.json --text`;

function importPlan(data) {
  const scenes = readStoryboard(data);
  const plan = buildShotPlan(scenes);
  return { scenes, plan };
}

function textPlan({ scenes, plan }) {
  const labels = new Map(scenes.map(scene => [scene.id, scene.frameKind]));
  return ['Shot list · estimated timing in seconds', ...plan.shots.map((shot, i) => {
    const label = labels.get(shot.parentSceneId).replace(/\s+/gu, ' ').trim();
    return [i + 1, shot.narrationStart + '–' + shot.narrationEnd + 's', label, shot.spokenText].join(' | ');
  })].join('\n');
}

function tsvPlan({ scenes, plan }) {
  const labels = new Map(scenes.map(scene => [scene.id, scene.frameKind]));
  function cell(value) {
    const text = value.replace(/[\t\r\n\u2028\u2029]+/gu, ' ');
    return /^\s*[=+@-]/u.test(text) ? "'" + text : text;
  }
  return ['shot\tstart_seconds\tend_seconds\tframe_kind\tspoken_text', ...plan.shots.map((shot, i) =>
    [i + 1, shot.narrationStart, shot.narrationEnd, cell(labels.get(shot.parentSceneId)), cell(shot.spokenText)].join('\t')
  )].join('\n');
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
      console.log(HELP);
    } else {
      const check = args.includes('--check');
      if (check) args.splice(args.indexOf('--check'), 1);
      const text = args.includes('--text');
      const tsv = args.includes('--tsv');
      if (check && (text || tsv)) throw new Error('Choose a single mode.');
      if (text && tsv) throw new Error('Choose either --text or --tsv.');
      if (tsv) args.splice(args.indexOf('--tsv'), 1);
      if (text) args.splice(args.indexOf('--text'), 1);
      const [file] = args;
      if (args.length !== 1 || file.startsWith('--')) throw new Error('Usage: node scripts/import-storyboard.js export.json [--text | --tsv | --check]');
      const stat = fs.statSync(file);
      if (!stat.isFile() || stat.size > 1048576) throw new Error('Expected a file up to 1 MiB.');
      const bytes = fs.readFileSync(file);
      let source;
      try {
        source = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        throw new Error('Expected a UTF-8 encoded storyboard.');
      }
      if (check) {
        const scenes = readStoryboard(JSON.parse(source));
        console.log(scenes.length + ' scenes');
        return;
      }
      const result = importPlan(JSON.parse(source));
      console.log(tsv ? tsvPlan(result) : text ? textPlan(result) : JSON.stringify(result, null, 2));
    }
  } catch (error) {
    console.error('Storyboard import failed:', process.argv.includes('--check') ? 'Check the file and format.' : error.message);
    process.exitCode = 1;
  }
}
module.exports = importPlan;
module.exports.textPlan = textPlan;
module.exports.HELP = HELP;

module.exports.tsvPlan = tsvPlan;
