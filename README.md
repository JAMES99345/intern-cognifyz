# Task 5: REST API and Front-End Interaction

This folder contains a small Express REST API and a browser dashboard that calls the API with `fetch`.

## Run it

From the `task 5` folder:

```powershell
npm install
npm start
```

Then open [http://localhost:3005](http://localhost:3005). Keep the server running while using the dashboard. Bootstrap 5 and Bootstrap Icons are loaded from jsDelivr; the page and API are served from the same origin.

Do not open `public/index.html` directly with a `file://` URL. Browsers block the dashboard's API requests in that mode. If opened directly, the page now explains how to start the server and links to the correct local URL.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/ideas` | List all ideas |
| `GET` | `/api/ideas/:id` | Read one idea |
| `POST` | `/api/ideas` | Create an idea |
| `PUT` | `/api/ideas/:id` | Replace an idea |
| `DELETE` | `/api/ideas/:id` | Delete an idea |

Ideas contain `title`, `category`, `status`, and `description`. The API validates all submitted values and returns JSON errors for invalid input or missing IDs. The dashboard fetches and displays ideas, shows status totals, filters by status, and provides create, edit, and delete interactions. Its blue patterned background, motion effects, Bootstrap cards/grid, and Bootstrap Icons adapt for mobile; motion is reduced when the operating system requests reduced motion.

## Storage note

The server starts with three sample ideas and keeps changes in server memory only. Data resets when the server restarts; this task does not use a database or persistent storage.
