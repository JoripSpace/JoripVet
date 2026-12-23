import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
const db=new DatabaseSync(':memory:')
for(const file of fs.readdirSync('migrations').sort()){try{db.exec(fs.readFileSync('migrations/'+file,'utf8'))}catch(e){console.log(file);throw e}}
console.log(db.prepare('select slug from boards').all().map(row=>row.slug))
const visible="deleted_at IS NULL AND approval_status='approved' AND ((status='published' AND (published_at IS NULL OR published_at<=1)) OR (status='scheduled' AND scheduled_at<=1)) AND visibility='public'"
const plans=[
 `SELECT * FROM posts WHERE board='signs' AND ${visible} ORDER BY display_order ASC,id ASC LIMIT 24`,
 "SELECT id,status,created_at FROM form_submissions WHERE form_id='consultation' ORDER BY created_at DESC,id LIMIT 30",
 "SELECT * FROM forms WHERE slug='consultation'",
]
for(const q of plans){
 const plan=db.prepare('EXPLAIN QUERY PLAN '+q).all().map(r=>r.detail).join(' | ')
 console.log(plan)
 if(/SCAN (?!CONSTANT)|TEMP B-TREE/.test(plan))throw Error('인덱스를 사용하지 않는 조회: '+q+'\n'+plan)
}
