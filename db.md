# DDL 실습
## 문제 1: 테이블 생성하기 (CREATE TABLE)
### 1. attendance 테이블은 중복된 데이터가 쌓이는 구조이다. 중복된 데이터는 어떤 컬럼인가?
> crew_id 필드와 nickname 필드가 중복으로 나타나고 있다. 
> crew_id는 crew를 식별하는 식별자 역하을 하므로 nickname 필드가 중복 컬럼이라고 할 수 있다.

### 2. attendance 테이블에서 중복을 제거하기 위해 crew 테이블을 만들려고 한다. 어떻게 구성해 볼 수 있을까?
> 각 crew들을 식별하기 위해 crew_id 필드를 PK로 두고 해당 crew의 닉네임을 기입하기 위해 nickname 컬럼을 둔다.

### 3. crew 테이블에 들어가야 할 크루들의 정보는 어떻게 추출할까? (hint: DISTINCT)
```
SELECT distinct crew_id, nickname from attendance;
```

### 4. 최종적으로 crew 테이블 생성:
```
CREATE TABLE `crew` (
  `crew_id` INT NOT NULL AUTO_INCREMENT,
  `nickname` VARCHAR(50) NOT NULL,
  PRIMARY KEY(`crew_id`)
);
```
### 5. attendance 테이블에서 크루 정보를 추출해서 crew 테이블에 삽입하기:
```
INSERT INTO crew
SELECT distinct crew_id, nickname
FROM attendance;
```

## 문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)
### 1. crew 테이블을 만들고 중복을 제거했다. attendance에서 불필요해지는 컬럼은?
> crew 테이블과 attendance 테이블을 pk-fk 로 맺어주기 위해선 crew_id는 꼭 필요하다.
> 따라서 attendance 테이블에서 불필요해지는 컬럼은 nickname 컬럼이다.

### 2. 컬럼을 삭제하려면 어떻게 해야 하는가?
```
ALTER TABLE attendance DROP COLUMN nickname;
```

## 문제 3: 외래키 설정하기
attendance에서 관심사의 분리를 통해 crew 테이블을 별도로 만들었다. 
따라서, 나중에 nickname이 필요하다면 crew 테이블에서 확인하면 된다. 
그런데 잠재적인 문제가 남아 있다:
* 만약에 crew 테이블에는 crew_id가 12번인 크루가 존재하지 않지만, attendance 테이블에는 여전히 crew_id가 12번인 크루가 존재한다면?
  * 해당 크루가 중간에 퇴소했거나
  * 누군가의 실수에 의해 레코드가 삭제되었거나
```
ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
FOREIGN KEY (crew_id) REFERENCES crew(crew_id)
ON DELETE CASCADE; 
```
## 문제 4: 유니크 키 설정
우아한테크코스에서는 닉네임의 '중복'이 엄연히 금지된다. 그런데 현재 테이블에는 중복된 닉네임이 담길 수 있다. crew 테이블의 결함을 어떻게 해결할 수 있을까?
```
ALTER TABLE crew
ADD CONSTRAINT uk_crew_nickname UNIQUE (nickname);
```

# DML(CRUD) 실습
## 문제 5: 크루 닉네임 검색하기 (LIKE)
3월 4일, 아침에 검프에게 어떤 크루가 상냥하게 인사했다. 그런데 검프도 구면인 것 같아서 닉네임 첫 글자가 디라는 건 떠올랐는데... 누구지?
```
SELECT * FROM crew
WHERE nickname LIKE '디%'
```

## 문제 6: 출석 기록 확인하기 (SELECT + WHERE)
성실의 아이콘 어셔는 등굣길에 스마트폰을 떨어뜨리는 바람에 3월 6일에 등교/하교 버튼을 누르지 못했다. 담당 코치에게 빠르게 공유한 그를 구제하기 위해 검프가 출석 처리를 해 주려고 한다.

어셔: 안녕하세요 검프. 저는 3월 6일 09시 31분에 등교하고 18시 01분에 하교했습니다. 감사합니다.
검프: 네 ^^;;; (이거 어쩌나...)

일단, 정말로 어셔의 기록이 누락됐는지부터 확인해 보자.
```
SELECT c.`nickname`, a.`attendance_date`, a.`start_time`
FROM `crew` AS c
INNER JOIN `attendance` AS a ON c.crew_id = a.crew_id;
```

## 문제 7: 누락된 출석 기록 추가 (INSERT)
확인해 보니, 어셔는 그날 출석 체크를 하지 못한 것이 사실로 드러났다. 사후 처리를 위해 출석을 추가해야 하는데 어떻게 추가해야 할까?
```
INSERT INTO `attendance`
  (`crew_id`,`attendance_date`, `start_time`, `end_time`)
VALUES
  (13, '2025-03-06', '09:31', '18:01');
```

## 문제 8: 잘못된 출석 기록 수정 (UPDATE)
주니는 3월 12일 10시 정각에 캠퍼스에 도착했지만, 등교 버튼을 누르는 것을 깜빡하고 데일리 미팅에 참여했다. 뒤늦게야 알게 됐는데 시각은 10시 5분... 지각 처리가 되는 시점이었다.

주니: 검프~! 제가 3월 12일 10시 정각에 캠퍼스에 도착했는데 깜빡하고 등교 버튼을 늦게 눌렀어요. 나중에 확인해 보니까 10시 5분이더라구욥ㅠ 👉🏻👈🏻 ... 죄송한데 한 번만 출석 처리 해주실 수 있을까욥??? 🥹🥹
검프: 네 ^^;;; (그냥 지각 처리하면 안 되나ㅠㅠ)
```
UPDATE `attendance`
SET `start_time` = '10:00', `end_time` = '18:00'
WHERE `crew_id` = 14 AND `attendance_date` = '2025-03-12'; 
```

## 문제 9: 허위 출석 기록 삭제 (DELETE)
시력은 좋지 않지만, 평소 눈썰미가 좋은 검프는 아론이 3월 12일에 캠퍼스에 도착하지 않은 점을 깨달았다. 그런데 무슨 이유에서인지 그날 출석 처리가 되어 있는 것을 우연히 발견했다.

검프: 아론...? 3월 12일에는 안 나오셨잖아요? 그날 구구한테 물어보니까 안 나오셨다던데...
아론: 앗.. 죄송해요 ㅜㅜ
검프: 해당 기록은 제가 지우겠습니다..

warning: 실습을 위해 연출된 상황이며, 실제로 허위 출석을 시도하는 경우 Honor Code 위반으로 즉시 퇴소 조치된다.
```
DELETE FROM `attendance`
WHERE `crew_id` = 15 AND `attendance_date` = '2025-03-12'; 
```

## 문제 10: 출석 정보 조회하기 (JOIN)
검프는 SQL이 익숙지 않아 crew 테이블에서 먼저 닉네임을 검색하고 해당 아이디 값을 찾아 직접 WHERE문에서 crew_id 항목의 값을 수동으로 입력해서 출석 기록을 조회했다. 
그런데 crew 테이블에서 crew_id를 기준으로 nickname 필드 값을 가져와서 함께 조회할 수도 있지 않을까?
```
SELECT c.`nickname`, a.`attendance_date`, a.`start_time`, a.`end_time`
FROM `crew` AS c
INNER JOIN `attendance` AS a ON c.crew_id = a.crew_id
where c.`nickname` = '검프';
```
## 문제 11: nickname으로 쿼리 처리하기 (서브 쿼리)
검프는 SQL이 익숙지 않아 crew 테이블에서 먼저 닉네임을 검색하고 해당 아이디 값을 찾아 직접 WHERE문에서 crew_id 항목의 값을 수동으로 입력했다. 
그런데 nickname을 입력하면 이를 기준으로 쿼리문을 처리할 수도 있지 않을까?
```
SELECT *
FROM attendance
WHERE crew_id = (
    SELECT id 
    FROM crew 
    WHERE nickname = '검프'
);
```
## 문제 12: 가장 늦게 하교한 크루 찾기
3월 6일, 검프는 우연히 아침에 일찍 눈을 떴다. 상쾌하게 일찍 출근하기로 마음을 먹고 캠퍼스로 향했다. 
검프가 가장 먼저 도착했다. 
하지만, 경비 처리가 되어 있지 않은 걸 확인했다. 
전날(3월 5일) 가장 늦게 하교한 크루를 찾아 DM을 보내려고 하는데 크루의 닉네임과 하교 시각은 어떻게 찾을 수 있을까?
```
SELECT c.nickname, a.end_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
  AND a.end_time = (
      SELECT MAX(end_time) 
      FROM attendance 
      WHERE attendance_date = '2025-03-05'
  );
```

# 집계 함수 실습
## 문제 13: 크루별로 '기록된' 날짜 수 조회
```
SELECT c.nickname, COUNT(a.attendance_date) AS recorded_days
FROM crew c
LEFT JOIN attendance a ON c.crew_id = a.crew_id
GROUP BY c.crew_id, c.nickname
ORDER BY recorded_days DESC;
```
## 문제 14: 크루별로 등교 기록이 있는(start_time IS NOT NULL) 날짜 수 조회
```
SELECT c.nickname, COUNT(a.start_time) AS attendance_count
FROM crew c
JOIN attendance a ON c.crew_id = a.crew_id
WHERE a.start_time IS NOT NULL
GROUP BY c.crew_id, c.nickname
ORDER BY attendance_count DESC;
```
## 문제 15: 날짜별로 등교한 크루 수 조회
```
SELECT a.attendance_date, COUNT(*) as crew_count 
FROM attendance a
JOIN crew c ON c.crew_id = a.crew_id
GROUP BY a.attendance_date;
```
## 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)
```
SELECT c.nickname, MIN(a.start_time) as min_time, MAX(a.end_time) as max_time 
FROM attendance a
JOIN crew c ON c.crew_id = a.crew_id
GROUP BY a.crew_id,c.nickname;
```
# 🤔 생각해 보기
## SQL 실습 관련
### 1. 기본키란 무엇이고 왜 필요한가?

출제 의도: 테이블에서 각 레코드를 고유하게 식별하는 기본키의 개념과 중요성을 이해해보자. 실제 데이터를 다룰 때 식별자가 없다면 어떤 문제가 발생할지 생각해보고, 기본키 선택이 데이터베이스 설계에 미치는 영향을 고민해보자.

> 기본키(PK)는 테이블 내 각 레코드를 고유하게 식별하는 컬럼(또는 컬럼 조합)이다. NULL이 될 수 없고 중복될 수 없다.
> 식별자가 없다면 같은 닉네임을 가진 두 크루를 구분할 수 없고(닉네임에 유니크 제약이 없다는 가정하에), 특정 행을 정확히 UPDATE/DELETE 할 수 없다. 
> 또한 다른 테이블에서 외래키로 참조할 수도 없어 관계를 맺을 수 없다.

### 2. MySQL에서 사용되는 AUTO_INCREMENT는 왜 필요할까?

출제 의도: 일일이 ID 값을 지정해야 하는 번거로움을 줄이고 중복 없는 고유값을 자동으로 생성하는 기능의 필요성을 파악해보자.

> 사용자가 직접 ID를 부여하면 중복 체크를 매번 해야 하고, 동시에 INSERT가 일어날 때 충돌이 발생할 수 있다.
> AUTO_INCREMENT를 사용하면 DB가 알아서 중복 없는 고유값을 순차적으로 생성해 주므로 개발자가 PK 값을 신경 쓸 필요가 없다.

### 3. 학생이 등교는 했지만 하교 버튼을 누르지 않았을 때, end_time에 NULL이 저장된다. NULL 값을 처리할 때 주의할 점은?

출제 의도: NULL 처리는 SQL 학습에서 자주 혼란을 주는 개념이다. 특히 프론트엔드에서 NULL 데이터를 어떻게 표시할지는 실무적으로 중요한 문제이다.

> NULL은 '값이 없음'을 의미하며 0이나 빈 문자열과는 다르다. `=` 연산자로 비교할 수 없고 `IS NULL` / `IS NOT NULL`을 써야 한다.
> 집계 함수(COUNT, SUM 등)는 NULL을 무시하므로 결과가 의도와 달라질 수 있다. 프론트엔드에서는 NULL일 때 '하교 미체크' 같은 대체 표시를 보여 주거나 `IFNULL`, `COALESCE`로 기본값을 채워야 한다.

### 4. crew와 attendance 테이블의 관계를 ER 다이어그램으로 시각화해보자. 이 관계를 일상 생활의 예시로 비유한다면 어떤 것이 있을까?

출제 의도: 일대다 관계를 실생활에서 찾아보면서(예: 학생-수강과목, 고객-주문 등) 관계형 모델의 기본 개념을 체득해보자.

> crew(1) : attendance(N) 의 일대다 관계이다. 한 명의 크루는 여러 출석 기록을 가질 수 있지만, 한 출석 기록은 단 한 명의 크루에 속한다.
> 일상 비유: 한 명의 고객이 여러 번 카페에서 주문을 하지만, 각 주문 영수증은 단 한 명의 고객 것이다. (고객-주문 관계)

## 2026 공통강의 - DB 개념 연결
### 5. 출석 시스템에서 동시에 100명이 등교 버튼을 누른다면 어떤 일이 일어날까? 이 문제를 2026 공통강의 - DB에서 배운 트랜잭션과 ACID 속성으로 설명해보자.

출제 의도: 실습에서 직접 다룬 INSERT/UPDATE가 실제 운영 환경에서는 동시성 문제를 일으킬 수 있다. 원자성(Atomicity)과 격리성(Isolation)이 왜 필요한지 출석 시스템의 맥락에서 구체적으로 떠올려보자.

> 동시에 100건의 INSERT가 발생하면 같은 PK가 충돌하거나, 출석 카운트 같은 공유 데이터에 race condition이 생겨 일부 기록이 누락될 수 있다.
> - 원자성(A): 출석 INSERT가 중간에 실패하면 부분 반영 없이 전체가 롤백되어야 한다.
> - 격리성(I): 트랜잭션끼리 서로 간섭하지 않아야, 다른 사용자가 쓰는 도중의 데이터를 읽어 잘못된 결정을 내리는 일을 막을 수 있다.

### 6. 출석 데이터가 파일(CSV)이 아닌 데이터베이스에 저장되는 이유는 무엇일까? 파일 시스템으로 출석을 관리했다면 어떤 문제가 생길까?

출제 의도: 2026 공통강의 - DB에서 배운 파일 시스템의 한계(데이터 중복, 일관성, 동시 접근, 보안)를 출석 시스템이라는 구체적인 사례에 적용해보자.

> CSV는 동시 쓰기 시 락이 없어 데이터가 깨지기 쉽고, 닉네임 등 중복 정보가 파일마다 흩어져 일관성이 무너진다.
> 검색/필터(특정 날짜 출석자 조회 등)가 느리고, 권한 관리나 트랜잭션, 무결성 제약(FK, UNIQUE) 같은 안전 장치도 없다. DB는 이런 문제를 인덱스, 트랜잭션, 제약 조건, 권한 시스템으로 해결한다.

### 7. 출석 데이터를 관계형 DB가 아닌 NoSQL(예: MongoDB)로 저장한다면 테이블 구조가 어떻게 달라질까? 어떤 장단점이 있을까?

출제 의도: 2026 공통강의 - DB에서 배운 RDBMS vs NoSQL 비교를 실제 데이터에 적용해보자. 출석 데이터처럼 구조가 명확한 경우와, 크루 프로필처럼 자유로운 구조가 필요한 경우를 비교해보자.

> NoSQL에서는 crew 문서 안에 attendance 배열을 내장(embed)하는 식으로 한 문서에 모아 둘 수 있다. JOIN 없이 한 번에 조회 가능하다.
> 장점: 스키마 자유도, 수평 확장 용이, 읽기 성능 뛰어남.
> 단점: 출석처럼 구조가 명확하고 무결성이 중요한 데이터에서는 중복/일관성 관리가 어렵고, 트랜잭션과 복잡한 집계 쿼리가 RDBMS보다 약하다.

# 🧐 더 생각해 보기 (심화)
### 1. 왜 crew 테이블에서 nickname을 기본키로 하지 않은 걸까? attendance 테이블에 attendance_id가 존재하는 이유는 무엇일까?

출제 의도: 자연키(nickname)와 대리키(crew_id, attendance_id)의 차이점과 선택 기준을 이해해보자. 업무적 의미가 있는 데이터(nickname)는 미래에 변경될 가능성이 있어 기본키로 적합하지 않을 수 있다.

> nickname은 사용자가 변경할 수 있는 값이라 PK로 쓰면 변경 시 이를 참조하는 모든 FK도 함께 바꿔야 해서 비용이 크다. 또한 문자열 PK는 정수형보다 인덱스 성능이 떨어진다.
> attendance_id 같은 대리키(surrogate key)는 의미가 없는 단순 식별자라 변하지 않고, 행을 명확히 가리킬 수 있어 UPDATE/DELETE/참조에 안전하다.

### 2. 데이터베이스 제약 조건 중 RESTRICT, CASCADE는 무엇인가?

출제 의도: 외래키 관계에서 참조 무결성을 유지하기 위한 다양한 전략을 이해해보자. 예를 들어 사용자가 탈퇴할 때 그 사용자의 게시글도 함께 삭제해야 할지, 아니면 유지해야 할지와 같은 실제 의사결정에 이 개념이 어떻게 적용되는지 고민해보자.

> RESTRICT: 부모 테이블의 행을 지우거나 수정할 때 자식 테이블에 참조 중인 데이터가 있으면 작업을 막는다(기본 동작).
> CASCADE: 부모 행이 변경/삭제되면 이를 참조하는 자식 행도 함께 변경/삭제된다. 예) 크루가 퇴소하면 그 크루의 출석 기록도 함께 삭제.
> 게시글처럼 기록을 남겨야 하는 경우엔 RESTRICT나 SET NULL이, 종속적인 데이터(출석 기록 등)는 CASCADE가 적절하다.

### 3. 다음 두 쿼리는 동일한 결과를 반환하지만 성능에 차이가 있다. 어떤 차이가 있으며, 어떤 상황에서 각각 유리할까?
```
-- 쿼리 1: 서브쿼리 사용
SELECT * FROM attendance WHERE crew_id IN (SELECT crew_id FROM crew WHERE nickname LIKE '네%');

-- 쿼리 2: JOIN 사용
SELECT a.* FROM attendance a JOIN crew c ON a.crew_id = c.crew_id WHERE c.nickname LIKE '네%';
```

출제 의도: 동일한 결과를 위한 다양한 접근법의 장단점을 이해하는 것은 실무에서 중요한 의사결정 역량이기도 하다.

> 최신 옵티마이저는 두 쿼리를 비슷하게 처리하기도 하지만 본질은 다르다.
> 서브쿼리(IN): crew 결과 집합을 먼저 만들고 attendance를 그에 매칭. crew 측 결과가 작고 attendance에 crew_id 인덱스가 있을 때 유리하다. 또한 crew 컬럼이 결과에 필요 없을 때 의도가 명확하다.
> JOIN: 두 테이블을 결합해 한 번에 처리. crew의 다른 컬럼(nickname 등)도 함께 조회해야 하거나 결합 후 추가 조건/집계가 필요할 때 유리하다.

### 4. attendance 테이블을 완전히 정규화하면 어떤 장점이 있을까? 반대로 일부 비정규화를 적용한다면 어떤 쿼리 성능 이점을 얻을 수 있을까?

출제 의도: 정규화와 성능 사이의 균형은 데이터베이스 설계의 핵심 과제이다.

> 정규화 장점: 데이터 중복 제거, 갱신 이상(update anomaly) 방지, 저장 공간 절약, 일관성 유지가 쉬워진다.
> 비정규화 이점: 자주 함께 조회되는 nickname 같은 컬럼을 attendance에 함께 저장하면 JOIN을 줄일 수 있어 읽기 성능이 빨라진다. 통계 컬럼(예: 누적 출석일 수)을 미리 계산해 두면 집계 쿼리 비용도 줄어든다. 단, 데이터 중복으로 인한 일관성 유지 비용이 추가된다.

### 5. 출석 시스템이 수백 명의 사용자에 의해 동시에 접근된다면, 연결 풀링(connection pooling)은 무엇이고 왜 필요한가?

출제 의도: 데이터베이스 연결 관리는 웹 애플리케이션 성능에 큰 영향을 미치는 요소이다.

> DB 커넥션 생성에는 TCP 핸드셰이크, 인증 등 비용이 크기 때문에 매 요청마다 새로 연결하면 성능이 급격히 떨어진다.
> 커넥션 풀은 미리 일정 수의 연결을 만들어 두고 요청이 올 때 빌려 주고 반납받는 방식으로 재사용한다. 응답 속도를 높이고 DB 서버의 부하를 일정 수준으로 제한해 과부하를 막는다.

### 6. 실습에서 수행한 INSERT, UPDATE, DELETE를 하나의 트랜잭션으로 묶는다면 어떻게 작성할 수 있을까? 만약 DELETE 도중 오류가 발생하면 앞서 수행한 INSERT와 UPDATE는 어떻게 되어야 할까?

출제 의도: 2026 공통강의 - DB에서 배운 트랜잭션의 Commit/Rollback 개념을 실습 문제와 직접 연결해보자.

```
START TRANSACTION;

INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (13, '2025-03-06', '09:31', '18:01');

UPDATE attendance
SET start_time = '10:00', end_time = '18:00'
WHERE crew_id = 14 AND attendance_date = '2025-03-12';

DELETE FROM attendance
WHERE crew_id = 15 AND attendance_date = '2025-03-12';

COMMIT;
-- 오류 발생 시: ROLLBACK;
```

> DELETE 중 오류가 발생하면 ROLLBACK을 호출해 앞서 수행한 INSERT와 UPDATE도 모두 취소되어야 한다. 이것이 트랜잭션의 원자성(Atomicity): "모두 성공하거나, 모두 실패하거나".

# 실습 코드
```
CREATE TABLE attendance (
  attendance_id INT NOT NULL AUTO_INCREMENT,
  crew_id INT NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  attendance_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  PRIMARY KEY (attendance_id)
);

INSERT INTO attendance (crew_id, nickname, attendance_date, start_time, end_time) VALUES

  -- 검프(crew_id=1)
  (1, '검프', '2025-03-04', '09:45', '18:10'),
  (1, '검프', '2025-03-05', '09:50', '18:05'),
  (1, '검프', '2025-03-06', '09:59', '18:02'),
  (1, '검프', '2025-03-07', '10:00', '18:05'),
  (1, '검프', '2025-03-10', '12:55', '18:10'),
  (1, '검프', '2025-03-11', '09:58', '18:03'),
  (1, '검프', '2025-03-12', '09:55', '18:05'),

  -- 구구(crew_id=2)
  (2, '구구', '2025-03-04', '10:01', '18:01'),
  (2, '구구', '2025-03-05', '09:59', '18:00'),
  (2, '구구', '2025-03-06', '09:58', '17:30'),
  (2, '구구', '2025-03-07', '10:10', '18:00'),
  (2, '구구', '2025-03-11', '09:59', '18:01'),
  (2, '구구', '2025-03-12', '10:02', '18:10'),

  -- 네오(crew_id=3)
  (3, '네오', '2025-03-04', '09:59', '18:00'),
  (3, '네오', '2025-03-05', '10:03', '18:15'),
  (3, '네오', '2025-03-07', '10:00', '17:50'),
  (3, '네오', '2025-03-10', '13:05', '18:10'),
  (3, '네오', '2025-03-12', '09:55', '18:00'),

  -- 브라운(crew_id=4)
  (4, '브라운', '2025-03-04', '09:59', '18:00'),
  (4, '브라운', '2025-03-05', '09:59', '18:00'),
  (4, '브라운', '2025-03-06', '10:00', '18:00'),
  (4, '브라운', '2025-03-07', '10:00', '18:00'),
  (4, '브라운', '2025-03-10', '13:00', '18:00'),
  (4, '브라운', '2025-03-11', '09:59', '18:00'),
  (4, '브라운', '2025-03-12', '09:59', '18:00'),

  -- 브리(crew_id=5)
  (5, '브리', '2025-03-04', '10:20', '18:10'),
  (5, '브리', '2025-03-05', '09:58', '18:02'),
  (5, '브리', '2025-03-06', '09:59', '18:00'),
  (5, '브리', '2025-03-07', '10:02', '18:00'),
  (5, '브리', '2025-03-11', '09:55', '18:00'),
  (5, '브리', '2025-03-12', '09:57', '18:05'),

  -- 포비(crew_id=6)
  (6, '포비', '2025-03-04', '10:15', '17:58'),
  (6, '포비', '2025-03-05', '10:05', '18:05'),
  (6, '포비', '2025-03-10', '13:10', '18:10'),
  (6, '포비', '2025-03-11', '09:52', '18:01'),
  (6, '포비', '2025-03-12', '09:59', '18:00'),

  -- 워니(crew_id=7)
  (7, '워니', '2025-03-04', '10:10', '18:10'),
  (7, '워니', '2025-03-05', '09:50', '18:02'),
  (7, '워니', '2025-03-10', '12:59', '18:05'),
  (7, '워니', '2025-03-12', '10:05', '17:00'),

  -- 리사(crew_id=8)
  (8, '리사', '2025-03-04', '09:55', '18:00'),
  (8, '리사', '2025-03-05', '10:01', '18:03'),
  (8, '리사', '2025-03-06', '10:10', '17:40'),
  (8, '리사', '2025-03-07', '10:02', '18:05'),
  (8, '리사', '2025-03-10', '13:02', '18:00'),
  (8, '리사', '2025-03-11', '10:05', '18:10'),
  (8, '리사', '2025-03-12', '10:03', '18:00'),

  -- 제임스(crew_id=9)
  (9, '제임스', '2025-03-04', '09:55', '18:00'),
  (9, '제임스', '2025-03-05', '09:59', '18:00'),
  (9, '제임스', '2025-03-06', '09:59', '18:10'),
  (9, '제임스', '2025-03-07', '10:05', '18:00'),
  (9, '제임스', '2025-03-10', '12:59', '17:50'),
  (9, '제임스', '2025-03-11', '09:55', '18:00'),
  (9, '제임스', '2025-03-12', '10:01', '18:00'),

  -- 류시(crew_id=10)
  (10, '류시', '2025-03-04', '10:04', '18:00'),
  (10, '류시', '2025-03-05', '10:02', '18:02'),
  (10, '류시', '2025-03-06', '09:45', '18:05'),
  (10, '류시', '2025-03-07', '10:10', '18:00'),
  (10, '류시', '2025-03-10', '13:03', '17:40'),
  (10, '류시', '2025-03-11', '09:57', '18:10'),
  (10, '류시', '2025-03-12', '09:59', '17:30'),

  -- 디노(crew_id=11)
  (11, '디노', '2025-03-04', '09:59', '18:00'),
  (11, '디노', '2025-03-05', '10:10', '18:00'),
  (11, '디노', '2025-03-06', '09:57', '18:05'),
  (11, '디노', '2025-03-07', '10:00', '18:03'),
  (11, '디노', '2025-03-10', '12:57', '18:00'),
  (11, '디노', '2025-03-11', '09:55', '18:00'),
  (11, '디노', '2025-03-12', '10:03', '18:05'),

  -- 시지프(crew_id=12)
  (12, '시지프', '2025-03-04', '09:52', '18:05'),
  (12, '시지프', '2025-03-05', '09:55', '18:00'),
  (12, '시지프', '2025-03-06', '10:15', '18:00'),
  (12, '시지프', '2025-03-07', '10:03', '17:59'),
  (12, '시지프', '2025-03-10', '12:58', '18:10'),
  (12, '시지프', '2025-03-11', '09:55', '18:00'),
  (12, '시지프', '2025-03-12', '10:10', '18:10'),
  
  -- 어셔 (crew_id =13)
  (13, '어셔', '2025-03-04', '09:52', '18:05'),
  (13, '어셔', '2025-03-05', '09:55', '18:00'),
  
  -- 주니 (crew_id =14)
  (14, '주니', '2025-03-04', '09:52', '18:05'),
  (14, '주니', '2025-03-12', '10:05', '18:00'),

  -- 아론 (crew_id =15)
  (15, '아론', '2025-03-04', '09:52', '18:05'),
  (15, '아론', '2025-03-12', '10:00', '18:00');


CREATE TABLE `crew` (
  `crew_id` INT NOT NULL AUTO_INCREMENT,
  `nickname` VARCHAR(50) NOT NULL,
  PRIMARY KEY(`crew_id`)
);

INSERT INTO crew
SELECT distinct crew_id, nickname
FROM attendance;

ALTER TABLE attendance DROP COLUMN nickname;

SELECT * from attendance limit 15;
SELECT * from crew;

ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
FOREIGN KEY (crew_id) REFERENCES crew(crew_id)
ON DELETE CASCADE; 

ALTER TABLE crew
ADD CONSTRAINT uk_crew_nickname UNIQUE (nickname);

SELECT * FROM crew
WHERE nickname LIKE '디%';

SELECT c.`nickname`, a.`attendance_date`, a.`start_time`, a.`end_time`
FROM `crew` AS c
INNER JOIN `attendance` AS a ON c.crew_id = a.crew_id
where c.`nickname` = '어셔';

INSERT INTO `attendance`
  (`crew_id`, `attendance_date`, `start_time`, `end_time`)
VALUES
  (13, '2025-03-06', '09:31', '18:01');

SELECT c.`nickname`, a.`attendance_date`, a.`start_time`, a.`end_time`
FROM `crew` AS c
INNER JOIN `attendance` AS a ON c.crew_id = a.crew_id
where c.`nickname` = '어셔';

-- 문제 8
SELECT crew_id, attendance_date, start_time, end_time FROM attendance
where crew_id = 14 
AND attendance_date = '2025-03-12';

UPDATE `attendance`
SET `start_time` = '10:00', `end_time` = '18:00'
WHERE `crew_id` = 14 AND `attendance_date` = '2025-03-12'; 
  
SELECT crew_id, attendance_date, start_time, end_time FROM attendance
where crew_id = 14 
AND attendance_date = '2025-03-12';

-- 문제 9
SELECT crew_id, attendance_date, start_time, end_time
FROM attendance
WHERE crew_id = 15;

DELETE FROM `attendance`
WHERE `crew_id` = 15 AND `attendance_date` = '2025-03-12';

SELECT crew_id, attendance_date, start_time, end_time
FROM attendance
WHERE crew_id = 15;

-- 문제 10 
SELECT c.`nickname`, a.`attendance_date`, a.`start_time`, a.`end_time`
FROM `crew` AS c
INNER JOIN `attendance` AS a ON c.crew_id = a.crew_id
where c.`nickname` = '검프';

-- 문제 11
SELECT *
FROM attendance
WHERE crew_id = (
    SELECT crew_id
    FROM crew 
    WHERE nickname = '검프'
);

-- 문제 12
SELECT c.nickname, a.end_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
  AND a.end_time = (
      SELECT MAX(end_time) 
      FROM attendance 
      WHERE attendance_date = '2025-03-05'
  );
-- 문제 13
SELECT c.nickname, COUNT(a.attendance_date) AS recorded_days
FROM crew c
LEFT JOIN attendance a ON c.crew_id = a.crew_id
GROUP BY c.crew_id, c.nickname
ORDER BY recorded_days DESC;
-- 문제 14
SELECT c.nickname, COUNT(a.start_time) AS attendance_count
FROM crew c
JOIN attendance a ON c.crew_id = a.crew_id
WHERE a.start_time IS NOT NULL
GROUP BY c.crew_id, c.nickname
ORDER BY attendance_count DESC;
-- 문제 15
SELECT a.attendance_date, COUNT(*) as crew_count 
FROM attendance a
JOIN crew c ON c.crew_id = a.crew_id
GROUP BY a.attendance_date;
-- 문제 16
SELECT c.nickname, MIN(a.start_time) as min_time, MAX(a.end_time) as max_time 
FROM attendance a
JOIN crew c ON c.crew_id = a.crew_id
GROUP BY a.crew_id,c.nickname;
```
