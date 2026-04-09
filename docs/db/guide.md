# 🚀 DB - 실습

# 📖 DB 실습

## ⛳️ 학습 목표

- SQL을 활용하여 데이터베이스를 조작할 수 있는 능력을 배양한다.
  - 테이블 생성 및 데이터 조작의 기본 문법을 익힌다.
  - 조건부 조회와 정렬 기능을 활용할 수 있다.
  - 다양한 JOIN 유형을 이해하고 복합적인 데이터 조회에 적용할 수 있다.

## 실습 환경 안내

- [MySQL Online Editor](https://onecompiler.com/mysql) 접속
  - 또는 [Supabase](https://supabase.com/dashboard/projects)에서 Database 사용 가능

## 1. SQL 기본 문법

### 테이블 생성하기 (CREATE TABLE)

```sql
CREATE TABLE `attendance` (
  `attendance_id` INT NOT NULL AUTO_INCREMENT,
  `crew_id` INT NOT NULL,
  `nickname` VARCHAR(50) NOT NULL,
  `attendance_date` DATE NOT NULL,
  `start_time` TIME,
  `end_time` TIME,
  PRIMARY KEY (`attendance_id`)
);
```

> 테이블 생성 시 주의사항
>
> - 컬럼명은 백틱(`)으로 감싸는 것을 권장한다.
> - **`NOT NULL`**은 해당 컬럼에 반드시 값이 있어야 함을 의미한다.
> - **`DEFAULT`**로 기본값을 설정할 수 있다.

### MySQL 주요 자료형

| 카테고리        | 자료형     | 설명                                  |
| --------------- | ---------- | ------------------------------------- |
| **숫자**        | TINYINT    | 매우 작은 정수 (-128 ~ 127)           |
|                 | INT        | 정수 (-2,147,483,648 ~ 2,147,483,647) |
|                 | BIGINT     | 큰 정수                               |
|                 | FLOAT      | 부동소수점 (단정밀도)                 |
|                 | DOUBLE     | 부동소수점 (배정밀도)                 |
|                 | BOOLEAN    | 참/거짓 (TRUE/FALSE)                  |
| **날짜와 시간** | DATE       | 날짜 (YYYY-MM-DD)                     |
|                 | DATETIME   | 날짜와 시간 (YYYY-MM-DD HH:MM:SS)     |
| **문자열**      | CHAR(n)    | 고정 길이 문자열                      |
|                 | VARCHAR(n) | 가변 길이 문자열                      |

### INSERT - 데이터 삽입

```sql
INSERT INTO `attendance`
  (`crew_id`, `nickname`, `attendance_date`, `start_time`, `end_time`)
VALUES
  (1, '검프', '2025-03-04', '09:45', '18:10');
```

> 여러 행을 한 번에 삽입하기
>
> ```sql
> INSERT INTO `attendance` (`crew_id`, `nickname`, `attendance_date`, `start_time`, `end_time`)
> VALUES
>   (1, '검프', '2025-03-04', '09:45', '18:10'),
>   (1, '검프', '2025-03-05', '09:50', '18:05'),
>   (1, '검프', '2025-03-06', '09:59', '18:02'),
>   (2, '구구', '2025-03-04', '10:01', '18:01'),
>   (3, '네오', '2025-03-04', '09:59', '18:00'),
>   (4, '브라운', '2025-03-04', '09:59', '18:00');
> ```

### SELECT - 데이터 조회

**모든 컬럼 조회**

```sql
SELECT * FROM `attendance`;
```

**특정 컬럼만 조회**

```sql
SELECT `nickname`, `attendance_date`, `start_time` FROM `attendance`;
```

### WHERE - 조건부 조회

```sql
SELECT `nickname`, `attendance_date`, `start_time`
FROM `attendance`
WHERE `crew_id` = 1
  AND `attendance_date` >= '2025-03-05'
  OR `crew_id` = 2;
```

> 연산자 우선순위
>
> AND 연산자가 OR 연산자보다 우선순위가 높다. 필요시 괄호 **`()`**를 사용하여 우선순위를 명확히 할 수 있다.

**기타 유용한 연산자**

| 연산자  | 설명              | 예시                                                              |
| ------- | ----------------- | ----------------------------------------------------------------- |
| LIKE    | 패턴 매칭         | **`WHERE nickname LIKE '검%'`**                                   |
| BETWEEN | 범위 조건         | **`WHERE attendance_date BETWEEN '2025-03-04' AND '2025-03-07'`** |
| IN      | 목록 내 포함 여부 | **`WHERE nickname IN ('검프', '구구')`**                          |
| IS NULL | NULL 값 확인      | **`WHERE end_time IS NULL`**                                      |

**NOT 연산자**

| 연산자      | 설명           |
| ----------- | -------------- |
| NOT LIKE    | 패턴 불일치    |
| NOT BETWEEN | 범위 외        |
| NOT IN      | 목록 외        |
| IS NOT NULL | NULL이 아닌 값 |

### UPDATE - 데이터 수정

```sql
UPDATE `attendance`
SET `start_time` = '10:00', `end_time` = '18:00'
WHERE `crew_id` = 1 AND `attendance_date` = '2025-03-04';
```

> WHERE 절을 생략하면 테이블의 **모든 행**이 수정되므로 주의해야 한다!

### DELETE - 데이터 삭제

```sql
DELETE FROM `attendance`
WHERE `crew_id` = 1 AND `attendance_date` = '2025-03-04';
```

> WHERE 절을 생략하면 테이블의 **모든 행**이 삭제되므로 반드시 조건을 명시해야 한다!

## 2. 정렬, 그룹, 집계

### DISTINCT - 중복 제거

```sql
SELECT DISTINCT `nickname` FROM `attendance`;
```

### GROUP BY - 그룹핑

특정 컬럼을 기준으로 데이터를 그룹화한다. 주로 집계 함수와 함께 사용된다.

```sql
SELECT `nickname`, COUNT(`attendance_date`)
FROM `attendance`
GROUP BY `nickname`;
```

### 집계 함수

| 함수    | 설명           | 예시                  |
| ------- | -------------- | --------------------- |
| COUNT() | 행의 개수 세기 | **`COUNT(*)`**        |
| MAX()   | 최대값 구하기  | **`MAX(start_time)`** |
| MIN()   | 최소값 구하기  | **`MIN(start_time)`** |
| SUM()   | 합계 구하기    | **`SUM(crew_id)`**    |
| AVG()   | 평균 구하기    | **`AVG(crew_id)`**    |

### HAVING - 집계 결과 필터링

**`GROUP BY`**로 그룹화된 결과에 조건을 적용할 때 사용한다.

```sql
SELECT `nickname`, COUNT(`attendance_date`)
FROM `attendance`
GROUP BY `nickname`
HAVING COUNT(`attendance_date`) >= 2;
```

> WHERE vs HAVING
>
> - **`WHERE`**: 그룹화 **전** 개별 행에 대한 조건
> - **`HAVING`**: 그룹화 **후** 집계 결과에 대한 조건

### ORDER BY - 정렬

```sql
SELECT * FROM `attendance`
ORDER BY `start_time` ASC;  -- 오름차순 (기본값)
```

```sql
SELECT * FROM `attendance`
ORDER BY `start_time` DESC; -- 내림차순
```

### LIMIT - 개수 제한

```sql
SELECT * FROM `attendance` LIMIT 3;
```

### SQL 실행 순서 정리

> SQL 실행 순서
>
> **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**

**전체 쿼리 구조 예시**

```sql
SELECT `nickname`, COUNT(`attendance_date`) AS days
FROM `attendance`
WHERE `start_time` <= '10:00'
GROUP BY `nickname`
HAVING COUNT(`attendance_date`) >= 3
ORDER BY days DESC
LIMIT 10;
```

## 3. 키와 제약조건

### 기본 키 (Primary Key)

테이블에서 각 행을 고유하게 식별하는 컬럼이다. 기본적으로 **`NOT NULL`** 제약이 적용된다.

```sql
CREATE TABLE `crew` (
  `crew_id` INT NOT NULL AUTO_INCREMENT,
  `nickname` VARCHAR(50) NOT NULL,
  PRIMARY KEY(`crew_id`)
);
```

기존 테이블에 추가:

```sql
ALTER TABLE `crew` ADD PRIMARY KEY(`crew_id`);
```

### AUTO_INCREMENT

새로운 행이 삽입될 때마다 자동으로 1씩 증가하는 고유한 값을 생성한다. 주로 기본 키와 함께 사용된다.

### AS - 별칭

테이블이나 컬럼에 임시 이름을 부여하여 쿼리를 간결하게 만든다.

```sql
SELECT a.`nickname` AS crew_name, a.`attendance_date` AS date
FROM `attendance` AS a;
```

## 4. JOIN - 테이블 합치기

> 한 데이터베이스 내의 여러 테이블을 조합하여 결과를 가져올 때 사용한다.

**JOIN 실습을 위한 crew 테이블 준비**

> attendance에는 crew_id 1~4가 있고, crew에는 crew_id 1~3, 5가 있다.
>
> crew_id=4(브라운)는 attendance에만, crew_id=5(브리)는 crew에만 존재한다.

```sql
CREATE TABLE crew (
  crew_id INT NOT NULL AUTO_INCREMENT,
  nickname VARCHAR(50) NOT NULL,
  PRIMARY KEY (crew_id)
);

INSERT INTO crew (crew_id, nickname) VALUES
  (1, '검프'),
  (2, '구구'),
  (3, '네오'),
  (5, '브리');
```

### INNER JOIN

두 테이블에서 조건이 **일치하는 행만** 결합한다.

```sql
SELECT c.`nickname`, a.`attendance_date`, a.`start_time`
FROM `crew` AS c
INNER JOIN `attendance` AS a ON c.crew_id = a.crew_id;
-- 결과: 검프, 구구, 네오만 조회 (양쪽 모두 존재하는 crew_id 1, 2, 3)
-- 브라운(crew 없음), 브리(attendance 없음)는 제외
```

### LEFT JOIN

왼쪽 테이블의 **모든 행**을 포함하고, 오른쪽 테이블에서 일치하는 행을 결합한다. 일치하는 행이 없으면 NULL로 채운다.

```sql
SELECT c.`nickname`, a.`attendance_date`, a.`start_time`
FROM `crew` AS c
LEFT JOIN `attendance` AS a ON c.crew_id = a.crew_id;
-- 결과: 검프, 구구, 네오 + 브리(attendance_date=NULL, start_time=NULL)
-- crew 테이블 기준이므로 브리도 포함, 출석 기록이 없어 NULL
```

### RIGHT JOIN

오른쪽 테이블의 **모든 행**을 포함하고, 왼쪽 테이블에서 일치하는 행을 결합한다. 일치하는 행이 없으면 NULL로 채운다.

```sql
SELECT c.`nickname`, a.`attendance_date`, a.`start_time`
FROM `crew` AS c
RIGHT JOIN `attendance` AS a ON c.crew_id = a.crew_id;
-- 결과: 검프, 구구, 네오 + 브라운(nickname=NULL)
-- attendance 테이블 기준이므로 브라운도 포함, crew에 없어 nickname이 NULL
```

> JOIN 참고 자료
>
> [A note on SQL join type](https://datalemur.com/blog/sql-joins-infographics)

## 5. 실습 문제

> 상황 설명
>
> 캠퍼스 플랫폼을 운영 중인 코치 검프은, 기수 초기 크루들에게 문의가 쇄도했다. 하지만, 비전공자 출신 검프에게는 SQL은 낯설기만 하다. 백엔드 코치가 자리를 비운 사이, 문의가 쇄도하는데... 동료 코치 검프을 돕기 위해 차근차근 문제를 해결해 보자.

[web-today-i-learn](https://github.com/woowacourse/web-today-i-learn) 저장소를 그대로쓴다.

- 문제에 대한 정답파일(.md)을 추가 생성하고 commit한다.
- comment에 생각해보기에 대한 답을 작성한다.

### 초기 세팅 파일

### DDL

```sql
CREATE TABLE attendance (
  attendance_id INT NOT NULL AUTO_INCREMENT,
  crew_id INT NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  attendance_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  PRIMARY KEY (attendance_id)
);
```

### DML

```sql
-- 정규화 이전 상태: attendance(crew_id, nickname, attendance_date, start_time, end_time)
-- crew_id와 nickname 매핑:
-- 1=검프, 2=구구, 3=네오, 4=브라운, 5=브리, 6=포비,
-- 7=워니, 8=리사, 9=제임스, 10=류시, 11=디노, 12=시지프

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
  (12, '시지프', '2025-03-12', '10:10', '18:10');
```
