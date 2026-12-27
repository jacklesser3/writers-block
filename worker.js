import nspell from 'nspell';
import aff from './node_modules/dictionary-en/index.aff';
import dic from './node_modules/dictionary-en/index.dic';
const checker = nspell(aff,dic);
onmessage = ({data:{words,id}}) => {
  const index = words.findIndex(word => !checker.correct(word));
  postMessage({id,index, suggestions:index<0 ? [] : checker.suggest(words[index]).slice(0,4)});
};
