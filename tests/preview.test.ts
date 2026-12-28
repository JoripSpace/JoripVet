import test from 'node:test'
import assert from 'node:assert/strict'
import app from '../cms/extensions/preview.ts'
import { memoryD1 } from './support/sqlite.ts'
import { midnight } from '../cms/extensions/preview-config.ts'
import { ASSETS } from '../frontend/generated.ts'

test('체험판: 신청 접수, 읽기 전용 관리자, 자정 삭제', async () => {
  const { db, sqlite, close } = memoryD1(true)
  const env = { DB: db, SESSION_HASH_SALT: crypto.randomUUID(), DATA_ENCRYPTION_KEY: crypto.randomUUID() }
  const ctx = { waitUntil() {} }
  const origin = 'https://example.test'
  let cookie = ''
  const call = (path: string, body?: unknown) => app.request(origin + path, { method: body ? 'POST' : 'GET', headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual' }, env, ctx)
  try {
    assert.equal((await call('/admin/posts')).status, 302)
    const login = await call('/admin', {})
    assert.equal(login.status, 303)
    cookie = login.headers.get('set-cookie')!.split(';')[0]
    assert.equal((sqlite.prepare('SELECT role FROM admin_accounts').get() as { role: string }).role, 'viewer')
    assert.equal((await call('/api/admin/modules')).status, 404)
    assert.equal((await call('/api/admin/posts', { title: 'x' })).status, 404)
    for (const path of ['/', ...Object.keys(ASSETS)]) assert.equal((await call(path)).status, 200, path)

    const { data } = await (await call('/api/cms/v1/forms/consultation')).json()
    assert.ok(data.fields.every((field: { type: string }) => field.type === 'select'))
    const sent = await call('/api/cms/v1/forms/consultation/submissions', { version: data.version, consent: true, values: Object.fromEntries(data.fields.map((f: { key: string; options: string[] }) => [f.key, f.options[0]])) })
    assert.equal(sent.status, 201)
    const { id } = await sent.json()
    const oldList = await call('/admin/forms/consultation/submissions')
    assert.equal(oldList.status, 302)
    const href = oldList.headers.get('location')
    assert.equal(href, '/admin/forms/submissions?form=consultation')
    const inbox = await call(href)
    assert.equal(inbox.status, 200)
    assert.ok((await inbox.text()).includes('/admin/forms/submissions/' + id))
    assert.equal((await call('/admin/forms/submissions/' + id)).status, 200)
    for (const key of ["info","signs","hours","steps","costs"]) {
      assert.equal((await call('/api/cms/v1/boards/' + key + '/posts')).status, 200, key)
      assert.equal((await call('/admin/boards/' + key)).status, 200, key)
    }

    sqlite.exec('UPDATE form_submissions SET created_at=1')
    assert.equal((await call('/jobs/cleanup', {})).status, 404)
    const reset = await app.request('https://joripspace-cron.internal/jobs/cleanup', { method: 'POST' }, env, ctx)
    assert.equal(reset.status, 200)
    assert.equal((sqlite.prepare('SELECT count(*) n FROM form_submissions').get() as { n: number }).n, 0)
    assert.equal(midnight(Date.parse('2026-12-14T15:00:00Z')), Date.parse('2026-12-14T15:00:00Z'))
  } finally { close() }
})
