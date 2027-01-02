// The credit line for a finished video or picture. Library characters are CC BY 4.0 (see NOTICE): their files start with
// MARK, and a film that loads such a file, changed or not, needs LINE in its description when a company or an app shows it. For creators it is optional. Your own characters need none.
// Usage: node tools/credit.cjs stories/films/<name> | file.char     prints what to write, or says that nothing is needed
const fs = require('node:fs'), path = require('node:path');
const MARK = '/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */';
const LINE = 'Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)';

/** page: the film page that tools/check.cjs build() wrote; true when it loads a library character */
function needed(page) {
  const files = [...fs.readFileSync(page, 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => path.join(path.dirname(page), m[1]));
  return files.some(f => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('CharAI character by riponcm'));
}
const message = page => needed(page) ? `This film has CharAI characters. Creators: credit is optional, for example "Made with CharAI 2D Animation Engine".\nCompanies, adverts and paid work: put this line in the video's description (not in the video):\n${LINE}` : '';

module.exports = { MARK, LINE, needed, message };

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tools/credit.cjs stories/films/<name> | file.char'); process.exit(2); }
  console.log(message(require('./check.cjs').build(dir).out) || 'No credit needed: this film has no CharAI library character.');
}
