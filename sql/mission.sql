select * from attendance;

CREATE TABLE crew (
  crew_id INT NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  PRIMARY KEY (crew_id)
);

select DISTINCT crew_id, nickname
from attendance;

insert into crew
(`crew_id`,`nickname`)
values
('1', '검프'),
('2', '구구'),
('3', '네오'),
('4', '브라운'),
('5', '브리'),
('6', '포비'),
('7', '워니'),
('8', '리사'),
('9', '제임스'),
('10', '류시'),
('11', '디노'),
('12', '시지프');

insert into crew
(`crew_id`,`nickname`)
values
('15', '아론');

select * from crew;

alter table attendance drop column nickname;

select * from attendance;

alter table attendance add
foreign key (crew_id) references crew(crew_id);

alter table crew add unique(nickname);

select *
from crew
where nickname like "아론";

select *
from attendance a
join crew c on c.crew_id = a.crew_id;
where nickname='검프';

insert into attendance (`crew_id`,`attendance_date`,`start_time`,`end_time`)
values
(13,'2025-03-06','09:31','18:01');

insert into attendance (`crew_id`,`attendance_date`,`start_time`,`end_time`)
values
(15,'2025-03-12','10:00','18:00');

update attendance set start_time='10:00' where crew_id = 14;

delete from attendance where crew_id = 15;

delete from crew where crew_id = 15;

select c.nickname, a.end_time
from attendance a
join crew c on a.crew_id = c.crew_id
where a.attendance_date = '2025-03-05'
order by end_time desc
limit 1;

select c.crew_id, c.nickname, count(*) '출석 일수'
from attendance a
join crew c on a.crew_id = c.crew_id
where a.start_time is not null
group by c.crew_id;