# Mock Backend API

This backend is a mock Express API created from the SQL schema reference only. It does not connect to a real database; it uses in-memory sample objects instead.

## Install

```powershell
cd backend
npm install
```

## Run

```powershell
npm start
```

## Available endpoints

- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/workflow`
- `GET /api/audit-logs`
- `GET /api/submissions`
- `GET /api/submissions/:id`
- `POST /api/submissions`
- `GET /api/payments`
- `GET /api/payments/:id`
- `GET /api/forms`
- `GET /api/forms/:id`
- `POST /api/forms`
- `PUT /api/forms/:id`
- `DELETE /api/forms/:id`
- `GET /api/form-groups`
- `GET /api/form-groups/:id`
- `POST /api/form-groups`
- `PUT /api/form-groups/:id`
- `DELETE /api/form-groups/:id`
- `GET /api/templates`
- `GET /api/templates/:id`
- `POST /api/templates`
- `PUT /api/templates/:id`
- `DELETE /api/templates/:id`
- `GET /api/vendors`
- `GET /api/vendors/:id`
- `POST /api/vendors`
- `PUT /api/vendors/:id`
- `DELETE /api/vendors/:id`
- `GET /api/notifications`
- `GET /api/notifications/:id`
- `POST /api/notifications`
- `PUT /api/notifications/:id`
- `DELETE /api/notifications/:id`
- `GET /api/settings`
- `PUT /api/settings`
- `GET /api/businesses`
- `GET /api/documents`
- `POST /api/documents`
- `GET /api/users`
- `GET /api/users/:id`
- `POST /api/users`
- `GET /api/sessions`
- `GET /api/sessions/:id`
- `POST /api/sessions`

## Use in frontend

Fetch data from the frontend with:

```js
const response = await fetch("http://localhost:5000/api/dashboard");
const data = await response.json();
```

For forms:

```js
const response = await fetch("http://localhost:5000/api/forms");
const forms = await response.json();
```

For vendors:

```js
const response = await fetch("http://localhost:5000/api/vendors");
const vendors = await response.json();
```
