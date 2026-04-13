문제 1: 테이블 생성하기 (CREATE TABLE)

1. attendance 테이블은 중복된 데이터가 쌓이는 구조이다. 중복된 데이터는 어떤 컬럼인가?

```text
nickname
```

2. attendance 테이블에서 중복을 제거하기 위해 crew 테이블을 만들려고 한다. 어떻게 구성해 볼 수 있을까?

```sql
-- crew 테이블 설계안
-- crew_id (PK): INT
-- nickname (UNIQUE): VARCHAR
```

3. crew 테이블에 들어가야 할 크루들의 정보는 어떻게 추출할까? (hint: DISTINCT)

```sql
SELECT DISTINCT crew_id, nickname
FROM attendance;
```

4. 최종적으로 crew 테이블 생성:

```sql
CREATE TABLE crew
(
    crew_id  INT PRIMARY KEY,
    nickname VARCHAR(50) NOT NULL UNIQUE
);
```

5. attendance 테이블에서 크루 정보를 추출해서 crew 테이블에 삽입하기:

```sql
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname
FROM attendance;
```

문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)

1. crew 테이블을 만들고 중복을 제거했다. attendance에서 불필요해지는 컬럼은?

```text
nickname
```

2. 컬럼을 삭제하려면 어떻게 해야 하는가?

```sql
ALTER TABLE attendance DROP COLUMN nickname;
```

문제 3: 외래키 설정하기
attendance에서 관심사의 분리를 통해 crew 테이블을 별도로 만들었다. 따라서, 나중에 nickname이 필요하다면 crew 테이블에서 확인하면 된다.

그런데 잠재적인 문제가 남아 있다:

만약에 crew 테이블에는 crew_id가 12번인 크루가 존재하지 않지만, attendance 테이블에는 여전히 crew_id가 12번인 크루가 존재한다면?
해당 크루가 중간에 퇴소했거나
누군가의 실수에 의해 레코드가 삭제되었거나

```sql
ALTER TABLE attendance
    ADD CONSTRAINT fk_crew_id
        FOREIGN KEY (crew_id) REFERENCES crew (crew_id);
```

문제 4: 유니크 키 설정
우아한테크코스에서는 닉네임의 '중복'이 엄연히 금지된다. 그런데 현재 테이블에는 중복된 닉네임이 담길 수 있다. crew 테이블의 결함을 어떻게 해결할 수 있을까?

```sql
-- 테이블 생성 시 이미 반영하지 않았다면 아래 명령어로 추가 가능
ALTER TABLE crew
    ADD CONSTRAINT uk_nickname UNIQUE (nickname);
```

DML(CRUD) 실습
문제 5: 크루 닉네임 검색하기 (LIKE)
3월 4일, 아침에 검프에게 어떤 크루가 상냥하게 인사했다. 그런데 검프도 구면인 것 같아서 닉네임 첫 글자가 디라는 건 떠올랐는데... 누구지?

```sql
SELECT nickname
FROM crew
WHERE nickname LIKE '디%';
```

문제 6: 출석 기록 확인하기 (SELECT + WHERE)
성실의 아이콘 어셔는 등굣길에 스마트폰을 떨어뜨리는 바람에 3월 6일에 등교/하교 버튼을 누르지 못했다. 담당 코치에게 빠르게 공유한 그를 구제하기 위해 검프가 출석 처리를 해 주려고 한다.

어셔: 안녕하세요 검프. 저는 3월 6일 09시 31분에 등교하고 18시 01분에 하교했습니다. 감사합니다.
검프: 네 ^^;;; (이거 어쩌나...)

일단, 정말로 어셔의 기록이 누락됐는지부터 확인해 보자.

```sql
SELECT *
FROM attendance
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '어셔')
  AND attendance_date = '2025-03-06';
```

문제 7: 누락된 출석 기록 추가 (INSERT)
확인해 보니, 어셔는 그날 출석 체크를 하지 못한 것이 사실로 드러났다. 사후 처리를 위해 출석을 추가해야 하는데 어떻게 추가해야 할까?

```sql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES ((SELECT crew_id FROM crew WHERE nickname = '어셔'), '2025-03-06', '09:31:00', '18:01:00');
```

문제 8: 잘못된 출석 기록 수정 (UPDATE)
주니는 3월 12일 10시 정각에 캠퍼스에 도착했지만, 등교 버튼을 누르는 것을 깜빡하고 데일리 미팅에 참여했다. 뒤늦게야 알게 됐는데 시각은 10시 5분... 지각 처리가 되는 시점이었다.

주니: 검프~! 제가 3월 12일 10시 정각에 캠퍼스에 도착했는데 깜빡하고 등교 버튼을 늦게 눌렀어요. 나중에 확인해 보니까 10시 5분이더라구욥ㅠ 👉🏻👈🏻 ... 죄송한데 한 번만 출석 처리 해주실 수 있을까욥??? 🥹🥹
검프: 네 ^^;;; (그냥 지각 처리하면 안 되나ㅠㅠ)

```sql
UPDATE attendance
SET start_time = '10:00:00'
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '주니')
  AND attendance_date = '2025-03-12';
```

문제 9: 허위 출석 기록 삭제 (DELETE)
시력은 좋지 않지만, 평소 눈썰미가 좋은 검프는 아론이 3월 12일에 캠퍼스에 도착하지 않은 점을 깨달았다. 그런데 무슨 이유에서인지 그날 출석 처리가 되어 있는 것을 우연히 발견했다.

검프: 아론...? 3월 12일에는 안 나오셨잖아요? 그날 구구한테 물어보니까 안 나오셨다던데...
아론: 앗.. 죄송해요 ㅜㅜ
검프: 해당 기록은 제가 지우겠습니다..

warning: 실습을 위해 연출된 상황이며, 실제로 허위 출석을 시도하는 경우 Honor Code 위반으로 즉시 퇴소 조치된다.

```sql
DELETE
FROM attendance
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '아론')
  AND attendance_date = '2025-03-12';
```

문제 10: 출석 정보 조회하기 (JOIN)
검프는 SQL이 익숙지 않아 crew 테이블에서 먼저 닉네임을 검색하고 해당 아이디 값을 찾아 직접 WHERE문에서 crew_id 항목의 값을 수동으로 입력해서 출석 기록을 조회했다. 그런데 crew 테이블에서 crew_id를 기준으로 nickname 필드 값을 가져와서 함께 조회할 수도 있지 않을까?

```sql
SELECT c.nickname, a.attendance_date, a.start_time, a.end_time
FROM attendance AS a
         INNER JOIN crew AS c ON a.crew_id = c.crew_id;
```

문제 11: nickname으로 쿼리 처리하기 (서브 쿼리)
검프는 SQL이 익스크지 않아 crew 테이블에서 먼저 닉네임을 검색하고 해당 아이디 값을 찾아 직접 WHERE문에서 crew_id 항목의 값을 수동으로 입력했다. 그런데 nickname을 입력하면 이를 기준으로 쿼리문을 처리할 수도 있지 않을까?

```sql
SELECT *
FROM attendance
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '검프');
```

문제 12: 가장 늦게 하교한 크루 찾기
3월 6일, 검프는 우연히 아침에 일찍 눈을 떴다. 상쾌하게 일찍 출근하기로 마음을 먹고 캠퍼스로 향했다. 검프가 가장 먼저 도착했다. 하지만, 경비 처리가 되어 있지 않은 걸 확인했다. 전날(3월 5일) 가장 늦게 하교한 크루를 찾아 DM을 보내려고 하는데 크루의 닉네임과 하교 시각은 어떻게 찾을 수 있을까?

```sql
SELECT c.nickname, a.end_time
FROM attendance AS a
         INNER JOIN crew AS c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
ORDER BY a.end_time DESC LIMIT 1;
```

집계 함수 실습
문제 13: 크루별로 '기록된' 날짜 수 조회

```sql
SELECT c.nickname, COUNT(*) AS attended_days
FROM attendance AS a
         INNER JOIN crew AS c ON a.crew_id = c.crew_id
GROUP BY c.nickname;
```

문제 14: 크루별로 등교 기록이 있는(start_time IS NOT NULL) 날짜 수 조회

```sql
SELECT c.nickname, COUNT(a.start_time) AS start_time_recorded_days
FROM attendance AS a
         INNER JOIN crew AS c ON a.crew_id = c.crew_id
GROUP BY c.nickname;
```

문제 15: 날짜별로 등교한 크루 수 조회

```sql
SELECT attendance_date, COUNT(*) AS crew_count
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY attendance_date;
```

문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)

```sql
SELECT c.nickname, MIN(a.start_time) AS earliest_start, MAX(a.start_time) AS latest_start
FROM attendance AS a
         INNER JOIN crew AS c ON a.crew_id = c.crew_id
GROUP BY c.nickname;
```

---

## 생각해 보기

### 기본키란 무엇이고 왜 필요한가?

기본키는 테이블 내에서 각 레코드를 유일하게 식별할 수 있게 해주는 고유한 값이다. 기본키가 없다면 특정 데이터를 정확하게 지목하여 수정하거나 삭제할 방법이 없으며, 다른 테이블에서 이 데이터를 참조하는 것도 불가능해진다.

예를 들어 출석 기록에서 특정 크루의 특정 날짜 기록만 변경하고 싶을 때, 고유한 ID가 없다면 중복된 데이터 중 어떤 것을 수정해야 할지 모호해지는 문제가 발생한다.

### MySQL에서 AUTO_INCREMENT는 왜 필요한가?

데이터를 삽입할 때마다 현재 가장 큰 ID 값을 찾아 1을 더해 직접 입력하는 방식은 매우 번거로울 뿐만 아니라, 여러 사람이 동시에 접속하는 환경에서는 중복된 번호가 생성될 위험이 크다. AUTO_INCREMENT를 사용하면 데이터베이스가 직접 중복되지 않는 고유한 번호를 자동으로 부여해주므로 안전하고 편리하게 식별자를 관리할 수 있다.

### NULL 값을 처리할 때 주의할 점

NULL은 숫자 0이나 빈 문자열과는 완전히 다른 '알 수 없음'을 의미하는 상태이다. 따라서 일반적인 비교 연산자를 사용할 수 없고 반드시 전용 구문을 통해 확인해야 하며, 집계 함수를 사용할 때도 데이터 포함 여부가 달라질 수 있어 주의가 필요하다. 실제 서비스에서는 하교 시간이 NULL인 경우를 '아직 하교하지 않음'으로 해석하여 사용자에게 보여주는 등의 추가적인 처리가 동반되어야 한다.

### crew와 attendance 테이블의 ER 다이어그램 / 일상 비유

한 명의 크루가 여러 날에 걸쳐 출석 기록을 남길 수 있으므로, 크루와 출석 기록은 1대 다의 관계를 맺는다. 이는 도서관 회원 한 명이 여러 권의 책을 빌리는 모습이나, 한 명의 고객이 여러 번의 주문 내역을 가지는 일상적인 모습과 매우 유사하다. 각 출석 기록은 반드시 어떤 크루의 것인지 명확히 연결되어 있어야 데이터의 의미가 완성된다.

### 동시에 100명이 등교 버튼을 누른다면?

찰나의 순간에 수많은 데이터 삽입 요청이 들어오더라도 데이터베이스는 트랜잭션과 잠금 메커니즘을 통해 이를 안전하게 처리한다. 한 번에 모든 요청이 성공하거나 혹은 오류 시 아예 반영되지 않도록 보장하여 데이터가 꼬이는 것을 막아준다. 덕분에 100명의 크루가 동시에 버튼을 눌러도 각자의 출석 정보는 독립적이고 정확하게 기록될 수 있다.

### 출석 데이터를 파일(CSV)이 아닌 DB에 저장하는 이유

일반 파일로 데이터를 관리하면 여러 사람이 동시에 수정할 때 내용이 덮어씌워지거나 저장 도중 오류가 발생했을 때 데이터가 손상될 위험이 매우 크다. 반면 데이터베이스는 여러 사용자의 동시 접근을 완벽히 제어하고 데이터의 일관성을 강력하게 유지해 준다. 또한 필요한 데이터를 훨씬 빠르게 찾아내고 권한을 세밀하게 조정할 수 있다는 점에서도 파일 방식보다 압도적으로 유리하다.

### NoSQL(MongoDB)로 저장한다면?

NoSQL을 사용하면 크루 정보와 출석 정보를 하나의 문서 안에 모두 담아 관리하는 유연한 구조를 가질 수 있다. 조인 연산 없이 한 번에 모든 정보를 읽어올 수 있어 성능상 이점이 있지만, 만약 크루의 닉네임이 변경된다면 관련된 모든 출석 데이터를 일일이 찾아 수정해야 하는 번거로움이 생긴다. 따라서 데이터의 형식이 고정되어 있고 관계가 명확한 출석 시스템의 경우, 관계형 데이터베이스가 더 효율적인 선택이 될 수 있다.
