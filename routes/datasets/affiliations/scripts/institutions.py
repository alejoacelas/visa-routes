"""Build institutions.csv: small US non-university institutions in OpenAlex.

Source: OpenAlex public snapshot (parquet, s3://openalex, anonymous, free).
Rule: country_code US; type in nonprofit/company/facility/archive/other;
works in 2018-2025 (summed from counts_by_year) between 1 and 499;
no ancestor in the lineage of type education, healthcare or government
(those are departments or labs of a university, hospital or agency).
Usage: uv run --with duckdb python -I scripts/institutions.py <outdir>
"""
import sys
import duckdb

out = sys.argv[1]
con = duckdb.connect()
con.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='us-east-1';")
con.execute(f"""
CREATE TABLE inst AS
SELECT id, ror, display_name, type, country_code, lineage, status, geo.city AS city,
       works_count,
       (SELECT coalesce(sum(c.works_count), 0) FROM unnest(counts_by_year) AS t(c)
         WHERE c.year BETWEEN 2018 AND 2025) AS works_2018_2025,
       (SELECT min(c.year) FROM unnest(counts_by_year) AS t(c)) AS cby_min_year
FROM read_parquet('s3://openalex/data/parquet/institutions/**/*.parquet')
""")
con.execute(f"COPY inst TO '{out}/raw/institutions-all.parquet' (FORMAT parquet)")
print(con.execute("SELECT status, count(*) FROM inst GROUP BY 1").fetchall())
print(con.execute("SELECT min(cby_min_year), max(cby_min_year) FROM inst").fetchall())
con.execute("""
CREATE TABLE small AS
WITH anc AS (
  SELECT i.id, max(CASE WHEN p.type IN ('education','healthcare','government') THEN 1 ELSE 0 END) AS big_parent,
         string_agg(CASE WHEN p.type IN ('education','healthcare','government') THEN p.display_name END, '; ') AS parent_names
  FROM inst i, unnest(i.lineage) AS l(pid) JOIN inst p ON p.id = l.pid AND p.id <> i.id
  GROUP BY i.id)
SELECT i.*, coalesce(a.big_parent, 0) AS big_parent, a.parent_names
FROM inst i LEFT JOIN anc a USING (id)
WHERE i.country_code = 'US'
  AND i.type IN ('nonprofit','company','facility','archive','other')
""")
print("US candidate types:", con.execute("SELECT type, count(*), sum(CASE WHEN works_2018_2025 BETWEEN 1 AND 499 THEN 1 ELSE 0 END), sum(big_parent) FROM small GROUP BY 1").fetchall())
con.execute(f"""
COPY (SELECT replace(id,'https://openalex.org/','') AS openalex_id, ror, display_name AS name, type, city,
             works_2018_2025, works_count AS works_all_years
      FROM small
      WHERE works_2018_2025 BETWEEN 1 AND 499 AND big_parent = 0
        AND coalesce(status,'active') <> 'withdrawn'
      ORDER BY works_2018_2025 DESC)
TO '{out}/institutions.csv' (HEADER, DELIMITER ',')
""")
print(con.execute(f"SELECT count(*), sum(works_2018_2025) FROM read_csv_auto('{out}/institutions.csv')").fetchall())
