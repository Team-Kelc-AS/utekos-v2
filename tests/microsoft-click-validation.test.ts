import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveClickIds } from '../src/lib/analytics/clickIdSessionStore'
test('invalid clicks cannot displace a valid Microsoft click across navigation',()=>{
  const store = new Map<string,string>()
  const session = {getItem:(k:string)=>store.get(k)??null,
    setItem:(k:string,value:string)=>{store.set(k,value)}}
  const id='AA0011223344556677889900aabbccdd'
  const resolve=(query:string,consent=true)=>
    resolveClickIds('https://utekos.no/?'+query,session,undefined,42,{},consent)
  assert.equal(resolve('msclkid='+id,false),undefined)
  assert.equal(store.size,0)
  assert.equal(resolve('msclkid='+id)?.msclkid,id)
  assert.equal(resolve('msclkid=short')?.msclkid,id)
  assert.equal(resolve('')?.msclkid,id)
  const newer='aa001122-3344-5566-7788-9900aabbccde'
  assert.equal(resolve('msclkid=short&backup_msclkid='+newer)?.msclkid,newer)
  assert.equal(resolve('msclkid='+id+'&msclkid='+newer)?.msclkid,newer)
  assert.equal(resolve('msclkid='+id+'&gclid=unchanged')?.gclid,'unchanged')
  assert.equal(resolve('')?.msclkid,id)
})
