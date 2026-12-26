export default `
# tables
tablex: users, one list about one kind of thing.
rowx: One line: everything about Noor.
columnx: The heading name. Everybody has one, always in this place.
primary: id, the number that belongs to one person only.
foreign: user_id. It holds the number of a user from the other table.
relation: The orders table. One user can have many lines here.
manytomany: orders_plants. A small table that only links two others.
schema: The box that says what each column holds and where it points.
datatype: total. This column only takes numbers.
nullx: null. Tom has no email, so the place is empty.
uniquex: email. No two people may have the same one.
indexx: index on user_id. Like the index of a book, it makes finding fast.
migration: 004_add_phone.sql, a small file that changes the tables.
seed: seed.sql, made up data to start with.
# query
sql: The whole block on the left. It is a question to the database.
selectq: SELECT *. Which columns you want. The star means all of them.
where: The WHERE line. It keeps only the rows that match.
joinq: The JOIN line. It adds facts from a second table.
groupby: The GROUP BY line. It puts rows with the same city together.
aggregate: SUM(total). It turns many rows into one number.
orderby: The ORDER BY line. It sorts the answer.
limit: The LIMIT line. It stops after a few rows.
result: The table on the right. This is the answer.
nplus1: The note 1 query instead of 6. Asking one by one is slow.
transaction: BEGIN ... COMMIT. Everything between them happens, or none of it.
fulltext: The note that it had to read all 5 rows.
# stores
relational: Tables with rows and columns.
document: Notes in curly brackets. Each one can look different.
keyvalue: Pairs: a name and what belongs to it.
objectstore: Whole files, such as photos.
vector: Words placed by meaning. Things that are alike sit close together.
searchindex: Words, made ready for fast searching.
timeseries: A line of numbers over time.
graphdb: Dots with links between them.
warehouse: Years of data, kept for reports.
nosql: The label that says this one does not use tables.
backup: The note Copied every night.
# pipeline
sourcex: The first box, Shop export. This is where the data comes from.
etl: The three boxes in the middle: take it out, tidy it, put it away.
extract: The Extract box.
transform: The Transform box.
clean: The crossed out "Tom" row. Its price was missing.
dedupe: The crossed out second "Mina". She was in there twice.
load: The Load box.
batch: The Once a night choice. Everything goes in one go.
streamingx: The One by one choice. Each row goes as soon as it comes.
schedule: The clock that says 02:00.
backfill: The Redo last 90 days button.
dashboardd: The Dashboard box, where people look at the numbers.
# changes
history: The list of files at the top. A tick means it has already run.
migration: The file with the commands that change the table.
defaultv: DEFAULT 0. Old rows get this value.
commitx: COMMIT. From here on the change is real.
down: The lines at the end that undo it.
dryrun: The Practice run button. It tests without changing anything.
maintenance: The Close the shop first switch.
lock: The word open, or locked. While locked, nobody else can write.
drift: vip. Someone added it by hand, so no file knows about it.
softdelete: The trash button. The row gets hidden and not really removed.
backfill: The Fill in old rows button.
restore: The Go back to it button. It brings back the saved copy.
# sheets
cellref: F2, the name of the box you are in: column F, row 2.
fbar: The long box at the top. It shows what is really in the cell.
formula: A number that was worked out, not typed.
range: Several boxes in a row, marked together.
absolute: The Unpin $C$8 button. The $ signs keep it from moving when copied.
fill: The tiny square in the corner of the cell. Drag it to copy downward.
named: 5%. This box has a name, so a formula can say rate.
lookup: A price found in another list.
sheeterr: #N/A. The formula could not find what it looked for.
condformat: The green box. It got its color because the number is high.
freeze: The top row. It stays while you scroll.
sheettab: The Orders and By day tabs at the bottom.
pivot: The summary table. It adds up the rows by day and by soup.
# stats
sampbias: The Only ask happy customers switch. It makes the answer wrong.
samplesize: The Deliveries counted slider.
distribution: The pile of dots. You see where most of them are.
outlier: The one dot far away from the others.
mean: The mark next to Average.
median: The mark next to Middle one.
sd: The wide bar next to Spread.
ci: The line with two ends next to Likely.
percentile: The mark next to 95% under.
correlation: The number near 1. The two things grow together.
trendline: The straight line through the dots.
truncated: The red 20. The chart does not start at zero, so the difference looks huge.
`
