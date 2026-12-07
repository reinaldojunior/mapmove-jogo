-- Contas e corridas no formato das que existem hoje em produção (4 perfis e corridas com os mesmos números,
-- sem nome nem e-mail de ninguém). Datas trazidas para a semana atual, para o ranking ter o que somar.
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a', 'a@teste', '{"full_name":"Ana Teste","avatar_url":"https://f/a.png"}'),
 ('00000000-0000-0000-0000-00000000000b', 'b@teste', '{"name":"Bruno Teste"}'),
 ('00000000-0000-0000-0000-00000000000c', 'c@teste', '{}'),
 ('00000000-0000-0000-0000-00000000000d', 'd@teste', '{"full_name":"Duda Teste","picture":"https://f/d.png"}');
insert into public.jogo_perfis (user_id, nome, foto, perfil, codigo) values
 ('00000000-0000-0000-0000-00000000000a', 'Ana Teste', null, '{"xp":447,"moves":36,"versao":1,"corridas":3,"kmTotal":17.2,"ultimaCorrida":1795567624892}', 'AAAAAA'),
 ('00000000-0000-0000-0000-00000000000b', 'Bruno Teste', null, '{"xp":192,"moves":8,"versao":1,"corridas":5,"treinos":1}', 'BBBBBB'),
 ('00000000-0000-0000-0000-00000000000c', 'c@teste', null, '{"xp":436,"moves":32,"versao":1}', 'CCCCCC'),
 ('00000000-0000-0000-0000-00000000000d', 'Duda Teste', null, '{"xp":8773,"moves":586,"versao":1,"kmStrava":50.6}', 'DDDDDD');
insert into public.jogo_amigos (user_id, amigo_id) values
 ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-00000000000a'),
 ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-00000000000b');
-- o gatilho antigo não deixa inserir muitas de uma vez para o mesmo jogador: desliga só para carregar
alter table public.jogo_corridas disable trigger user;
insert into public.jogo_corridas (user_id, criado_em, modo, pontos, km, tempo_s, concluiu)
select ('00000000-0000-0000-0000-00000000000' || u)::uuid, now() - (n || ' minutes')::interval, modo, pontos, km, tempo_s, concluiu from (values
 ('d',10,'42K',1118,2.06,989,false),('d',20,'42K',807,1.22,603,false),('d',30,'42K',1193,1.55,546,false),('d',40,'42K',4773,15.48,4902,false),
 ('d',50,'21K',1917,4.82,1512,false),('a',60,'21K',966,1.40,500,false),('a',70,'6K',2130,6.12,2391,true),('d',80,'21K',5519,20.93,6165,true),
 ('b',90,'21K',799,1.27,497,false),('b',100,'21K',694,1.28,513,false),('b',110,'6K',573,0.66,323,false),('c',120,'6K',1875,6.12,2494,true),
 ('d',130,'42K',3197,8.72,2613,false),('d',140,'42K',934,1.77,607,false),('c',150,'5K',1445,4.94,1434,true),('c',160,'5K',1203,4.37,1927,false),
 ('a',170,'42K',893,1.70,761,false),('d',180,'10K',2157,9.53,2633,true),('d',190,'5K',1266,4.94,1353,true),('d',200,'5K',1020,4.94,1338,true),
 ('a',210,'5K',1414,2.55,915,false),('a',220,'5K',614,0.50,200,false),('a',230,'5K',1389,2.41,841,false),('a',240,'5K',1429,2.24,758,false)
) v(u, n, modo, pontos, km, tempo_s, concluiu);
alter table public.jogo_corridas enable trigger user;
