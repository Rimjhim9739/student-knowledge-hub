# Student Knowledge Hub

## Connect MongoDB Atlas

1. Create a free cluster in MongoDB Atlas.
2. In **Database Access**, create a database user and save its password.
3. In **Network Access**, allow your current IP address.
4. Select **Connect → Drivers**, choose Node.js, and copy the connection string.
5. Copy `.env.example` to `.env`. Replace the username, password, and cluster host in `MONGODB_URI`; keep `studentKnowledgeHub` as the database name. URL-encode special characters in the password.
6. Set `JWT_SECRET` to a long, random value. Never share or commit `.env`.
7. Restart the app with `npm run dev`.
8. Check `http://localhost:3001/api/health`. `database` should be `connected`.

The development server uses API port `3001` so an existing service on port `3000` does not prevent startup. To choose another development API port, set `DEV_API_PORT` in `.env`; the frontend proxy uses the same value. `npm start` continues to use `PORT` or defaults to `3000`.

When Atlas is connected, open **MongoDB Compass**, connect with the same URI, and select the `studentKnowledgeHub` database. The app stores notes in `notes`, questions and their answers in `questions`, registered users in `students`, admin accounts in `admins`, and note comments in `comments`. The server creates starter notes and questions in an empty database.

If the health endpoint reports `fallback`, the Atlas connection is not active. Check the URI, database username/password, and Atlas IP access list. Fallback data is held in server memory and does not persist when the server restarts.

## Admin access

1. Set `JWT_SECRET` to a long, random value so admin sessions remain valid across server restarts.
2. Open `/admin`. On first use, create the admin account with a name, email, and password of your choice (at least 8 characters).
3. After the first admin account is created, the page only allows admin sign-in. Admin credentials are stored as password hashes in MongoDB.
4. To give a teammate their own admin login, sign in at `/admin` and use the **Team access** form on the dashboard. Choose an initial password and share it privately; each admin can then sign in with their own email and password.

The admin dashboard can add, edit, and remove notes and questions. These management endpoints require a server-issued admin token; signing in as a student does not grant access. Students can still submit notes and questions and participate in likes, answers, and comments.

Student accounts can be created from the account page and can sign in later using their email and password. The browser remembers the most recently used name and email, but never the password. If MongoDB is unavailable, accounts are held in server memory and are lost when the server restarts.
