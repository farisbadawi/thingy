export default {
  tables: `
tablex | Table | A grid of facts about one kind of thing: users, orders, plants. | Create a table called orders with id, user_id, total and created_at. | spreadsheet in the database; grid; list of records
rowx | Row (record) | One thing in the table: one user, one order. | Delete the test rows, but show me the list first. | record; one entry; line; single item
columnx | Column (field) | One fact kept about every row, such as the email. | Add a column for the phone number that may be empty. | field; one kind of info; heading in the table
primary | Primary key | The unique id of each row. | Use a UUID as the primary key instead of the email. | id; unique number; how you find the row; main id
foreign | Foreign key | A column that points at a row in another table. | Add a foreign key from orders to users, and block deleting users who have orders. | link to another table; user_id; points to; connects the tables
relation | One-to-many relationship | One user has many orders. Each order has one user. | Model this as a one-to-many relationship: one post, many comments. | connected tables; has many; belongs to; linked data
manytomany | Many-to-many relationship | Both sides can have several: posts have many tags, tags have many posts. | Add a join table for the many-to-many relationship between posts and tags. | many of both; tags on posts; join table; both ways
schema | Schema | The plan of all tables, columns and links. | Show me the schema before you write any queries. | database structure; plan of the tables; layout of the data; design of the database
datatype | Data type | What kind of value a column holds: text, number, date. | Change the data type of price from text to a decimal number. | kind of value; text or number; format of the column
nullx | Null | No value at all. It is not the same as 0 or empty text. | Do not allow null in the email column. | empty; nothing; missing; blank value
uniquex | Unique constraint | A rule that no two rows may share the same value. | Add a unique constraint on email so nobody can sign up twice. | no duplicates; only once; same email twice; already exists
indexx | Index | A lookup list that makes finding rows fast, like the one at the back of a book. | This query is slow. Add an index on user_id. | make search faster; slow query; speed up the database
migration | Migration | A script that changes the tables, saved with the code. | Write a migration that adds the phone column, and one that undoes it. | change the database; add a column; update the tables; database change script
seed | Seed data | Made up rows for testing. | Add seed data: 20 users with 3 orders each. | fake data; test data; sample data; dummy data
`,
  query: `
sql | SQL | The language for asking databases questions. | Write this in SQL for Postgres and explain each line. | database language; select stuff; code for the database
selectq | SELECT | Which columns you want back. | Select only name and total, not every column. | choose columns; get data; pick the fields; read
where | WHERE | Which rows you want. | Add a WHERE so only paid orders come back. | filter; only the ones that; condition; just the paid ones
joinq | JOIN | Combining rows from two tables that belong together. | Join orders with users so each order shows the customer's name. | combine tables; put two tables together; match them up
groupby | GROUP BY | Squashing rows into groups so you can count or add up each one. | Group by city and count the orders in each. | per city; total for each; count by; for every customer
aggregate | Aggregate | One number made from many rows: a count, sum or average. | Use an aggregate to get the average order value. | total; count; average; sum; how many
orderby | ORDER BY | Sorting the result. | Order by date, newest first. | sort; newest first; biggest first; put in order
limit | LIMIT | How many rows to return at most. | Limit the result to 20 rows and add pagination. | only the first ten; top 5; max rows; not all of them
result | Result set | The rows that come back. | Show me the first five rows of the result set. | the answer; output table; what it returned
nplus1 | N+1 query | Asking the database once for a list, then again for every item in it. | This page makes 101 queries. Fix the N+1 problem with a join. | too many queries; slow list; one query per row; hundreds of database calls
transaction | Transaction | Several changes that all happen, or none do. | Wrap the payment and the stock change in a transaction. | all or nothing; undo if it fails; half saved; money taken but no order
fulltext | Full table scan | The database reads every row because nothing helps it look things up. | This query does a full table scan. Which index would fix it? | reads everything; slow search; looks at all the rows
`,
  stores: `
relational | Relational database | Tables with links between them: Postgres, MySQL, SQLite. The safe default. | Use a relational database, Postgres, for users, orders and payments. | normal database; tables; sql database; postgres
document | Document database | Each record is a flexible JSON document: MongoDB, Firestore. | Would a document database suit forms where every form has different fields? | json database; mongodb; firebase; no fixed columns
keyvalue | Key-value store | A giant dictionary: give a key, get the value, very fast. | Keep sessions in a key-value store such as Redis, with a 7 day expiry. | redis; fast lookup; dictionary database; simple storage
objectstore | Object storage | Cheap space for files: photos, videos, PDFs. | Upload the photos to object storage and save only the address in the database. | file storage; s3; where images go; bucket; upload place
vector | Vector database | Finds things by meaning, by comparing long lists of numbers. | Store the embeddings in a vector database so we can search by meaning. | search by meaning; ai database; similar things; embeddings store
searchindex | Search index | Built for finding words in lots of text, even with typos. | Add a search index so people can find products with typos. | search engine; find text; elasticsearch; algolia
timeseries | Time series database | Built for numbers that arrive every second, such as sensor readings. | Store the temperature readings in a time series database. | sensor data; numbers over time; metrics store
graphdb | Graph database | Built for things connected in many ways, such as friends of friends. | Do we need a graph database for friend suggestions, or can Postgres do it? | connections; social network data; who knows who
warehouse | Data warehouse | A copy of all your data, arranged for big questions. | Send a nightly copy to the data warehouse for reports. | place for reports; big analysis; bigquery; snowflake
nosql | NoSQL | Any database that does not use linked tables. | Explain what we would lose if we chose NoSQL here. | not sql; no tables; mongo and such; flexible database
backup | Backup | A copy you can go back to when something goes wrong. | Set up a daily backup and test that we can restore it. | copy of the data; restore; saved version; in case it gets deleted
`,
  pipeline: `
sourcex | Data source | Where the data comes from: an app, a form, a sensor, a file. | List every data source this report depends on. | where it comes from; origin; input
etl | ETL | Extract, transform, load: take data out, clean it, put it somewhere useful. | Build a small ETL job from the shop's export to our database. | move data; clean and import; take it out and put it in
extract | Extract | Getting the data out of where it lives. | Extract yesterday's orders from the API, page by page. | pull it out; get the data; download it; export
transform | Transform | Changing the data into the shape you need. | Transform the dates into one format, in UTC. | clean up; convert; change the format; reshape
clean | Data cleaning | Fixing or removing rows that are wrong or missing something. | Clean the data: trim spaces, fix the country names, and report what you dropped. | messy data; fix the rows; bad rows; wrong values
dedupe | Deduplicate | Removing copies of the same thing. | Deduplicate the customers by email and keep the newest one. | remove duplicates; same person twice; doubles
load | Load | Putting the finished rows in their new home. | Load the rows in batches of 1,000. | import; put it in; insert; save it all
batch | Batch | Handling a whole pile at once, on a schedule. | Run it as a batch every night at 2. | all at once; once a day; pile; nightly job
streamingx | Stream processing | Handling each item the moment it arrives. | Do we need stream processing here, or is once an hour fine? | right away; as it comes in; live data; constant flow
schedule | Scheduler | The thing that starts the job at the right time, in the right order. | Set the scheduler to retry twice, then alert me. | timer; starts it every day; airflow; runs automatically
backfill | Backfill | Running it again for days in the past. | Backfill the last 90 days with the fixed rule. | fill in the old days; run it for the past; missing history
dashboardd | Dashboard | A page of charts people check. | Build a dashboard with three charts: orders, revenue and returns. | charts page; overview; report screen; numbers page
`,
}
