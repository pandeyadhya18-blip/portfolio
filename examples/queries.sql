-- Run against the cleaned synthetic records table in the Data Lab.
SELECT category, SUM(amount) AS value
FROM records
GROUP BY category
ORDER BY value DESC;

SELECT category, COUNT(*) AS value
FROM records
GROUP BY category
ORDER BY value DESC;

SELECT category, ROUND(AVG(amount), 1) AS value
FROM records
GROUP BY category
ORDER BY value DESC;
