/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test')
const assert = require('node:assert/strict')
const { loadTypeScript } = require('./load-typescript.cjs')
const { sourceSignals, journeyStep } = loadTypeScript('lib/tracking/sourceJourney.ts')
const page = 'https://utekos.no/'
function storage() {
  const m = new Map()
  return {get length(){return m.size},key:i=>Array.from(m.keys())[i],
    getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
}
test('Facebook survives a later Google visit, repeated visits and unknown sources',()=>{
  const db=storage(), now=Date.now(), day=86400000
  const fb=sourceSignals(page+'?utm_source=fb&fbclid=sensitive','https://m.facebook.com')
  assert.equal(fb.sources,'facebook+meta')
  journeyStep(db,'one',now-5*day,fb.sources,now)
  const google=sourceSignals(page,'https://www.google.no/',{fbclid:'sensitive'})
  assert.equal(google.carried,'meta')
  assert.equal(google.sources,'google')
  const next=journeyStep(db,'two',now-1000,google.sources,now)
  assert.equal(next.previous,fb.sources)
  assert.equal(journeyStep(db,'two',now,'bing',now),null)
  journeyStep(db,'three',now-500,'unknown',now)
  const last=journeyStep(db,'four',now,'google',now)
  assert.equal(last.first,fb.sources)
  assert.equal(last.previous_known,'google')
  assert.equal(db.length,4)
  assert.equal(journeyStep(db,'five',now+86*day,'bing',now+86*day).first,'google')
})
test('preserves simultaneous signals and never sends arbitrary query values',()=>{
  const event=sourceSignals(page+'?utm_source=ig&utm_source=fb&utm_medium=paid_social&gclid=secret&ScCid=private&fbclid=test','https://chatgpt.com')
  assert.equal(event.sources,'chatgpt+facebook+google+instagram+meta+snapchat')
  assert.equal(event.medium,'paid_tag')
  assert.doesNotMatch(JSON.stringify(event),/secret|private|test/)
  assert.equal(sourceSignals(page+'?utm_source=user%40domain.com').tagged,'other')
})
test('app referrals, untagged search and internal navigation stay distinct',()=>{
  assert.equal(sourceSignals(page,'android-app://com.openai.chatgpt/').sources,'chatgpt')
  assert.equal(sourceSignals(page,'https://google.com.example.org/').sources,'referral')
  assert.equal(sourceSignals(page,'https://www.bing.com/').medium,'none')
  assert.equal(sourceSignals(page,'https://kasse.utekos.no/'),null)
  assert.equal(sourceSignals(page).sources,'unknown')
})
