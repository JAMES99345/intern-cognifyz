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

## Publish it

This project includes two deployment options:

### GitHub Pages preview

The workflow at `.github/workflows/task5-pages.yml` publishes `task 5/public` whenever Task 5 changes on the `main` or `master` branch. In the GitHub repository, open **Settings → Pages**, choose **GitHub Actions** as the build and deployment source, then push the repository. The workflow publishes a shareable preview at `https://<owner>.github.io/<repository>/`.

GitHub Pages only hosts static files and cannot run Express. The Pages version provides the same dashboard interactions using browser storage: visitors can create, edit, filter, and delete their own preview ideas. Those changes stay in that visitor's browser and are not shared with other visitors.

To try the static preview locally, start the app and open `http://localhost:3005/?preview=github-pages`. Remove the query string to return to the live Express API.

### Full Express app on Render

The repository-root `render.yaml` is a Render Blueprint for the live Express service. In Render, create a **New → Blueprint** from the GitHub repository and deploy the `cognifyz-task-5` service. Render will install the Task 5 dependencies, start the Express server, and check `/healthz`. The resulting `https://<service>.onrender.com` URL serves the dashboard and REST API together.

The Express API currently keeps data in server memory. Changes are shared by users of the live service but reset whenever the service restarts or redeploys. This demo does not include durable storage.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/ideas` | List all ideas |
| `GET` | `/api/ideas/:id` | Read one idea |
| `POST` | `/api/ideas` | Create an idea |
| `PUT` | `/api/ideas/:id` | Replace an idea |
| `DELETE` | `/api/ideas/:id` | Delete an idea |

Ideas contain `title`, `category`, `status`, and `description`. The API validates all submitted values and returns JSON errors for invalid input or missing IDs. The dashboard fetches and displays ideas, shows status totals, filters by status, and provides create, edit, and delete interactions. Its blue patterned background, motion effects, Bootstrap cards/grid, and Bootstrap Icons adapt for mobile; motion is reduced when the operating system requests reduced motion.

`GET /healthz` returns a simple service-health response for Render.

## Storage note

The server starts with three sample ideas and keeps changes in server memory only. Data resets when the server restarts; this task does not use a database or persistent storage.
