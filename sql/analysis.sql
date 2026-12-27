-- DuckDB. Run from the Netflix folder after converting the two worksheets.
create temp table clean as
select kind, trim(title) title, availability, try_cast(released as date) premiere,
try_cast(hours as bigint) watched, runtime, try_cast(plays as bigint) AS views
from read_csv('source.csv',all_varchar=true)
where try_cast(hours as bigint)>0;
create temp table ranked as
with titles as (
select *,case when premiere is null then 'Undated' when premiere >= date '2025-07-01' then 'H2 releases' else 'Earlier' end cohort,
row_number() over(partition by kind order by views desc,watched desc,title) place,
row_number() over(partition by kind order by watched desc,views desc,title) time_rank
from clean where views>0 and title not in ('Other Movies','Other Shows'))
select *,median(views) over(partition by kind,cohort) peer_median,
sum(views) over(partition by kind) format_views,
sum(watched) over(partition by kind) format_hours
from titles;
copy (select * from ranked order by kind,place) to 'Titles.csv' (header);
copy (select kind,cohort,count(*) entries,sum(views) AS views,sum(watched) as hrs,median(views) typical_views,
sum(views) filter(place<=10) top_ten_views from ranked group by grouping sets ((kind,cohort),(kind)) order by 1,2) to 'Cohorts.csv' (header);
copy (select kind, sum(watched) total_hours,sum(watched) filter(title in ('Other Movies','Other Shows')) other_hours from clean group by kind) to 'Hours.csv' (header);


copy (
with board as (
select *,median(views) over(partition by kind) as top_median,
sum(views) over(partition by kind) as top_views,
sum(watched) over(partition by kind) as top_hours,
lag(views) over(partition by kind order by place) as ahead
from ranked where place<=10)
select *,views/top_views as view_mix,watched/top_hours as hour_mix,
views/top_median as index10 from board order by kind,place
) to 'Board.csv' (header);
-- Compare the preselected top ten by format. Each pair appears once per side order.
copy (
with pool as (
 select *,row_number() over(order by kind,place)-1 slot from ranked where place<=10)
select a.slot lhs,b.slot rhs,a.title title_a,b.title title_b,
a.views-b.views view_delta,a.watched-b.watched hour_delta,
greatest(a.views,b.views)/least(a.views,b.views)-1 view_lead,
greatest(a.watched,b.watched)/least(a.watched,b.watched)-1 hour_lead
from pool a cross join pool b order by lhs,rhs
) to 'Pairs.csv' (header);
