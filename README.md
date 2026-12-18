# BlogSphere frontend

React 19 and Vite frontend for the BlogSphere internship project. The visual design uses ivory, forest green, and sage.

## Run locally

Clone this repository beside [blogsphere-api](https://github.com/shahisrail/blogsphere-api). Start the Laravel API on `http://127.0.0.1:8000`, then:

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` and `/storage` to Laravel. To build:

```bash
npm run build
```

The frontend includes a rich text editor, reader pages, writer and admin dashboards, profile tools, reading lists, charts, and responsive light/dark themes. The backend is required for normal operation. `.env.demo` enables a separate local preview with sample data.

Swagger API documentation is served by the backend at `http://127.0.0.1:8000/docs/`. After API changes, run `npm run docs:sync` and `npm run docs:validate` with the repositories side by side.
