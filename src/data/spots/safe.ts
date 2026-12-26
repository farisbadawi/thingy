export default `
# login
authn: The whole Sign in box. It checks who you are.
password: The long scrambled text. The server keeps this and never your password.
twofactor: The box that asks for the 6 digits from your phone.
oauth: The Google button.
magiclink: The Email link button.
passkey: The Passkey button. Your face or finger is enough.
sso: The Work button. One sign in for all apps of your company.
session: session: 8f2a91. It is how the site still knows you on the next page.
jwt: The long code in three parts. It carries who you are.
expiry: ends in 15 min.
captcha: The I am not a robot box.
resetflow: The Forgot password? link.
# permissions
authz: The box with the shield. It checks what you are allowed to do.
role: The Owner, Editor and Viewer buttons.
permission: One line: may Tom edit files or not?
rbac: The whole list. It changes with the role you pick.
admin: The note that owners can do everything.
least: Invite people is off. Tom does not need it for his work.
denied: The 403 message. The server knows Tom, and still says no.
ownership: Acme plan. Tom may see it because it belongs to his company.
rls: The Hide other companies switch. The database itself hides the rest.
tenant: Acme Garden, one company using the app.
audit: The line saying who changed what, and when.
invite: The Invite button.
# attacks
xss: A comment with code in it. The page runs that code.
sqli: Odd text typed into a box. The database takes it as a command.
csrf: Another site presses a button here in your name.
brute: Someone tries thousands of passwords.
leak: A secret key that everybody can read in the code.
phishing: A fake page that looks like the real one.
ddos: So many visits at once that the page falls over.
sanitize: The switch that takes the code out of the comment.
prepared: The switch that keeps typed text apart from the command.
csrftoken: The switch that adds a secret only the real page knows.
encryption: The switch that keeps the key out of the code.
cors: The address fern.shop. The browser checks which site is asking.
vulnerability: The line of code at the bottom. This is the weak spot.
# secrets
plaint: The message as you typed it. Everybody can read it.
encryptx: The Lock button.
ciphert: The scrambled text. Without the key it means nothing.
seckey: The line key 1. It locks and unlocks.
rotation: The New key button.
managerx: The box where the key is kept safe.
publick: Ben's public key. He gives it to everybody.
privatek: Ben's private key. He gives it to nobody.
hashx: The code made from the message. You cannot turn it back.
salt: The words no salt. Salt is something random added first.
signature: The code that proves who wrote the message.
intransit: The Lock the trip switch. It protects the message on its way.
atrest: The Lock the disk switch. It protects the saved copy.
e2ee: The Lock end to end switch. Not even the company can read it.
# privacy
cookiebar: The box that asks about cookies.
consent: The line with your answer. None yet means no.
necessary: The Cart cookie line. The shop does not work without it.
trackerx: AdTrail and Statly, other companies that want to follow you.
pii: The lines with name, email and address.
minimize: The Stop asking link. The shop does not need your birthday.
retentionx: The Kept for box.
policy: The page that says what they store and why.
exportd: The Download my data button.
erasure: The Delete my account button.
anonymize: The order after the name was taken off.
breach: The Steal it button. It shows what a thief would get.
gdpr: The word GDPR in the text. It is the privacy law in Europe.
# bots
botx: Form filler. It is a program and not a person.
stuffing: The visitor who tries 900 stolen logins.
scraping: The visitor who copies 5,000 pages in a minute.
waf: The Firewall button.
ratelim: The Rate limiting button.
honeypot: The Honeypot field button. Only programs fill in a box you cannot see.
captchab: The CAPTCHA button.
allow: The Allowlist button. These always get in.
blocklist: The Blocklist button. These never get in.
fingerprint: The Fingerprinting button.
banx: The Ban button.
spamfilter: The Spam filter button.
falsepos: A real visitor who got stopped by mistake.
robotsx: The robots.txt button. A polite note that only polite programs follow.
`
