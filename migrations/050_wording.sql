-- 원래 문구 그대로인 글과 안내만 다듬는다. 직접 고친 내용은 바꾸지 않는다.
UPDATE posts SET title='기본 진찰' WHERE board='costs' AND slug='costs-1' AND title='첫 진찰';
UPDATE posts SET body='<p>기본 진찰</p>' WHERE board='costs' AND slug='costs-1' AND body='<p>첫 진찰</p>';
UPDATE boards SET description='맨 위 글의 전화번호, 주소와 안내가 홈페이지 전체에 표시됩니다.' WHERE slug='info' AND description='첫 번째 글의 전화번호, 주소와 안내가 홈페이지 전체에 표시됩니다.';
UPDATE boards SET name='방문 순서' WHERE slug='steps' AND name='첫 방문 순서';
