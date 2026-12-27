create table h2 as select * exclude(reportHtml) from read_csv_auto('Entries.csv');
create table h1 as select * from read_csv_auto('Prior.csv') where views>0;
create table history as
with a as (select kind,title,sum(views) prior_views from h1 group by all having count(*)=1)
select b.*,a.prior_views, b.views-a.prior_views delta,
round(100*(.45*least(1,b.views/b.peer_median/3)+.30*(1-percent_rank() over(partition by b.kind order by b.watched desc))+.25*case when a.prior_views is null then .5 else least(1,b.views/a.prior_views) end),1) opportunity
from h2 b left join a on a.title=b.title and a.kind=b.kind and b.entry=b.title;
copy (select * from history order by kind,place) to 'History.csv' (header);
copy (select country_name market,country_iso2 iso,category,coalesce(nullif(season_title,'N/A'),show_title) AS program,count(*) slots,countif(weekly_rank=1) wins,sum(11-weekly_rank) points,count(distinct week) week_count
from read_csv_auto('markets.tsv',delim='\t',nullstr='') where week between '2025-07-01' and '2025-12-31' group by all order by market,points desc,program) to 'Reach.csv' (header);
copy (select kind,count(*) titles,sum(views) plays,sum(watched) hours_total,sum(views) filter(place<=10)/sum(views) concentration, count(prior_views) linked,countif(views>=prior_views) at_or_above from history group by kind order by kind) to 'Mix.csv' (header);


