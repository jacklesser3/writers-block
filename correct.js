import nspell from 'nspell';
import aff from './node_modules/dictionary-en/index.aff';
import dic from './node_modules/dictionary-en/index.dic';
const checker = nspell(aff,dic);
window.spelled = word => checker.correct(word);
