=== sql 4 teach
## Keeping a range of values
You can write a range with two tests: `price >= 600 AND price <= 1000`. BETWEEN is the short form. It includes both ends.
~~~sql
SELECT name, price
FROM products
WHERE price BETWEEN 600 AND 1000
ORDER BY price;
~~~
Node Handbook costs exactly 600 and it is included.
## Ranges of dates
Dates are written as text in the form 'YYYY-MM-DD'. For a whole month, use "from the first day, up to but not including the first day of the next month".
~~~sql
SELECT id, order_date
FROM orders
WHERE order_date >= '2026-02-01' AND order_date < '2026-03-01';
~~~
You don't need to know if the month has 28, 30 or 31 days.
## Common mistakes
- Writing the big number first. `BETWEEN 1000 AND 600` finds nothing.
- Using BETWEEN with a timestamp. `BETWEEN '2026-02-01' AND '2026-02-28'` stops at midnight, so it loses almost all of the 28th.
=== sql 4 pg
## Install PostgreSQL and use psql
Install PostgreSQL from the official site and remember the password you set for the user `postgres`. psql is the command line tool that comes with it.
~~~pg
psql -U postgres
CREATE DATABASE practice;
\c practice
~~~
`\c` connects you to a database. Now paste the full script from the Guide page to get the practice tables.
## Commands you will use every day
- `\l` lists databases. `\dt` lists tables.
- `\d customers` shows the columns, types and keys of a table.
- `\x` shows wide rows vertically. `\q` leaves.
- SQL commands end with `;`. If psql seems to do nothing, you probably forgot it.
@ PostgreSQL downloads | https://www.postgresql.org/download/
=== sql 5 teach
## Removing repeated rows
Many products share a category. DISTINCT keeps one copy of each different result row.
~~~sql
SELECT DISTINCT category
FROM products
ORDER BY category;
~~~
## DISTINCT looks at the whole row
With two columns, a row is a repeat only if both columns are the same.
~~~sql
SELECT DISTINCT customer_id, status
FROM orders
WHERE customer_id IN (1, 2)
ORDER BY customer_id, status;
~~~
Customer 1 appears twice, because the two rows have different statuses.
You can also count different values: `COUNT(DISTINCT customer_id)`.
## Common mistakes
- Adding DISTINCT to hide repeats that came from a wrong join. Find the join problem instead.
- Writing `DISTINCT(city), name` and expecting it to apply only to city. It always applies to the full row.
=== sql 5 pg
## Creating a table
CREATE TABLE gives the table a name, and each column a name and a type.
~~~pg
CREATE TABLE notes (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      TEXT NOT NULL,
  is_done    BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
~~~
IDENTITY means PostgreSQL makes the next id for you. You will also see `SERIAL`, the older way.
## Types you really need
- `INT` for normal whole numbers, `BIGINT` for very large ones.
- `NUMERIC(10,2)` for exact decimals such as money. You can also store paise in an INT. Never use FLOAT for money.
- `TEXT` for text of any length. `VARCHAR(80)` adds a limit.
- `BOOLEAN`, `DATE`, and `TIMESTAMPTZ` for an exact moment in time.
- `UUID` for ids that nobody can guess. `JSONB` for flexible data.
=== sql 6 teach
## Searching for part of a text
`=` needs the full text to match. LIKE matches a pattern. `%` means any text, even none. `_` means exactly one character.
~~~sql
SELECT name
FROM products
WHERE name LIKE '%book%';
~~~
- `'Desk%'` starts with Desk. `'%book'` ends with book. `'%book%'` has book anywhere.
This runner is SQLite, where LIKE ignores capital letters for English text, so `'%BOOK%'` finds the same rows. In PostgreSQL capital letters matter, and `'%BOOK%'` finds nothing.
## Ignoring capital letters
Change both sides to small letters, and the query works the same in every database.
~~~sql
SELECT name
FROM products
WHERE LOWER(name) LIKE '%node%';
~~~
In PostgreSQL there is a shorter form:
~~~pg
SELECT name FROM products WHERE name ILIKE '%node%';
~~~
## Common mistakes
- Using `*` instead of `%`.
- Using `=` with a pattern. `name = '%node%'` looks for those exact characters.
- Searching a huge table with `'%word%'`. A normal index cannot help, because the start is unknown.
=== sql 6 pg
## Constraints: rules the database keeps for you
Your code can have a bug. A constraint still refuses bad data.
~~~pg
CREATE TABLE members (
  id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email  TEXT NOT NULL UNIQUE,
  age    INT CHECK (age >= 18),
  plan   TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro'))
);
~~~
- `PRIMARY KEY`: identifies the row. It is unique and never NULL.
- `NOT NULL`: a value is required.
- `UNIQUE`: no two rows share the value.
- `CHECK`: your own rule.
- `DEFAULT`: the value used when you give none. This one is a helper, not a rule.
## A question interviewers like
Can `age` be NULL here? Yes. CHECK refuses a row only when the test is false. NULL makes the test unknown, so the row is accepted. Add NOT NULL if you need a value.
=== sql 7 teach
## Taking only the first rows
Sort first, then LIMIT keeps the first N rows.
~~~sql
SELECT name, price
FROM products
ORDER BY price
LIMIT 2;
~~~
These are the two cheapest products.
## Skipping rows with OFFSET
OFFSET skips rows before LIMIT counts. This is page 2 when a page has 2 products.
~~~sql
SELECT name, price
FROM products
ORDER BY price
LIMIT 2 OFFSET 2;
~~~
Large offsets are slow, because the database still walks over every skipped row.
## Ties
If two rows are equal in the sort column, either may come first. Add another column that settles it: `ORDER BY price, name`.
## Common mistakes
- LIMIT without ORDER BY. You get any rows, not the top ones.
- Forgetting DESC when the question says highest or newest.
=== sql 7 pg
## Adding rows with INSERT
Name the columns, then give the values in the same order. Add several rows with commas.
~~~sql
INSERT INTO products (id, name, category, price)
VALUES (7, 'Notebook Stand', 'Home', 1200),
       (8, 'USB Cable', 'Electronics', 300);

SELECT * FROM products WHERE id >= 7;
~~~
The runner starts with fresh tables every time, so you can't break anything here.
## Getting the new row back
In a real table PostgreSQL makes the id. RETURNING gives it to you without a second query. You will use this in almost every API.
~~~pg
INSERT INTO notes (title) VALUES ('Learn SQL')
RETURNING id, created_at;
~~~
## Common mistake
Leaving out the column names. `INSERT INTO products VALUES (...)` breaks when someone adds a column.
=== sql 8 teach
## From many rows to one number
An aggregate reads many rows and gives one value: COUNT, SUM, AVG, MIN, MAX.
~~~sql
SELECT COUNT(*) AS products, MIN(price) AS cheapest, MAX(price) AS costliest
FROM products;
~~~
`AS` names the column in the result.
## Three ways to count
~~~sql
SELECT COUNT(*) AS people, COUNT(dept_id) AS with_dept, COUNT(DISTINCT dept_id) AS depts
FROM employees;
~~~
- `COUNT(*)` counts rows: 10.
- `COUNT(dept_id)` counts rows where dept_id is not NULL: 9, because Imran has none.
- `COUNT(DISTINCT dept_id)` counts different values: 3.
## Common mistakes
- Selecting a normal column beside an aggregate: `SELECT name, COUNT(*)`. One number cannot sit next to ten names. You will need GROUP BY.
- Forgetting that AVG also skips NULLs, so it divides by fewer rows.
=== sql 8 pg
## Changing rows with UPDATE
~~~sql
UPDATE products SET price = price + 100 WHERE category = 'Books';

SELECT name, price FROM products WHERE category = 'Books';
~~~
## Removing rows with DELETE
~~~sql
DELETE FROM logins WHERE customer_id = 1;

SELECT COUNT(*) AS left_rows FROM logins;
~~~
## The most expensive mistake in SQL
Without WHERE, UPDATE changes every row and DELETE removes every row. Build these habits:
- Write the WHERE as a SELECT first and look at the rows.
- Start with `BEGIN;`. Check the row count. Then `COMMIT;` or `ROLLBACK;`.
## DELETE, TRUNCATE or DROP?
- `DELETE` removes chosen rows.
- `TRUNCATE` empties the whole table quickly.
- `DROP` removes the table itself.
=== sql 9 teach
## One result row for each group
Yesterday COUNT gave one number for the whole table. GROUP BY makes piles first, then runs the aggregate once per pile.
~~~sql
SELECT category, COUNT(*) AS items, MAX(price) AS costliest
FROM products
GROUP BY category
ORDER BY category;
~~~
Picture six product cards sorted into three piles. The result has one row per pile.
## The one rule
Every column in SELECT must be in GROUP BY or inside an aggregate. `SELECT category, name ... GROUP BY category` fails in PostgreSQL. The Electronics pile has three names, and it can't know which to show.
SQLite allows it and picks one. Don't trust that, because it hides the mistake.
## Common mistakes
- Expecting a group with no rows. A category with no products doesn't appear at all.
- Grouping by name when two people can share a name. Group by id as well.
=== sql 9 pg
## Changing a table later with ALTER TABLE
Real projects change. You don't delete the table and start again.
~~~pg
ALTER TABLE notes ADD COLUMN color TEXT;
ALTER TABLE notes RENAME COLUMN color TO label;
ALTER TABLE notes ALTER COLUMN label SET DEFAULT 'none';
ALTER TABLE notes ADD CONSTRAINT title_not_empty CHECK (title <> '');
ALTER TABLE notes DROP COLUMN label;
~~~
## Migrations
A migration is a numbered file with such a change: `001_init.sql`, `002_add_label.sql`. Everyone runs the same files in the same order, so every database has the same shape. Never edit a migration that has already run elsewhere. Write a new one.
## Adding a required column to a table with data
`ADD COLUMN phone TEXT NOT NULL` fails when rows exist, because they would have no phone. Give a DEFAULT, or add it as nullable, fill it, then set NOT NULL.
=== sql 10 teach
## Filter first, then group
WHERE runs before GROUP BY. Rows it removes never reach a pile.
~~~sql
SELECT customer_id, COUNT(*) AS big_orders
FROM orders
WHERE amount >= 1000
GROUP BY customer_id
ORDER BY customer_id;
~~~
Small orders are thrown away first. Then the rest are counted for each customer.
## SUM adds up a column
~~~sql
SELECT order_id, SUM(qty) AS units
FROM order_items
WHERE order_id <= 4
GROUP BY order_id
ORDER BY order_id;
~~~
## The order SQL really runs in
1. FROM and JOIN
2. WHERE
3. GROUP BY
4. HAVING
5. SELECT
6. ORDER BY
7. LIMIT
Learn this list. It explains most SQL errors. For example, an alias made in SELECT can't be used in WHERE, because WHERE runs earlier.
## Common mistake
Using COUNT when the question asks for a total amount. COUNT says how many rows. SUM adds their values.
=== sql 10 pg
## Insert, or update if it already exists
A user opens the app twice on the same day. The second INSERT would break the primary key of `logins`. ON CONFLICT says what to do instead.
~~~sql
INSERT INTO logins (customer_id, day) VALUES (1, '2026-03-01')
ON CONFLICT (customer_id, day) DO NOTHING;

SELECT COUNT(*) AS logins FROM logins WHERE customer_id = 1;
~~~
Still 4 rows and no error.
## Updating instead
`excluded` means the row you tried to insert.
~~~sql
INSERT INTO products (id, name, category, price) VALUES (4, 'Mouse', 'Electronics', 750)
ON CONFLICT (id) DO UPDATE SET price = excluded.price;

SELECT name, price FROM products WHERE id = 4;
~~~
This is called an upsert. The column in ON CONFLICT must have a UNIQUE constraint or be the primary key.
## Why not check first in code?
Two requests can both check, both see nothing, and both insert. The database does it in one safe step.
=== sql 11 teach
## Filtering groups
WHERE tests single rows. It runs before groups exist, so it can't use COUNT or SUM. HAVING tests each group after the counting.
~~~sql
SELECT category, COUNT(*) AS items
FROM products
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY category;
~~~
Home has one product, so its group is removed.
## Using both
~~~sql
SELECT category, COUNT(*) AS items
FROM products
WHERE price > 500
GROUP BY category
HAVING COUNT(*) >= 2;
~~~
WHERE dropped SQL Notebook (250). Books now has one row left, so HAVING drops it.
## How to choose
- Is the condition about one row, such as a price or a date? WHERE.
- Is it about a group, such as a count or a total? HAVING.
## Common mistake
Putting a row condition in HAVING. It's harder to read, and the database may group rows it could have skipped.
=== sql 11 pg
## Working with dates in PostgreSQL
~~~pg
SELECT CURRENT_DATE;                              -- today
SELECT now();                                     -- this moment
SELECT DATE '2026-03-15' + 7;                     -- 2026-03-22
SELECT DATE '2026-03-15' - DATE '2026-03-01';     -- 14 (days)
SELECT now() - INTERVAL '30 days';
SELECT date_trunc('month', TIMESTAMP '2026-03-15 10:30');  -- 2026-03-01 00:00:00
SELECT EXTRACT(YEAR FROM DATE '2026-03-15');      -- 2026
SELECT to_char(DATE '2026-03-15', 'DD Mon YYYY'); -- 15 Mar 2026
~~~
These don't work in the runner on this page. Type them in psql.
## TIMESTAMP or TIMESTAMPTZ?
Use TIMESTAMPTZ. It stores an exact moment and shows it in your time zone. Plain TIMESTAMP has no zone, so "10:30" could mean India or London.
## Orders from the last 30 days
~~~pg
SELECT * FROM orders WHERE order_date >= CURRENT_DATE - 30;
~~~
=== sql 12 teach
## Why joins exist
Orders store only `customer_id`, not the name. The name lives once, in customers. A join puts them side by side when you need both.
~~~sql
SELECT e.name, d.name AS department
FROM employees e
JOIN departments d ON d.id = e.dept_id
WHERE e.salary > 100000;
~~~
Read ON as "a department row belongs to an employee row when these ids are equal".
## What happens to rows with no match
INNER JOIN keeps only matching pairs. Imran earns 110000 but has no department, so he is missing from the result.
## Aliases
`employees e` gives the table a short name. When both tables have a `name` column you must say which one: `e.name` or `d.name`.
## Common mistakes
- Joining `e.id = d.id`. It runs, but it connects unrelated rows. Join the foreign key to the primary key.
- Forgetting ON. PostgreSQL gives an error. Some databases pair every row with every row.
=== sql 12 pg
## Text functions you will use
~~~sql
SELECT UPPER(name) AS up, LENGTH(name) AS len, SUBSTR(name, 1, 3) AS start,
       name || ' (' || city || ')' AS label
FROM customers
WHERE id <= 3;
~~~
- `||` joins text. If one side is NULL, the result is NULL.
- `TRIM(x)` removes spaces at both ends. `REPLACE(x, 'a', 'b')` swaps text.
## Changing a type
~~~sql
SELECT CAST('42' AS INT) + 1 AS n, 7 / 2 AS whole, 7 / 2.0 AS decimal_value;
~~~
Dividing two integers cuts off the decimals. Make one side a decimal.
PostgreSQL has a short form for CAST and some extra functions:
~~~pg
SELECT '42'::int + 1;
SELECT CONCAT('Hi ', NULL, 'there');            -- Hi there (skips NULL)
SELECT STRING_AGG(name, ', ' ORDER BY name) FROM customers;  -- all names in one text
SELECT SPLIT_PART('a@b.com', '@', 2);           -- b.com
~~~
=== sql 13 teach
## Keeping rows that have no match
LEFT JOIN keeps every row of the left table, the one after FROM. When nothing on the right matches, its columns are filled with NULL.
~~~sql
SELECT d.name AS department, e.name AS employee
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE d.id >= 3
ORDER BY d.id, e.name;
~~~
Legal has no employees. It still appears once, with NULL.
## How to choose the join
- "Show orders with their customer": every order has one. INNER JOIN is fine.
- "Show all departments, even empty ones": the words "all" and "even" mean LEFT JOIN.
- Put the table you want to keep completely after FROM.
## RIGHT and FULL
RIGHT JOIN keeps the right table. Most people swap the tables and use LEFT. FULL JOIN keeps unmatched rows from both sides.
## Common mistake
Filtering the right table in WHERE: `WHERE e.salary > 0`. For Legal the salary is NULL, so the row is removed and your LEFT JOIN acts like an INNER JOIN. Put that condition in ON.
=== sql 13 pg
## Foreign keys: no orphan rows
A foreign key says "this value must exist in the other table".
~~~pg
CREATE TABLE comments (
  id      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  note_id INT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  body    TEXT NOT NULL
);
~~~
Adding a comment for note 999 fails if that note doesn't exist.
## What happens when the parent is deleted?
- Nothing written: the delete is refused while children exist. This is the safe default.
- `ON DELETE CASCADE`: the children are deleted too. Good for the comments of a note.
- `ON DELETE SET NULL`: the children stay with an empty link.
Never use CASCADE for payments. Money records should not disappear with a user.
## Something many people don't know
PostgreSQL indexes primary keys and UNIQUE columns by itself, but not foreign key columns. If you often search comments by note, add `CREATE INDEX ON comments (note_id);`.
=== sql 14 teach
## Finding what is missing
A LEFT JOIN fills unmatched rows with NULL. So keep only the rows where the right side is NULL, and you have everything without a match.
First, look at the join without a filter:
~~~sql
SELECT d.name AS department, e.id AS employee_id
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE d.id IN (3, 4)
ORDER BY d.id;
~~~
Now keep only the empty ones:
~~~sql
SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.id IS NULL;
~~~
## Which column to test
Test a column that can never be NULL in a real row, such as the primary key. If you test a column that is sometimes empty, you will get wrong rows.
## Common mistakes
- Using INNER JOIN. The rows you want are removed before WHERE can find them.
- Writing `= NULL` instead of `IS NULL`.
=== sql 14 pg
## Transactions: all or nothing
A transfer takes money from one account and adds it to another. If the server stops in the middle, money disappears. A transaction makes both steps one unit.
~~~pg
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;     -- or ROLLBACK; to cancel both
~~~
Until COMMIT, other users don't see the change.
## ACID in simple words
- Atomic: everything happens, or nothing does.
- Consistent: the rules (constraints) hold before and after.
- Isolated: people working at the same time don't see half-finished work.
- Durable: after COMMIT, the data survives a crash.
Say these with the money example. It's a very common interview question.
## If one step fails
PostgreSQL refuses every later command in that transaction until you ROLLBACK.
=== sql 15 teach
## A table joined to itself
Sometimes the related row is in the same table. Use the table twice with two aliases, and pretend they are two separate copies.
Here we pair customers who live in the same city:
~~~sql
SELECT a.name AS first, b.name AS second, a.city
FROM customers a
JOIN customers b ON b.city = a.city AND b.id > a.id
ORDER BY a.city, a.name, b.name;
~~~
`b.id > a.id` stops a person from pairing with themselves, and stops each pair from showing twice.
## The manager column
In employees, `manager_id` holds the id of another employee. Arjun's manager_id is 1, and employee 1 is Meera. So one copy plays "the employee" and the other plays "the manager".
Choose clear aliases: `e` for employee and `m` for manager.
## Common mistakes
- Turning the condition around: `e.id = m.manager_id` gives the people under each person, not their manager.
- Using INNER JOIN. The person at the top has no manager and disappears.
=== sql 15 pg
## Views: a saved query
A view gives a name to a query. You use it like a table, but it stores no data of its own. It runs the query each time.
~~~sql
CREATE VIEW paid_orders AS
SELECT id, customer_id, amount FROM orders WHERE status = 'paid';

SELECT COUNT(*) AS n, SUM(amount) AS total FROM paid_orders;
~~~
Useful for hiding a long join, or for showing people only some columns.
## Materialized views
A materialized view does store its result, so reading it is fast. It gets old until you refresh it.
~~~pg
CREATE MATERIALIZED VIEW daily_sales AS
SELECT order_date, SUM(amount) AS total FROM orders GROUP BY order_date;

REFRESH MATERIALIZED VIEW daily_sales;
~~~
Use it for slow reports where data from an hour ago is fine.
=== sql 16 teach
## Comparing a row with its related row
After a self join, both rows are side by side. You can compare any of their columns in WHERE.
Who was hired before their own manager?
~~~sql
SELECT e.name, e.hired_on, m.name AS manager, m.hired_on AS manager_hired
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.hired_on < m.hired_on;
~~~
No rows: nobody was. An empty result is a valid answer, so don't assume your query is broken. Test it by turning the sign around:
~~~sql
SELECT e.name, m.name AS manager
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.hired_on > m.hired_on
LIMIT 3;
~~~
## Why INNER JOIN is right here
A person without a manager has nothing to compare with, so dropping them is correct.
## In the interview
This is one of the most asked SQL questions. Say it first: "I'll join employees to itself, e for the employee and m for the manager." Then write it.
=== sql 16 pg
## JSONB: flexible data inside a column
Sometimes each row needs different details: a shirt has a size, a phone has storage.
~~~pg
CREATE TABLE items (
  id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  TEXT NOT NULL,
  extra JSONB NOT NULL DEFAULT '{}'
);
INSERT INTO items (name, extra) VALUES ('Phone', '{"storage": 128, "color": "black"}');

SELECT name, extra->>'color' AS color FROM items;          -- black
SELECT name FROM items WHERE extra @> '{"color": "black"}';
~~~
- `->` gives JSON. `->>` gives text.
- `@>` asks "does it contain this?". A GIN index makes it fast: `CREATE INDEX ON items USING GIN (extra);`.
## JSON or JSONB?
JSONB is stored in a processed form, so it's faster to search and can use GIN indexes. JSON keeps the exact original text. Choose JSONB nearly always.
## When not to use it
If every row has the field, or you filter and join on it, make it a real column. Then types and constraints protect it.
=== sql 17 teach
## Joining step by step
An order has many lines, and each line points to a product. The table `order_items` connects orders and products. This is a many-to-many relationship.
Start with two tables and look at the rows:
~~~sql
SELECT i.order_id, i.product_id, p.name
FROM order_items i
JOIN products p ON p.id = i.product_id
WHERE i.order_id IN (1, 2);
~~~
One row now means "one line of an order". Order 1 has two lines, so it appears twice.
Then add the next table. Here customers and orders and lines:
~~~sql
SELECT c.name, o.id AS order_id, i.qty
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
WHERE c.city = 'Mumbai';
~~~
## The habit that prevents mistakes
After each JOIN, finish this sentence: "One row is now one ...". If you can't, stop and look at the data.
## Common mistake
Joining orders straight to products. They share no column. You must go through order_items.
=== sql 17 pg
## Functions and triggers
A trigger runs a function by itself when a row changes. The usual example keeps `updated_at` correct.
~~~pg
ALTER TABLE notes ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notes_updated BEFORE UPDATE ON notes
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
~~~
`NEW` is the row after the change. `OLD` is the row before it.
## Should you use them?
Good for small rules that must always hold, such as timestamps or an audit log. Keep business logic in your Node code, where your team can see and test it. Hidden triggers surprise people.
For a fresher interview, knowing what a trigger is and this one example is enough.
=== sql 18 teach
## Counting children, including zero
Join the parent to its children, then group by the parent. With LEFT JOIN, a parent with no children stays as one row of NULLs. How you count decides if that shows 0 or 1.
~~~sql
SELECT d.name, COUNT(*) AS wrong, COUNT(e.id) AS correct
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY d.id;
~~~
Look at Legal. `COUNT(*)` counted the empty row. `COUNT(e.id)` skipped the NULL.
## Why group by id and name?
Two customers can have the same name. Grouping by only the name would mix them. The id keeps them apart, and the name is there so you can show it.
## The pattern to remember
1. Start FROM the table you want complete.
2. LEFT JOIN the table you count.
3. GROUP BY the parent's id and name.
4. COUNT a column from the child table.
=== sql 18 pg
## Users and permissions
Your app should not connect as the superuser `postgres`. If someone gets into the app, they should not own everything.
~~~pg
CREATE ROLE app_user LOGIN PASSWORD 'change-me';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
REVOKE DELETE ON orders FROM app_user;
~~~
Tables you create later need a new GRANT.
## Backup and restore
Run these in your terminal, not inside psql.
~~~pg
pg_dump -U postgres -Fc practice > practice.dump
createdb -U postgres practice_copy
pg_restore -U postgres -d practice_copy practice.dump
~~~
Try the restore once. A backup you've never restored is not proven.
## You have finished the basics
You can now create tables, protect them, change data safely and back it up. Performance comes in the lessons on indexes and EXPLAIN.
=== sql 19 teach
## EXISTS: is there at least one?
EXISTS runs a small query for each outer row. It's true as soon as one row is found.
Customers who have a cancelled order:
~~~sql
SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'cancelled'
);
~~~
The inner query uses `c.id` from outside. That makes it a correlated subquery. `SELECT 1` is only a habit, because EXISTS ignores what you select.
NOT EXISTS keeps the rows where nothing was found.
## The NOT IN trap
Which employees are not anyone's manager? This looks correct:
~~~sql
SELECT name FROM employees
WHERE id NOT IN (SELECT manager_id FROM employees);
~~~
Zero rows! Meera's manager_id is NULL. "Is 4 different from unknown?" is unknown, so no row passes. NOT EXISTS doesn't have this problem.
## EXISTS or JOIN?
A join repeats the customer once for each match. EXISTS shows each customer once.
=== sql 20 teach
## A query inside a query
A subquery in brackets that returns one value can be used like a number. It's called a scalar subquery.
~~~sql
SELECT name, price
FROM products
WHERE price = (SELECT MAX(price) FROM products);
~~~
The inner query gives 2200. The outer query then finds the product with that price.
## Thinking in steps
Solve hard questions in small sentences. "The newest order before the newest order" becomes:
1. Which date is the newest?
2. Which date is the newest among those smaller than it?
~~~sql
SELECT MAX(order_date) AS second_newest
FROM orders
WHERE order_date < (SELECT MAX(order_date) FROM orders);
~~~
The same idea works for salaries.
## Another way: OFFSET
`SELECT DISTINCT ... ORDER BY ... DESC LIMIT 1 OFFSET 1` skips the first value. Without DISTINCT it's wrong when two rows share the top value.
## Common mistake
Using `=` with a subquery that returns many rows. PostgreSQL gives an error. Use IN for a list.
=== sql 21 teach
## Comparing each row with a total value
WHERE looks at one row at a time, so it doesn't know the average of all rows. A subquery calculates it first.
~~~sql
SELECT ROUND(AVG(price), 1) AS average FROM products;
~~~
Now use that calculation inside another query:
~~~sql
SELECT name, price
FROM products
WHERE price < (SELECT AVG(price) FROM products)
ORDER BY price;
~~~
## Showing the average beside each row
A scalar subquery can also be in SELECT.
~~~sql
SELECT name, price, price - (SELECT MIN(price) FROM products) AS above_cheapest
FROM products
WHERE category = 'Electronics';
~~~
## Common mistakes
- `WHERE price < AVG(price)`. Aggregates are not allowed in WHERE.
- Typing the number yourself, such as `WHERE price < 1083`. It becomes wrong when the data changes.
=== sql 22 teach
## Finding repeats
Put equal values in one group and keep the groups with more than one row.
Which cities have more than one customer?
~~~sql
SELECT city, COUNT(*) AS people
FROM customers
GROUP BY city
HAVING COUNT(*) > 1
ORDER BY city;
~~~
## Repeats across two columns
Group by both. Did any customer place two orders with the same status?
~~~sql
SELECT customer_id, status, COUNT(*) AS times
FROM orders
GROUP BY customer_id, status
HAVING COUNT(*) > 1;
~~~
## NULL in groups
GROUP BY puts all NULLs in one group, though `NULL = NULL` is not true. Two people without an email are not duplicates, so filter NULL first.
## Preventing repeats
Finding duplicates is a repair. The real fix is a constraint:
~~~pg
ALTER TABLE customers ADD CONSTRAINT customers_email_key UNIQUE (email);
~~~
This fails while duplicates exist, so clean them first. UNIQUE still allows many NULLs.
=== sql 23 teach
## A join and a group together
Join first to get the names, then group and calculate.
Newest hire date in each department:
~~~sql
SELECT d.name, MAX(e.hired_on) AS newest_hire, COUNT(*) AS people
FROM employees e
JOIN departments d ON d.id = e.dept_id
GROUP BY d.id, d.name
ORDER BY d.name;
~~~
## Build it in this order
1. Write the join with `SELECT *` and look at the rows.
2. Decide what one group is: here, one department.
3. Add GROUP BY and the aggregate.
## Who is missing?
Legal has no employees, and Imran has no department. INNER JOIN drops both. Always say this to the interviewer and ask if they want them shown.
## Common mistake
Adding `e.name` to see who it was. MAX gives only the value, not the person. Tomorrow you will learn how to get the person.
=== sql 24 teach
## The value is easy, the row is harder
MAX gives the highest price in a category, but not which product it was. You need two steps: find the highest value of the group, then find the rows with that value.
The cheapest product in each category:
~~~sql
SELECT p.category, p.name, p.price
FROM products p
WHERE p.price = (
  SELECT MIN(x.price) FROM products x
  WHERE x.category = p.category
)
ORDER BY p.category;
~~~
For each product, the inner query asks: "what is the lowest price in my category?" It uses `p.category` from outside, so it's a correlated subquery.
## Another way: join to the groups
~~~sql
SELECT p.category, p.name, p.price
FROM products p
JOIN (SELECT category, MIN(price) AS low FROM products GROUP BY category) g
  ON g.category = p.category AND g.low = p.price
ORDER BY p.category;
~~~
Both keep ties: two products with the same lowest price are both shown.
## Common mistake
`SELECT category, name, MIN(price) ... GROUP BY category`. PostgreSQL refuses it, because name is not grouped.
=== sql 25 teach
## If and else inside a query
CASE checks conditions from top to bottom and returns the first one that is true.
~~~sql
SELECT name, salary,
  CASE
    WHEN salary >= 150000 THEN 'senior'
    WHEN salary >= 80000 THEN 'middle'
    ELSE 'junior'
  END AS band
FROM employees
WHERE id <= 6;
~~~
Kabir with 95000 fails the first test and passes the second. You don't need to write `AND salary < 150000`, because higher salaries already stopped above.
## Where you can use it
CASE gives a value, so it works in SELECT, ORDER BY, GROUP BY and inside SUM.
~~~sql
SELECT id, status
FROM orders
WHERE customer_id = 1
ORDER BY CASE status WHEN 'pending' THEN 1 ELSE 2 END, id;
~~~
## Common mistakes
- Forgetting END.
- Leaving out ELSE. Rows that match nothing get NULL.
- Putting the widest condition first, so the others are never reached.
=== sql 26 teach
## Counting only some rows
Turn each row into 1 or 0 with CASE, then add them up. The sum is the count.
~~~sql
SELECT
  SUM(CASE WHEN price >= 1000 THEN 1 ELSE 0 END) AS costly,
  SUM(CASE WHEN price < 1000 THEN 1 ELSE 0 END) AS cheap
FROM products;
~~~
WHERE can't do this, because it keeps one kind of row for the whole query. Here you need both counts in one row.
## With groups
~~~sql
SELECT category,
  COUNT(*) AS total,
  SUM(CASE WHEN price >= 1000 THEN 1 ELSE 0 END) AS costly
FROM products
GROUP BY category
ORDER BY category;
~~~
## The PostgreSQL way
~~~pg
SELECT COUNT(*) FILTER (WHERE price >= 1000) AS costly,
       COUNT(*) FILTER (WHERE price < 1000)  AS cheap
FROM products;
~~~
FILTER is easier to read. Know both, because MySQL doesn't have FILTER.
## Common mistake
`COUNT(CASE WHEN ... THEN 1 ELSE 0 END)`. COUNT counts every value that isn't NULL, so 0 is counted too. Use SUM, or leave out ELSE.
=== sql 27 teach
## Grouping by month
Each order has a full date. To group by month, first turn the date into its month, then group by that result.
As text, a date is `2026-01-28`. Its first 7 characters are the month.
~~~sql
SELECT SUBSTR(CAST(joined_on AS TEXT), 1, 7) AS month, COUNT(*) AS joined
FROM customers
GROUP BY SUBSTR(CAST(joined_on AS TEXT), 1, 7)
ORDER BY month;
~~~
The format YYYY-MM sorts correctly as text. A format such as "Jan 2026" would not.
## The PostgreSQL way
~~~pg
SELECT date_trunc('month', joined_on) AS month, COUNT(*) AS joined
FROM customers
GROUP BY 1
ORDER BY 1;

SELECT to_char(joined_on, 'YYYY-MM') AS month FROM customers;
~~~
date_trunc cuts the date down to the start of its month. `GROUP BY 1` means the first column in SELECT.
## Common mistakes
- Grouping by month number only. January 2025 and January 2026 would be mixed.
- Forgetting that months with no rows are missing, not zero.
=== sql 28 teach
## Replacing NULL
COALESCE returns its first value that isn't NULL.
~~~sql
SELECT name, COALESCE(manager_id, 0) AS manager
FROM employees
WHERE id <= 3;
~~~
## SUM of nothing is NULL
COUNT of no rows is 0, but SUM of no rows is NULL. That surprises people in reports.
~~~sql
SELECT d.name, SUM(e.salary) AS raw, COALESCE(SUM(e.salary), 0) AS total
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY d.id;
~~~
## ON or WHERE in a LEFT JOIN?
- A condition in ON decides which right rows can match. Left rows always stay.
- A condition in WHERE removes finished rows, including the ones filled with NULL.
Departments with their high earners, keeping every department:
~~~sql
SELECT d.name, COUNT(e.id) AS high_earners
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id AND e.salary > 100000
GROUP BY d.id, d.name
ORDER BY d.id;
~~~
Move the salary test to WHERE and Support and Legal disappear. Try it in the editor.
=== sql 29 teach
## Naming a step with WITH
A CTE (common table expression) gives a name to a query, so the next part can use it like a table. You read it from top to bottom instead of inside out.
~~~sql
WITH per_order AS (
  SELECT order_id, SUM(qty) AS units
  FROM order_items
  GROUP BY order_id
)
SELECT order_id, units
FROM per_order
WHERE units >= 2;
~~~
Without the CTE you would need HAVING or a subquery. With three or four steps, names help a lot.
## Using it twice
~~~sql
WITH per_order AS (
  SELECT order_id, SUM(qty) AS units FROM order_items GROUP BY order_id
)
SELECT COUNT(*) AS orders, (SELECT MAX(units) FROM per_order) AS biggest
FROM per_order;
~~~
## Several steps
`WITH a AS (...), b AS (...) SELECT ...`. Write WITH once and put commas between. Step b can use a.
## Common mistakes
- A comma after the last CTE.
- Expecting it to exist later. It lives only for that one query.
=== sql 30 teach
## Comparing with your own group
"More than the company average" needs one number. "More than your own department's average" needs a different number for each department. So make a small table of averages, then join it.
Products that cost more than the average of their category:
~~~sql
WITH a AS (
  SELECT category, AVG(price) AS average
  FROM products
  GROUP BY category
)
SELECT p.name, p.price, ROUND(a.average, 1) AS average
FROM products p
JOIN a ON a.category = p.category
WHERE p.price > a.average;
~~~
## The three steps
1. One row per group, with the average.
2. Join each person or product to the row of its group.
3. Compare.
## Things to notice
A group with one member can never appear, because nobody is above their own average. The comparison is `>`, not `>=`.
You will soon see a shorter way with window functions.
=== sql 31 teach
## Window functions: keep the rows
GROUP BY squeezes many rows into one. A window function calculates over a group but keeps every row.
Compare. This gives one row per category: `SELECT category, MAX(price) ... GROUP BY category`. This keeps all six products:
~~~sql
SELECT name, category, price,
  MAX(price) OVER (PARTITION BY category) AS category_max
FROM products
ORDER BY category, price;
~~~
`OVER` makes it a window function. `PARTITION BY` says which rows belong together.
## Numbering rows
ROW_NUMBER gives 1, 2, 3 in the order you choose. It starts again for each partition.
~~~sql
SELECT category, name,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS n
FROM products
ORDER BY category, n;
~~~
## Common mistakes
- Forgetting ORDER BY inside OVER. The numbers then follow no fixed order.
- Thinking the ORDER BY inside OVER sorts the result. Only the ORDER BY at the end does that.
=== sql 32 teach
## First row of each group
Number the rows inside each group, then keep number 1. You will use this pattern again and again.
The most recently hired person in each department:
~~~sql
WITH r AS (
  SELECT dept_id, name, hired_on,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY hired_on DESC, id DESC) AS n
  FROM employees
  WHERE dept_id IS NOT NULL
)
SELECT dept_id, name, hired_on
FROM r
WHERE n = 1;
~~~
## Why the CTE is needed
WHERE runs before window functions are calculated. So `WHERE ROW_NUMBER() OVER (...) = 1` is an error. The CTE finishes the numbering first.
## First or last?
`ORDER BY date` puts the oldest at 1. `ORDER BY date DESC` puts the newest at 1. Read the question twice.
Add the id as a second sort column, so that a tie on the same date always gives the same row.
=== sql 33 teach
## Three ways to number ties
Think of a race where two people finish together in second place.
- ROW_NUMBER: 1, 2, 3, 4. It ignores the tie.
- RANK: 1, 2, 2, 4. It leaves a gap after the tie.
- DENSE_RANK: 1, 2, 2, 3. No gap.
Cities from the fewest customers to the most. Jaipur and Mumbai tie:
~~~sql
WITH c AS (SELECT city, COUNT(*) AS people FROM customers GROUP BY city)
SELECT city, people,
  ROW_NUMBER() OVER (ORDER BY people, city) AS row_num,
  RANK() OVER (ORDER BY people) AS rnk,
  DENSE_RANK() OVER (ORDER BY people) AS dense
FROM c
ORDER BY people, city;
~~~
Look at Patna, the row after the tie: RANK says 3 and DENSE_RANK says 2.
## Which one to use
- "Give me exactly one per group": ROW_NUMBER.
- "The third highest value": DENSE_RANK, because it counts different values.
- "Position in a competition": RANK.
In the interview, ask "how should ties be handled?" before you write anything. It shows experience.
=== sql 34 teach
## The Nth highest value
With DENSE_RANK, the highest value is 1, the next different value is 2, and so on. So the Nth highest value is simply rank N.
The second highest price:
~~~sql
WITH r AS (
  SELECT name, price, DENSE_RANK() OVER (ORDER BY price DESC) AS k
  FROM products
)
SELECT name, price
FROM r
WHERE k = 2;
~~~
## Why not the others?
- ROW_NUMBER counts people, not values. With salaries 180000, 180000, 150000, number 2 is still 180000.
- RANK skips numbers after a tie, so rank 3 may not exist.
- `LIMIT 1 OFFSET 2` has the same problem as ROW_NUMBER, unless you use DISTINCT.
## One value or all people?
If the question wants only the value, two people with the same salary would show it twice. Use DISTINCT. If it wants the people, show them all.
=== sql 35 teach
## Top N in each group
You know both parts: PARTITION BY restarts for each group, and DENSE_RANK handles ties. Put them together and keep ranks up to N.
The two most expensive products in each category:
~~~sql
WITH r AS (
  SELECT category, name, price,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS k
  FROM products
)
SELECT category, name, price
FROM r
WHERE k <= 2
ORDER BY category, price DESC;
~~~
Home has only one product, so it shows one row. That's fine.
## Why GROUP BY with LIMIT fails
LIMIT cuts the whole result, not each group. There is no "LIMIT per group" in standard SQL, so this pattern is the answer.
## Read the question carefully
- "Two highest salaries": DENSE_RANK, and there may be more than two people.
- "Two people": ROW_NUMBER, always two at most.
=== sql 36 teach
## A sum that grows row by row
SUM as a window function with ORDER BY adds every row up to the current one.
Units sold, order by order:
~~~sql
WITH u AS (SELECT order_id, SUM(qty) AS units FROM order_items GROUP BY order_id)
SELECT order_id, units,
  SUM(units) OVER (ORDER BY order_id) AS so_far
FROM u
ORDER BY order_id
LIMIT 6;
~~~
## Without ORDER BY
`SUM(units) OVER ()` gives the full total on every row. The ORDER BY inside OVER is what makes it a running total.
## The tie problem
By default, rows with the same ORDER BY value are added together, so they all show the same total. Two orders on 28 January would both jump at once. Add the id to make each row different: `ORDER BY order_date, id`.
## For each customer
Add PARTITION BY and the total starts again: `SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date, id)`.
=== sql 37 teach
## Looking at the row before
LAG reads a value from the previous row. LEAD reads from the next row. "Previous" depends on the ORDER BY inside OVER.
~~~sql
SELECT name, hired_on,
  LAG(name) OVER (ORDER BY hired_on) AS hired_before,
  LEAD(name) OVER (ORDER BY hired_on) AS hired_after
FROM employees
WHERE dept_id = 1
ORDER BY hired_on;
~~~
The first row has nobody before it, so LAG gives NULL. The last row has nobody after it.
## Calculating a difference
Subtract the previous value from the current one. A calculation with NULL is NULL, so the first row has no difference.
~~~sql
SELECT name, price, price - LAG(price) OVER (ORDER BY price) AS step_up
FROM products
ORDER BY price;
~~~
## Common mistakes
- Turning it around: `LAG(x) - x` gives the opposite sign.
- Forgetting PARTITION BY when there are several customers. The first order of one customer would be compared with the last order of another.
=== sql 38 teach
## Two steps: group, then compare
You can't easily compare months until each month is one row. So use a CTE to make one row per month, then use LAG on that small result.
Customers who joined each month, and the change:
~~~sql
WITH m AS (
  SELECT SUBSTR(CAST(joined_on AS TEXT), 1, 7) AS month, COUNT(*) AS joined
  FROM customers
  GROUP BY SUBSTR(CAST(joined_on AS TEXT), 1, 7)
)
SELECT month, joined, joined - LAG(joined) OVER (ORDER BY month) AS change
FROM m
ORDER BY month;
~~~
## Growth in percent
`100.0 * (this - previous) / previous`. If the previous month can be 0, protect it: `/ NULLIF(previous, 0)`. NULLIF turns 0 into NULL, and dividing by NULL gives NULL instead of an error.
## The hidden trap
LAG looks at the previous row, not the previous month. If March had no customers, April would be compared with February. Real reports first make a list of all months, then LEFT JOIN the data.
=== sql 39 teach
## A part divided by the whole
A percentage needs two numbers: the group's sum and the total sum. The total comes from a subquery.
Share of customers in each city:
~~~sql
SELECT city,
  COUNT(*) AS people,
  ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM customers), 1) AS pct
FROM customers
GROUP BY city
ORDER BY pct DESC, city;
~~~
## Why 100.0 and not 100?
In SQL, a whole number divided by a whole number is a whole number.
~~~sql
SELECT 100 * 3 / 7 AS cut_off, ROUND(100.0 * 3 / 7, 1) AS right_way;
~~~
Never write `3 / 7 * 100`. The first part becomes 0, so the result is 0.
## With a window function
`SUM(COUNT(*)) OVER ()` adds up the counts of all groups. It looks strange but it's common in PostgreSQL reports.
## Check yourself
The percentages should add up to about 100. Rounding can make it 99.9 or 100.1.
=== sql 40 teach
## The top one, with ties
First calculate a total for each item in a CTE. Then keep the rows whose total equals the highest total.
Which customer placed the most orders?
~~~sql
WITH t AS (
  SELECT c.name, COUNT(*) AS orders
  FROM customers c
  JOIN orders o ON o.customer_id = c.id
  GROUP BY c.id, c.name
)
SELECT name, orders
FROM t
WHERE orders = (SELECT MAX(orders) FROM t);
~~~
## Why not ORDER BY and LIMIT 1?
It's shorter, but if two items share first place it shows only one, and you wouldn't know. PostgreSQL has a middle way:
~~~pg
SELECT name, orders FROM t ORDER BY orders DESC FETCH FIRST 1 ROW WITH TIES;
~~~
## Plan the joins first
To reach product names from orders you need orders, order_items and products. Which table has the status? Which has the quantity? Answer that before you write.
## Common mistake
Counting rows when the question asks for units. One order line can hold 2 units, so use `SUM(qty)`.
=== sql 41 teach
## Two conditions on different rows
Who has both a paid and a cancelled order? One order has only one status, so `status = 'paid' AND status = 'cancelled'` is never true. The answer is spread over several rows.
The method: keep rows that match either one, group by customer, and check that both were found.
~~~sql
SELECT c.name
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status IN ('paid', 'cancelled')
GROUP BY c.id, c.name
HAVING COUNT(DISTINCT o.status) = 2;
~~~
These customers have at least one paid and at least one cancelled order.
## Why DISTINCT?
Aman has three paid orders and none cancelled. `COUNT(o.status)` gives 3. `COUNT(DISTINCT o.status)` gives 1, which is what we want to test.
## Other ways
- Two EXISTS, one for each condition. Very clear when there are only two.
- For three things, use `IN` with three values and `= 3`.
=== sql 42 teach
## "All of them" means "none missing"
SQL has no simple word for "every". Turn the sentence around. "He attended every class" is the same as "there is no class he missed".
So you need two NOT EXISTS. Build it from the inside:
1. Did this customer log in on this day?
2. Is there a day without such a login?
3. Keep customers for whom no such day exists.
Customers who logged in on both 1 March and 3 March:
~~~sql
WITH days AS (
  SELECT DISTINCT day FROM logins WHERE day IN ('2026-03-01', '2026-03-03')
)
SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM days d
  WHERE NOT EXISTS (
    SELECT 1 FROM logins l
    WHERE l.customer_id = c.id AND l.day = d.day
  )
);
~~~
## The counting way
Count how many different ones the customer has, and compare it with the total number: `HAVING COUNT(DISTINCT l.day) = (SELECT COUNT(*) FROM days)`. Many people find this easier.
## A detail to mention
If the list is empty, nothing is missing, so NOT EXISTS returns every customer.
=== sql 43 teach
## A percentage of groups
Sometimes you count things, then count the counts. Do it in two steps.
What percent of orders have two or more lines?
~~~sql
WITH t AS (
  SELECT order_id, COUNT(*) AS n
  FROM order_items
  GROUP BY order_id
)
SELECT SUM(CASE WHEN n >= 2 THEN 1 ELSE 0 END) AS many_lines,
  COUNT(*) AS all_orders,
  ROUND(100.0 * SUM(CASE WHEN n >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct
FROM t;
~~~
Step 1 has one row per order. Step 2 turns those rows into one answer.
## Percent of what?
The number under the line changes the answer completely. "Repeat buyers" could be a percent of all customers, or only of those who bought. Say your definition before you write the query. In a real job this avoids wrong reports.
## Common mistake
Trying to do it in one query with `COUNT(COUNT(*))`. Aggregates can't be inside each other like that.
=== sql 44 teach
## Putting results under each other
JOIN adds columns from the side. UNION adds rows below. Both queries need the same number of columns, with matching types. The names come from the first query.
~~~sql
SELECT name, price AS number FROM products WHERE price > 1500
UNION ALL
SELECT name, salary FROM employees WHERE salary > 150000;
~~~
## UNION or UNION ALL?
~~~sql
SELECT city FROM customers WHERE id <= 3
UNION
SELECT city FROM customers WHERE id <= 3;
~~~
UNION removed the repeats: six rows became two. That takes extra work. Use UNION ALL unless you need repeats removed.
## Adding a label
Write a fixed text as a column, so you know where each row came from: `SELECT name, 'product' AS kind`.
## Two relatives
INTERSECT keeps rows that are in both results. EXCEPT keeps rows of the first that are not in the second.
## Common mistake
ORDER BY in the first query. It belongs once, at the very end.
=== sql 45 teach
## Walking a tree
Meera manages Arjun, and Arjun manages Kabir. How many levels are there? You don't know, so you can't write a fixed number of joins. A recursive CTE repeats itself until it finds nothing new.
~~~sql
WITH RECURSIVE chain AS (
  SELECT id, name, manager_id FROM employees WHERE name = 'Kabir'
  UNION ALL
  SELECT m.id, m.name, m.manager_id
  FROM employees m
  JOIN chain c ON m.id = c.manager_id
)
SELECT name FROM chain;
~~~
## How it runs
1. The first part runs once. It finds Kabir.
2. The second part joins to the rows just found. It finds Arjun.
3. It runs again and finds Meera.
4. It runs again and finds nothing, so it stops.
This went up the tree. To go down, start at the top and turn the join around.
## Counting levels
Select `1 AS level` in the first part and `level + 1` in the second.
## Danger
If the data has a circle (A manages B, B manages A), it never ends. Stop it with a condition such as `level < 20`.
=== sql 46 teach
## Making rows from nothing
A recursive CTE can also count. Start with one value, add to it, and stop at a limit.
~~~sql
WITH RECURSIVE t AS (
  SELECT 2 AS n
  UNION ALL
  SELECT n * 2 FROM t WHERE n < 32
)
SELECT n FROM t;
~~~
The WHERE is the stop condition. The last row that passes `n < 32` is 16, and it makes 32.
## The PostgreSQL way
~~~pg
SELECT generate_series(2, 10, 2);           -- 2, 4, 6, 8, 10

SELECT d::date
FROM generate_series(DATE '2026-03-01', DATE '2026-03-07', INTERVAL '1 day') AS d;
~~~
## Why this is useful
A daily report has holes on days with no orders. Make every day first, then LEFT JOIN the orders. Now empty days show 0.
~~~pg
SELECT d::date AS day, COUNT(o.id) AS orders
FROM generate_series(DATE '2026-03-01', DATE '2026-03-07', INTERVAL '1 day') AS d
LEFT JOIN orders o ON o.order_date = d::date
GROUP BY d ORDER BY d;
~~~
## Common mistake
Forgetting the stop condition. The query then runs forever.
=== sql 47 teach
## Days in a row
Join the table to itself to find the next day. A two-day run means: there is a login `a`, and a login `b` by the same customer one day later.
The dates here are text like `2026-03-05`. Characters 9 and 10 are the day of the month, so we can turn them into a number.
~~~sql
SELECT a.customer_id, a.day AS first_day, b.day AS next_day
FROM logins a
JOIN logins b ON b.customer_id = a.customer_id
WHERE CAST(SUBSTR(CAST(b.day AS TEXT), 9, 2) AS INT)
    = CAST(SUBSTR(CAST(a.day AS TEXT), 9, 2) AS INT) + 1
ORDER BY a.customer_id, a.day;
~~~
For three days, join a third copy `c` that is two days after `a`.
## The PostgreSQL way
Real dates are much simpler, because you can add days to them. This also works across months.
~~~pg
SELECT DISTINCT a.customer_id
FROM logins a
JOIN logins b ON b.customer_id = a.customer_id AND b.day = a.day + 1;
~~~
## With LAG
You can also compare each day with the row before: `day - LAG(day) OVER (PARTITION BY customer_id ORDER BY day) = 1`.
## The limit of this method
Ten days in a row would need ten copies. Tomorrow's method handles any length.
=== sql 48 teach
## The trick: a number that stays the same
Write the days in order and number them. Then subtract the row number from the day.
~~~sql
SELECT customer_id,
  CAST(SUBSTR(CAST(day AS TEXT), 9, 2) AS INT) AS d,
  ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) AS n,
  CAST(SUBSTR(CAST(day AS TEXT), 9, 2) AS INT)
    - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) AS grp
FROM logins
WHERE customer_id = 1
ORDER BY day;
~~~
Days 1, 2, 3 all give 0. After the gap, day 5 gives 1. In a run, the day and the number both grow by 1, so the difference doesn't change. A gap changes it.
So `grp` is a name tag for each run. The runs are called islands, and the holes are gaps.
## The last step
Put this in a CTE and group by customer_id and grp. The count of each group is the length of the run.
## The PostgreSQL way
~~~pg
day - (ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day))::int AS grp
~~~
A date minus a number is a date, so `grp` is a date there. It works the same.
## In the interview
Draw the small table above on paper. Once they see `grp` stay the same, they know you understand.
=== sql 49 teach
## Stacking steps
Yesterday you got the length of every streak. For the longest one per customer, group once more. You can't write `MAX(COUNT(*))`, so each step gets its own CTE.
The same idea on orders: the busiest month of each customer.
~~~sql
WITH per_month AS (
  SELECT customer_id, SUBSTR(CAST(order_date AS TEXT), 1, 7) AS month, COUNT(*) AS n
  FROM orders
  GROUP BY customer_id, SUBSTR(CAST(order_date AS TEXT), 1, 7)
)
SELECT customer_id, MAX(n) AS most_in_a_month
FROM per_month
GROUP BY customer_id
ORDER BY customer_id;
~~~
## Say what each step returns
1. `x`: one row per login, with its group number.
2. `s`: one row per streak, with its length.
3. Final: one row per customer, with the longest.
If you can say this out loud, writing it is easy.
## How to debug a long query
Run only the first CTE with `SELECT * FROM x`. When it's right, add the next one. Never write four steps and run them all together for the first time.
=== sql 50 teach
## One row becomes many
Order 1 has two lines. After joining, its amount 2050 appears twice.
~~~sql
SELECT o.id, o.amount, i.product_id
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE o.id = 1;
~~~
SUM now gives 4100. Nothing looks broken, but the number is wrong. This is called fan-out, and it causes many wrong reports.
~~~sql
SELECT
  (SELECT SUM(amount) FROM orders) AS correct,
  (SELECT SUM(o.amount) FROM orders o JOIN order_items i ON i.order_id = o.id) AS too_big;
~~~
## How to avoid it
- You only need to test something in the other table: use EXISTS. It never adds rows.
- You need numbers from both tables: aggregate the "many" table first in a CTE, then join one row to one row.
## Why DISTINCT is not a fix
`SUM(DISTINCT amount)` also removes two different orders that have the same amount by chance.
=== sql 51 teach
## Checking stored values
An order stores its amount, and the same number can be calculated from its lines. If they differ, there is a bug somewhere.
Calculate a value from the lines first:
~~~sql
SELECT i.order_id, SUM(i.qty * p.price) AS calculated
FROM order_items i
JOIN products p ON p.id = i.product_id
WHERE i.order_id <= 3
GROUP BY i.order_id;
~~~
Then compare it with the stored one in HAVING, because the sum exists only after grouping. `<>` means not equal.
## Another check: rows that should not exist
Orders with no lines at all:
~~~sql
SELECT o.id
FROM orders o
WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = o.id);
~~~
Zero rows is good news here.
## Something to say in the interview
Product prices change. If you calculate old orders with today's prices, they won't match. Real shops save the price on each order line at the time of purchase.
=== sql 52 teach
## Which copy do you keep?
To remove duplicates you need a rule, for example "keep the oldest". Number the copies inside each group. Number 1 stays, and the others go.
One customer per city, the others marked:
~~~sql
SELECT id, city,
  ROW_NUMBER() OVER (PARTITION BY city ORDER BY id) AS n
FROM customers
ORDER BY city, id;
~~~
Every row with n above 1 is an extra copy.
## Then delete
~~~pg
BEGIN;
DELETE FROM customers WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS n
    FROM customers WHERE email IS NOT NULL
  ) x WHERE n > 1
);
-- look at the row count, then COMMIT or ROLLBACK
ROLLBACK;
~~~
In our data this DELETE fails, because the extra customer has orders. The foreign key protects them. First move those orders to the customer you keep.
## Afterwards
Add a UNIQUE constraint, or the duplicates will come back.
=== sql 53 teach
## The newest row of each group
This is the same pattern as "first order", but sorted the other way. Number the rows from newest to oldest and keep number 1.
The last login of each customer:
~~~sql
WITH r AS (
  SELECT customer_id, day,
    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day DESC) AS n
  FROM logins
)
SELECT customer_id, day
FROM r
WHERE n = 1;
~~~
Here `MAX(day)` would also work, because we only need the day itself. When you need another column of that row, such as the status, MAX is not enough.
## The PostgreSQL shortcut
~~~pg
SELECT DISTINCT ON (customer_id) customer_id, day
FROM logins
ORDER BY customer_id, day DESC;
~~~
DISTINCT ON keeps the first row for each customer. The ORDER BY must start with the same column. Only PostgreSQL has it, so say that in the interview.
## Common mistake
`SELECT customer_id, MAX(status)`. This gives the last status in the alphabet, not the newest one.
=== sql 54 teach
## A window that moves
ORDER BY in a window takes all rows from the start. With ROWS BETWEEN you choose exactly how many rows to include. This is the window frame.
The sum of this order and the one before:
~~~sql
SELECT id, amount,
  SUM(amount) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS last_two
FROM orders
WHERE id <= 5
ORDER BY id;
~~~
The first row has nothing before it, so it's just its own amount.
## Useful frames
- `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`: this row and six before it.
- `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING`: the neighbours on both sides.
- `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: from the start, a running total.
## Rows are not days
"6 PRECEDING" means six rows. If some days have no row, it covers more than a week. For a true 7-day average, fill the missing days first.
## Why companies like it
A moving average makes a jumpy daily chart smooth, so you can see the trend.
=== sql 55 teach
## Calculating with aggregates
An aggregate gives a number, so you can calculate with it like any other number.
Highest and lowest salary in each department, and the gap:
~~~sql
SELECT dept_id, MAX(salary) AS high, MIN(salary) AS low,
  MAX(salary) - MIN(salary) AS gap
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id
ORDER BY dept_id;
~~~
## A share inside each group
`SUM(salary)` is already the total of the group, so a share needs no subquery: a part divided by `SUM(...)`.
~~~sql
SELECT dept_id, ROUND(100.0 * MIN(salary) / SUM(salary), 1) AS lowest_share
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id
ORDER BY dept_id;
~~~
## Common mistakes
- Using the alias in the same SELECT: `MAX(salary) AS high, high - 5`. Aliases aren't ready yet. Repeat the expression or use a CTE.
- Forgetting `100.0`, so the decimals are lost.
=== sql 56 teach
## The middle value
The average moves a lot when one person earns very much. The median is the value in the middle of the sorted list, so one big salary hardly changes it.
- 5 values: the 3rd is the middle.
- 6 values: the average of the 3rd and 4th.
## Finding the middle positions
Number the sorted rows with ROW_NUMBER and put the count on each row with `COUNT(*) OVER ()`.
~~~sql
SELECT name, price,
  ROW_NUMBER() OVER (ORDER BY price) AS n,
  COUNT(*) OVER () AS c
FROM products
ORDER BY price;
~~~
With whole number division, `(c + 1) / 2` and `(c + 2) / 2` give the middle. For c = 6 they give 3 and 4. For c = 5 they give 3 and 3. So one formula works for both.
## The PostgreSQL way
~~~pg
SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY price) FROM products;
~~~
0.5 is the middle. With 0.95 you get p95, the number teams use to talk about slow requests.
## Common mistake
Forgetting to sort by the value itself. The middle of an unsorted list means nothing.
=== sql 57 teach
## Mark first, then count
Some reports need to know something about each row before counting. Here: "is this the customer's first?" ROW_NUMBER answers it, and number 1 means first.
Logins that were the customer's first, and the others:
~~~sql
WITH r AS (
  SELECT day, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) AS n
  FROM logins
)
SELECT day,
  SUM(CASE WHEN n = 1 THEN 1 ELSE 0 END) AS first_logins,
  SUM(CASE WHEN n > 1 THEN 1 ELSE 0 END) AS return_logins
FROM r
GROUP BY day
ORDER BY day
LIMIT 4;
~~~
## Where to filter
Think about what "first" means. The first order, or the first paid order? If you want the first paid order, filter `status = 'paid'` inside the CTE, before the numbering. If you filter afterwards, a cancelled order may have taken number 1.
## You already know every part
Numbering, CASE inside SUM, and grouping by month. Long queries are only these small parts in a row.
=== sql 58 teach
## Cohorts: following a group of people
A cohort is a group that started at the same time, such as everyone who joined in January. The question is: how many of them did something later?
Of the customers in each city, how many have ever logged in?
~~~sql
SELECT c.city, COUNT(*) AS people,
  SUM(CASE WHEN EXISTS (
    SELECT 1 FROM logins l WHERE l.customer_id = c.id
  ) THEN 1 ELSE 0 END) AS logged_in
FROM customers c
GROUP BY c.city
ORDER BY c.city;
~~~
## Why not a join?
Aman logged in four times. A join would make four rows for him, and `people` would be too big. EXISTS gives one yes or no for each customer.
With a LEFT JOIN you would need `COUNT(DISTINCT c.id)` and `COUNT(DISTINCT l.customer_id)`. That's also correct.
## Whose month?
Group by the month the customer joined, not the month of the order. Mixing them up is the usual mistake in cohort reports.
=== sql 59 teach
## Pairs inside the same group
"Customers who bought this also bought..." starts with pairs. Join a table to itself on the shared thing, here the order.
Pairs of customers who logged in on the same day:
~~~sql
SELECT a.customer_id AS a, b.customer_id AS b, COUNT(*) AS days
FROM logins a
JOIN logins b ON b.day = a.day AND a.customer_id < b.customer_id
GROUP BY a.customer_id, b.customer_id;
~~~
## Why `<` ?
- With no condition you get (1,1), (1,2), (2,1) and (2,2).
- With `<>` you still get (1,2) and (2,1), the same pair twice.
- With `<` you get only (1,2).
## Adding names
You need the names of both products, so join products twice with two aliases, once for each side.
## Size warning
An order with 100 lines makes 4950 pairs. On large data, first remove very rare products.
=== sql 60 teach
## A plan for big questions
Don't start typing. Start with a small plan.
1. What is one row of the result? Here, one city.
2. What do I need before that? One row per customer with their paid total.
3. Which rows must not be lost? Customers with no paid orders, so LEFT JOIN.
4. What needs a rank? The top customer in each city.
## Showing a name from the top row
You want the total of the group and also a name from one special row. Number the rows, then pick the name with CASE inside MAX. All other rows give NULL, and MAX ignores NULL.
~~~sql
WITH r AS (
  SELECT dept_id, name, salary,
    ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC, id) AS n
  FROM employees
  WHERE dept_id IS NOT NULL
)
SELECT dept_id, SUM(salary) AS total,
  MAX(CASE WHEN n = 1 THEN name END) AS top_person
FROM r
GROUP BY dept_id
ORDER BY dept_id;
~~~
## Run it piece by piece
Write the first CTE and run it. Check the rows against the Guide tables. Then add the next step.
From tomorrow you repeat older questions from memory. If one feels hard, open its lesson again.
