const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const api = vm.createContext({});
vm.runInContext(fs.readFileSync("site/topics.js","utf8"),api);
api.languageTask = async ({sentences}) => sentences.map(s=>s.includes("flight")?[0,1]:[1,0]);
test("related sentences stay together beyond four and a topic shift breaks immediately",async()=>{
  const garden = Array(6).fill("The garden is full of tomatoes.").join(" ");
  const trip = "My flight leaves tomorrow morning.";
  assert.equal(await api.topicParagraphs("",garden+" "+trip),garden+"\n\n"+trip);
  assert.equal(await api.topicParagraphs(garden,trip),"\n\n"+trip);
  assert.equal(await api.topicParagraphs(garden,garden)," "+garden);
});
test("a pause alone does not create a paragraph",()=>{
  assert.equal(api.paragraphText("First.","Next.",true)," Next.");
});
