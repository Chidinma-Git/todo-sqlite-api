# Index proof: `idx_tasks_done`

`database/init.sql` creates `CREATE INDEX IF NOT EXISTS idx_tasks_done ON tasks (done);`, applied automatically the first time the `postgres` container initializes its volume.

## Method

The seeded table only has 3 rows, too small for the planner to ever prefer an index over a sequential scan. To make the difference observable, the `tasks` table was temporarily bulk-loaded with 300,000 extra rows (`done = true` for a random ~2%, i.e. ~6,000 matching rows), matching the query pattern already documented in this project (`SELECT * FROM tasks WHERE done = 1`). After capturing both plans, the demo rows were deleted (`DELETE ... WHERE title LIKE 'Demo task %'`) and the table was vacuumed back down to the original 3 seed tasks — only the index itself was kept.

```sql
INSERT INTO tasks (title, done)
SELECT 'Demo task ' || gen, (random() < 0.02)
FROM generate_series(1, 300000) AS gen;

ANALYZE tasks;
```

## Before — no index (sequential scan)

```sql
DROP INDEX IF EXISTS idx_tasks_done;
EXPLAIN ANALYZE SELECT * FROM tasks WHERE done = true;
```

```
 Seq Scan on tasks  (cost=0.00..4911.03 rows=6100 width=21) (actual time=0.013..18.953 rows=6023 loops=1)
   Filter: done
   Rows Removed by Filter: 293980
 Planning Time: 0.521 ms
 Execution Time: 19.190 ms
```

Postgres scans all 300,003 rows and filters out the 293,980 that don't match.

## After — with `idx_tasks_done`

```sql
CREATE INDEX idx_tasks_done ON tasks (done);
ANALYZE tasks;
EXPLAIN ANALYZE SELECT * FROM tasks WHERE done = true;
```

```
 Index Scan using idx_tasks_done on tasks  (cost=0.42..769.15 rows=6060 width=21) (actual time=0.022..2.428 rows=6023 loops=1)
   Index Cond: (done = true)
 Planning Time: 0.178 ms
 Execution Time: 2.690 ms
```

## Result

| Metric          | Before (seq scan) | After (index scan) |
| ---------------- | ------------------ | -------------------- |
| Plan             | Seq Scan            | Index Scan using `idx_tasks_done` |
| Planner cost      | 4911.03             | 769.15               |
| Execution time    | 19.190 ms            | 2.690 ms              |

The index turns this query from a full-table scan into a targeted index lookup — about **7x faster** at 300k rows, and the gap only widens as the table grows.
