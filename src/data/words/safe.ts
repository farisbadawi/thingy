export default {
  login: `
authn | Authentication | Proving who you are. | Add authentication with email and password, using a well known library. | log in; sign in; who are you; login system; auth
password | Password hashing | Storing a scrambled version of the password that cannot be turned back. | Store passwords with argon2 or bcrypt hashing. Never store the password itself. | save the password safely; encrypt the password; scrambled password
twofactor | Two-factor authentication (2FA) | Asking for a second proof, such as a code from your phone. | Add two-factor authentication with an authenticator app. | code on my phone; second step; text me a code; 2fa; six digits
oauth | Sign in with Google (OAuth) | Letting another company confirm who you are, without sharing your password. | Add OAuth sign in with Google and GitHub. | google login; continue with google; login with facebook; social login
magiclink | Magic link | A one time link in your email that signs you in. | Let people sign in with a magic link that expires in 15 minutes. | email me a link; login without password; link in the email
passkey | Passkey | Signing in with your face, finger or device instead of a password. | Offer a passkey after the first sign in. | face id login; fingerprint login; no password; touch id
sso | Single sign-on (SSO) | One work account that opens every company tool. | Business customers are asking for SSO. What would it take? | company login; one login for everything; okta; work account
session | Session | The server remembering that you are signed in. | End every session when someone changes their password. | stay logged in; still signed in; logged out; remember me
jwt | Token (JWT) | A signed note your app shows with every request to prove who you are. | Keep the JWT short lived, 15 minutes, and refresh it quietly. | login token; long random text; access token; proof
expiry | Expiry | When a session or link stops working. | Set the session expiry to 30 days of not being used. | times out; logs me out; stops working; expired link
captcha | CAPTCHA | A test that keeps robots out. | Add a CAPTCHA only after three failed attempts. | i am not a robot; click the traffic lights; bot check
resetflow | Password reset flow | The steps for someone who forgot their password. | Build the password reset flow, and give the same message whether or not the email exists. | forgot password; new password; reset email
`,
  permissions: `
authz | Authorization | Deciding what a signed in person may do. | Check authorization on the server for every action, not just by hiding the button. | allowed or not; access; can they do it; permission check
role | Role | A named job with a set of abilities: owner, editor, viewer. | Add three roles: owner, editor and viewer. | type of user; admin or user; user level; kind of account
permission | Permission | One single thing somebody may do, such as "delete files". | Add a separate permission for exporting data. | right to do it; allowed to delete; access to
rbac | Role-based access control (RBAC) | Giving abilities to roles, and roles to people. | Set up role-based access control with a table of roles and permissions. | permissions by role; access rules; user groups; who can do what
admin | Admin | The role that can do nearly everything. | Build an admin page that only admins can open. | super user; boss account; full access; manager
least | Least privilege | Giving each person or program only what it needs, nothing more. | Apply least privilege: this key only needs to read. | only what they need; too much access; minimum access
denied | 403 Forbidden | "I know who you are, and you may not do this." | Return 403 when a viewer tries to delete. Use 401 when nobody is signed in. | access denied; not allowed; forbidden; no permission
ownership | Ownership check | Making sure the thing you are changing is yours. | Add an ownership check: changing the id in the link must not open someone else's order. | can see other people's stuff; change the id in the url; not your order
rls | Row level security (RLS) | The database itself hides rows that are not yours. | Turn on row level security so each user can only read their own rows. | supabase rules; hide other people's data; only see my rows
tenant | Tenant | One customer company inside an app that many companies share. | Every query must filter by tenant, so companies never see each other's data. | each company; workspace; organization; separate customers
audit | Audit log | A list of who did what, and when. | Keep an audit log of every change to permissions. | who did it; history of actions; activity log; track changes
invite | Invitation | A link that lets someone join with a role already chosen. | Let owners send an invitation by email that expires after 7 days. | add a teammate; join link; invite people
`,
  attacks: `
xss | Cross-site scripting (XSS) | Someone gets their own code to run on your page. | Check every place that shows user text for cross-site scripting. | code in the comments; script injection; hacked page; runs someone else's code
sqli | SQL injection | Typing database commands into a form so the database obeys them. | Make this safe against SQL injection. | typing code in the login; database hack; drop table; ' or 1=1
csrf | Cross-site request forgery (CSRF) | Another site makes your browser press a button here while you are signed in. | Add CSRF protection to every form that changes something. | clicks for me; fake request from another site; tricks my browser
brute | Brute force | Trying thousands of passwords until one works. | Slow down brute force attempts: lock the account for a minute after five tries. | guessing passwords; trying everything; password guessing robot
leak | Leaked secret | A key or password that ended up where others can see it. | I pushed a key to GitHub. Treat it as a leaked secret and tell me how to replace it. | key in the code; pushed my password; api key on github; exposed key
phishing | Phishing | A fake page or email that steals a password. | Our users get phishing emails. What can we change on the login page to help? | fake email; fake login page; scam link
ddos | DDoS | Flooding a site with so much traffic that nobody else gets in. | Put the site behind a service that absorbs DDoS attacks. | too much fake traffic; attack that crashes the site; flood
sanitize | Sanitize | Making text harmless before you show or store it. | Sanitize the comment before you show it as HTML. | clean the input; make it safe; remove the code; escape
prepared | Parameterized query | Sending the command and the user's text separately, so text can never become a command. | Use parameterized queries everywhere. Never glue user text into SQL. | safe query; question marks in sql; do not put it in the string
csrftoken | CSRF token | A secret in your form that other sites cannot know. | Add a CSRF token to the form and check it on the server. | hidden secret in the form; token for forms
encryption | Encryption | Scrambling data so only someone with the key can read it. | Use encryption for the ID scans, both stored and on the way. | scramble it; lock the data; unreadable; secure
cors | CORS | The browser rule about which other sites may call your API. | I get a CORS error. Allow only our own domain, not every site. | blocked by cors policy; cross origin error; no access control allow origin
vulnerability | Vulnerability | A weak spot someone could use. | Run a check for known vulnerabilities in our packages. | security hole; weak spot; not safe; security problem
`,
}
