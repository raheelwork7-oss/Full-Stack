# Backend

The Express API stores transactions in the database selected by `MONGODB_URI`. User records are stored in the `Users` database, in the `details` collection.

1. Copy `.env.example` to `.env` and set `MONGODB_URI` to your local MongoDB or Atlas connection string.
2. From this folder, run `npm start`.
3. Run the frontend with `npm run dev` from `Frontend`. The UI uses `http://localhost:5000/api` by default; set `VITE_API_URL` in `Frontend/.env` to override it.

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
