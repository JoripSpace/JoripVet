CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_consultation_recent ON form_submissions(form_id,created_at DESC,id,status);
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('info','기본 정보','첫 번째 글의 전화번호, 주소와 안내가 홈페이지 전체에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-phone','info','phone','전화번호','text',1,'[]','','02-000-0000',0,unixepoch()*1000,unixepoch()*1000),
 ('info-address','info','address','주소','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('info-notice','info','notice','오시는 길 안내','textarea',0,'[]','한 줄에 하나씩 적습니다.','',2,unixepoch()*1000,unixepoch()*1000),
 ('info-business','info','business','사업자 정보','text',0,'[]','','사업자등록번호 000-00-00000',3,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('info','info-1','조립동물병원','','<p>조립동물병원</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-phone','02-000-0000'),
 ('info-1','info-address','서울특별시 마포구 조립로 21, 1층'),
 ('info-1','info-notice','건물 뒤편에 차 3대를 댈 수 있습니다
계단 없이 바로 들어오실 수 있습니다'),
 ('info-1','info-business','사업자등록번호 000-00-00000'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('signs','증상 안내','제목은 증상, 요약은 설명입니다. 응급으로 정하면 방문 시기가 빨간색으로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('signs-when','signs','when','방문 시기','text',1,'[]','','오늘 오세요',0,unixepoch()*1000,unixepoch()*1000),
 ('signs-bring','signs','bring','챙길 것','text',0,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('signs-urgent','signs','urgent','응급 여부','select',0,'["일반","응급"]','','',2,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('signs','signs-1','밥을 안 먹어요','고양이는 하루만 굶어도 간에 무리가 갈 수 있습니다. 물도 마시지 않거나 축 처져 있다면 기다리지 말고 전화해 주세요.','<p>고양이는 하루만 굶어도 간에 무리가 갈 수 있습니다. 물도 마시지 않거나 축 처져 있다면 기다리지 말고 전화해 주세요.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('signs','signs-2','자꾸 토해요','피가 섞였거나, 배가 부풀었거나, 토하려는데 나오지 않는다면 바로 전화해 주세요.','<p>피가 섞였거나, 배가 부풀었거나, 토하려는데 나오지 않는다면 바로 전화해 주세요.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('signs','signs-3','다리를 절어요','조금 절지만 잘 먹고 잘 논다면 뛰지 않게 하고 하루 이틀 안에 예약해 주세요. 사람이 먹는 진통제는 먹이지 마세요.','<p>조금 절지만 잘 먹고 잘 논다면 뛰지 않게 하고 하루 이틀 안에 예약해 주세요. 사람이 먹는 진통제는 먹이지 마세요.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('signs','signs-4','계속 긁고 핥아요','피가 나거나 진물이 나면 더 빨리 오시는 편이 좋습니다. 오시기 전날에는 목욕을 시키지 마세요.','<p>피가 나거나 진물이 나면 더 빨리 오시는 편이 좋습니다. 오시기 전날에는 목욕을 시키지 마세요.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('signs','signs-5','소변을 못 봐요','화장실에 자주 가는데 소변이 나오지 않으면 응급입니다. 특히 수컷 고양이는 몇 시간 사이에 위험해질 수 있습니다.','<p>화장실에 자주 가는데 소변이 나오지 않으면 응급입니다. 특히 수컷 고양이는 몇 시간 사이에 위험해질 수 있습니다.</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('signs','signs-6','이상한 걸 삼켰어요','증상이 없어도 전화해 주세요. 집에서 억지로 토하게 하면 더 위험할 수 있습니다.','<p>증상이 없어도 전화해 주세요. 집에서 억지로 토하게 하면 더 위험할 수 있습니다.</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('signs-1','signs-when','하루를 넘기면 오늘 오세요'),
 ('signs-1','signs-bring','마지막으로 먹은 시각과 평소 먹는 사료 이름'),
 ('signs-1','signs-urgent','일반'),
 ('signs-2','signs-when','두 번 이상이면 오늘 오세요'),
 ('signs-2','signs-bring','토한 것의 사진과 토한 횟수'),
 ('signs-2','signs-urgent','일반'),
 ('signs-3','signs-when','발을 못 디디면 오늘 오세요'),
 ('signs-3','signs-bring','집에서 걷는 모습을 찍은 영상'),
 ('signs-3','signs-urgent','일반'),
 ('signs-4','signs-when','이번 주 안에 예약하세요'),
 ('signs-4','signs-bring','긁는 곳의 사진과 최근에 바꾼 간식'),
 ('signs-4','signs-urgent','일반'),
 ('signs-5','signs-when','지금 바로 전화하세요'),
 ('signs-5','signs-bring','마지막으로 소변을 본 시각'),
 ('signs-5','signs-urgent','응급'),
 ('signs-6','signs-when','지금 바로 전화하세요'),
 ('signs-6','signs-bring','삼킨 것의 포장지, 먹은 양과 시각'),
 ('signs-6','signs-urgent','응급'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='signs' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('hours','진료시간','요일마다 글 하나를 사용합니다. 시작과 끝을 비우면 쉬는 날로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('hours-open','hours','open','시작','text',0,'[]','','9:30',0,unixepoch()*1000,unixepoch()*1000),
 ('hours-close','hours','close','끝','text',0,'[]','','19:00',1,unixepoch()*1000,unixepoch()*1000),
 ('hours-rest_start','hours','rest_start','점심시간 시작','text',0,'[]','','13:00',2,unixepoch()*1000,unixepoch()*1000),
 ('hours-rest_end','hours','rest_end','점심시간 끝','text',0,'[]','','14:00',3,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('hours','hours-1','월요일','','<p>월요일</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-2','화요일','','<p>화요일</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-3','수요일','','<p>수요일</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-4','목요일','','<p>목요일</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-5','금요일','','<p>금요일</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-6','토요일','','<p>토요일</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-7','일요일','','<p>일요일</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('hours-1','hours-open','9:30'),
 ('hours-1','hours-close','19:00'),
 ('hours-1','hours-rest_start','13:00'),
 ('hours-1','hours-rest_end','14:00'),
 ('hours-2','hours-open','9:30'),
 ('hours-2','hours-close','19:00'),
 ('hours-2','hours-rest_start','13:00'),
 ('hours-2','hours-rest_end','14:00'),
 ('hours-3','hours-open','9:30'),
 ('hours-3','hours-close','19:00'),
 ('hours-3','hours-rest_start','13:00'),
 ('hours-3','hours-rest_end','14:00'),
 ('hours-4','hours-open','9:30'),
 ('hours-4','hours-close','19:00'),
 ('hours-4','hours-rest_start','13:00'),
 ('hours-4','hours-rest_end','14:00'),
 ('hours-5','hours-open','9:30'),
 ('hours-5','hours-close','19:00'),
 ('hours-5','hours-rest_start','13:00'),
 ('hours-5','hours-rest_end','14:00'),
 ('hours-6','hours-open','9:30'),
 ('hours-6','hours-close','16:00'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='hours' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('steps','첫 방문 순서','제목과 요약이 순서대로 번호와 함께 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('steps','steps-1','대기','고양이는 이동장에 담요를 덮어 조용한 쪽 자리에 앉아 주세요.','<p>고양이는 이동장에 담요를 덮어 조용한 쪽 자리에 앉아 주세요.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-2','이야기 듣기','먹는 것, 자는 곳, 예전에 아팠던 일을 먼저 여쭙니다.','<p>먹는 것, 자는 곳, 예전에 아팠던 일을 먼저 여쭙니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-3','진찰','몸무게를 재고 눈, 귀, 이, 심장 소리, 관절을 차례로 봅니다.','<p>몸무게를 재고 눈, 귀, 이, 심장 소리, 관절을 차례로 봅니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-4','설명과 결정','필요한 검사와 비용을 말씀드리고, 보호자가 정한 뒤에 진행합니다.','<p>필요한 검사와 비용을 말씀드리고, 보호자가 정한 뒤에 진행합니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('costs','비용','제목은 항목 이름이고 강아지와 고양이 금액이 표로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('costs-dog','costs','dog','강아지','text',0,'[]','','11,000원',0,unixepoch()*1000,unixepoch()*1000),
 ('costs-cat','costs','cat','고양이','text',0,'[]','','11,000원',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('costs','costs-1','첫 진찰','','<p>첫 진찰</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-2','다시 진찰','','<p>다시 진찰</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-3','종합백신','','<p>종합백신</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-4','광견병 백신','','<p>광견병 백신</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-5','기본 혈액검사','','<p>기본 혈액검사</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('costs-1','costs-dog','11,000원'),
 ('costs-1','costs-cat','11,000원'),
 ('costs-2','costs-dog','7,700원'),
 ('costs-2','costs-cat','7,700원'),
 ('costs-3','costs-dog','33,000원'),
 ('costs-3','costs-cat','44,000원'),
 ('costs-4','costs-dog','27,500원'),
 ('costs-4','costs-cat','27,500원'),
 ('costs-5','costs-dog','66,000원부터'),
 ('costs-5','costs-cat','66,000원부터'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='costs' AND p.slug=v.slug;
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('consultation','consultation','진료 예약 신청','신청을 보내시면 병원에서 전화로 시각을 정해 드립니다. 급한 증상은 신청 대신 바로 전화해 주세요.','consultation','[{"key":"name","label":"보호자 이름","type":"text","required":true},{"key":"phone","label":"전화번호","type":"tel","required":true},{"key":"pet","label":"어떤 아이인가요","type":"select","required":true,"options":["강아지","고양이"]},{"key":"petname","label":"아이 이름과 나이","type":"text","required":true},{"key":"day","label":"원하는 요일","type":"select","required":true,"options":["월요일","화요일","수요일","목요일","금요일","토요일"]},{"key":"half","label":"원하는 시간","type":"select","required":true,"options":["오전","오후"]},{"key":"message","label":"걱정되는 점","type":"textarea","required":false}]','이름, 전화번호, 신청 내용을 진료 예약 안내에 사용하는 데 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
