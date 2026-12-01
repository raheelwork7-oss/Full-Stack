# Backend

The Express API stores transactions in the database selected by `MONGODB_URI`. Customer records are stored in the `Users` database, in the `details` collection. Sign-in accounts are stored separately in the `Users` database, in the `user-info` collection; passwords are hashed before storage.

1. Copy `.env.example` to `.env`, set `MONGODB_URI` to your local MongoDB or Atlas connection string, and set `JWT_SECRET` to a private random secret of at least 32 characters.
2. From this folder, run `npm start`.
3. Run the frontend with `npm run dev` from `Frontend`. The UI uses `http://localhost:5000/api` by default; set `VITE_API_URL` in `Frontend/.env` to override it.

## Authentication API

- `POST /api/auth/signup` - create an account with `name`, `email`, and `password` (at least 8 characters)
- `POST /api/auth/login` - sign in with `email` and `password`
- `GET /api/auth/me` - return the signed-in account

Signup and login return a JWT with a one-day expiry. Send it as `Authorization: Bearer <token>` to access the account and dashboard APIs. All transaction and customer APIs require authentication.

## Transactions API

- `GET /api/transactions` - list transactions
- `POST /api/transactions` - create a transaction
- `PUT /api/transactions/:id` - update a transaction
- `DELETE /api/transactions/:id` - delete a transaction

Transaction fields: `name`, `email`, `product`, `date` (`YYYY-MM-DD`), `amount` (positive number), and `status` (`Completed`, `Pending`, or `Refunded`).

## Users API

- `GET /api/users` - list users
- `POST /api/users` - create a user
- `PUT /api/users/:id` - update a user
- `DELETE /api/users/:id` - delete a user

User fields: `name`, `email`, `phone`, and `address`.
