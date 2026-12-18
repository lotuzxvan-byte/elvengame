const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const engine=require('../knowledge/data.js');
test('TK bank has 32 unique questions with three distinct answers and explanations',()=>{
 assert.equal(engine.questions.length,32);assert.equal(new Set(engine.questions.map(q=>q.id)).size,32);
 for(const q of engine.questions){assert.equal(q.choices.length,3);assert.equal(new Set(q.choices).size,3);assert.ok(q.choices.includes(q.correct));assert.ok(q.prompt&&q.icon&&q.explanation);assert.ok(engine.themes.some(t=>t.id===q.theme))}
 for(const theme of engine.themes)assert.equal(engine.questions.filter(q=>q.theme===theme.id).length,8);
});
test('Sessions have eight unique questions and mixed mode balances all themes',()=>{
 for(let i=0;i<100;i++){const game=engine.create();assert.equal(game.questions.length,8);assert.equal(new Set(game.questions.map(q=>q.id)).size,8);for(const theme of engine.themes)assert.equal(game.questions.filter(q=>q.theme===theme.id).length,2)}
 for(const theme of engine.themes){const game=engine.create(theme.id);assert.equal(game.questions.length,8);assert.ok(game.questions.every(q=>q.theme===theme.id))}assert.throws(()=>engine.create('unknown'));
});
test('First-try answers score 800 once and cannot skip questions',()=>{
 const game=engine.create();for(let i=0;i<8;i++){assert.equal(engine.next(game),false);assert.equal(engine.answer(game,'invalid'),'ignored');const q=game.questions[game.index];assert.equal(engine.answer(game,q.correct),'correct');assert.equal(engine.answer(game,q.correct),'ignored');assert.equal(engine.next(game),i===7?'done':true)}assert.equal(game.score,800);assert.equal(game.firstTry,8);assert.equal(game.history.length,8);assert.equal(engine.next(game),false);assert.equal(engine.answer(game,game.questions[7].correct),'ignored');
});
test('Retries have bounded scores and do not count as first-try success',()=>{
 const game=engine.create('daily');for(let i=0;i<8;i++){const q=game.questions[game.index];assert.equal(engine.answer(game,q.choices[1]),'wrong');assert.equal(game.answered,false);assert.equal(engine.answer(game,q.correct),'correct');engine.next(game)}assert.equal(game.score,480);assert.equal(game.firstTry,0);
});
test('Knowledge score bridge reports completed sessions only once',async()=>{
 const handlers={},reports=[],starts=[];vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../score-bridge.js'),'utf8'),{document:{currentScript:{dataset:{game:'knowledge'}}},parent:{GameScores:{begin(game,difficulty){starts.push([game,difficulty]);return {game,difficulty}},finish(session,data){reports.push({session,data})}}},addEventListener(name,fn){handlers[name]=fn}});
 handlers['knowledge-session-finish']({detail:{score:800}});assert.equal(reports.length,0);handlers['knowledge-session-start']({detail:{difficulty:'mix'}});handlers['knowledge-session-finish']({detail:{score:800,firstTry:8,status:'completed'}});handlers['knowledge-session-finish']({detail:{score:800}});await Promise.resolve();assert.deepEqual(starts,[['knowledge','mix']]);assert.equal(reports.length,1);
});
