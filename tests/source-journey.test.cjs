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
  assert.equal(event.medium,'paid_social')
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

test('paid medium requires its own campaign and never borrows from an earlier click',()=>{
  for (const medium of ['paid','paid_social']) {
    const url=page+'?utm_source=facebook&utm_medium='+medium
    assert.equal(sourceSignals(url).medium,medium)
    assert.equal(sourceSignals(url).unresolved,'campaign_missing')
    assert.equal(sourceSignals(url+'&utm_campaign=123').unresolved,'none')
    assert.equal(sourceSignals(url+'&utm_campaign={{campaign.id}}').unresolved,'campaign')
    assert.equal(sourceSignals(url+'&utm_campaign=--sanitized--').unresolved,'campaign')
  }
})
test('app only is distinct from an actual source, direct traffic and older clicks',()=>{
  const db=storage(), now=Date.now()
  journeyStep(db,'one',now-5*86400000,'facebook',now,'paid_social')
  for (const [agent,app] of [['FBAN/FBIOS','facebook'],['Instagram 12','instagram'],['GSA/1','google'],['Snapchat/1','snapchat'],['Pinterest/1','pinterest'],['MicroMessenger/1','wechat']]) {
    const step=sourceSignals(page,'',{fbclid:'old'},agent)
    assert.equal(step.sources,'app_'+app)
    assert.equal(step.carried,'meta')
    assert.equal(step.medium,'none')
    assert.equal(sourceSignals(page+'?utm_source=bing','',{},agent).sources,'bing')
  }
  journeyStep(db,'two',now-100,'app_google',now)
  const third=journeyStep(db,'three',now,'unknown',now)
  assert.equal(third.previous,'app_google')
  assert.equal(third.previous_known,'facebook')
  assert.equal(third.first_medium,'paid_social')
})
test('handoff and invalid source templates cannot invent a new click',()=>{
  const result=sourceSignals(page+'?utk_handoff=1&fbclid=old&utm_source={{site_source_name}}')
  assert.equal(result.sources,'unknown')
  assert.equal(result.carried,'meta')
  assert.equal(result.unresolved,'source')
})
