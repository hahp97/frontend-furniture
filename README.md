# Phiro catalog

Explore 10,000 design assets, rotate a product through 36 views, and track or cancel processing jobs. The frontend lives in `frontend/`. Docker Compose can run both the production frontend and the supplied FastAPI backend.

## 1. Prepare the local environment

Start Docker with Docker Compose v2 or later. Install Node.js 24 LTS with npm for frontend development or automated tests. Docker provides Node.js when running the production frontend in a container. Python 3.12 and uv are needed only for the backend test suite. The commands below assume a terminal opened at the repository root, the folder containing `docker-compose.yml` and `frontend/`.

1. Check your tools.

   ```sh
   docker compose version
   docker info
   ```

2. Download `assets.zip` from the [supplied image library](https://drive.google.com/drive/folders/1-ndtBh9LZIKL2LDPncBwklS6FVm91qzO). Extract it at the repository root. Confirm that `assets/manifest.json` exists and that `assets/frames/1/` contains 36 PNG files. Docker mounts this directory when the API starts.

3. For frontend development or tests on the host, install dependencies from the lockfile. Skip this step for a Docker-only launch.

   ```sh
   cd frontend
   npm ci
   cd ..
   ```

## 2. Start the application

### Run the full stack with Docker

From the repository root, build and start both services. Compose waits for the API to load the image library and for the web server to respond.

```sh
docker compose --profile web up --build --wait
docker compose --profile web ps
curl -fsS http://localhost:8000/health
```

Expect both services to report `healthy` and the API to report `assets_loaded: 10000`. Open [Catalog](http://localhost:3000/catalog) and select a card to verify that the browser can load product images. For startup errors, run `docker compose --profile web logs frontend api`.

If port 3000 is occupied by the development server, use `FRONTEND_PORT=3002 docker compose --profile web up --build --wait` and open [Catalog on port 3002](http://localhost:3002/catalog). To test from a phone, set `NEXT_PUBLIC_API_URL` and `SITE_URL` in the repository root's `.env` to the computer's LAN URLs (for example, `http://192.168.1.20:8000` and `http://192.168.1.20:3000`). Rebuild with the same Compose command after changing these values. The API URL is embedded in the browser bundle during the build.

### Run the development server with a Docker API

From the repository root, start the API in the background and wait for its health check.

```sh
docker compose up --build --wait
curl -fsS http://localhost:8000/health
```

The expected response is `{"status":"ok","assets_loaded":10000}`. If startup fails, run `docker compose logs api` and check the extracted asset paths from step 1. The running API also provides [interactive API documentation](http://localhost:8000/docs).

In the same terminal, start the frontend and leave it running.

```sh
cd frontend
npm run dev
```

Open [Home](http://localhost:3000), [Catalog](http://localhost:3000/catalog) or [Jobs](http://localhost:3000/jobs). The defaults work without creating an environment file. To test from a phone on the same Wi-Fi, copy `frontend/.env.example` to `frontend/.env.local`, set `NEXT_PUBLIC_API_URL=http://<computer-LAN-IP>:8000`, restart the frontend and open `http://<computer-LAN-IP>:3000` on the phone.

## 3. Run the automated tests

Open a **second terminal at the repository root**. Install Chromium once, then run both frontend suites.

```sh
cd frontend
npx playwright install chromium
npm test
npm run lint
npm run typecheck
```

| Command | What it checks |
| --- | --- |
| `npm run test:unit` | Jest checks card details and navigation, loading placeholders and filter changes. |
| `npm run test:e2e` | Playwright checks catalog scrolling and search, responsive card alignment, the 360° viewer, job creation and cancellation, and Home and editorial navigation. |
| `npm test` | Runs Jest first, then Playwright. A successful run ends with both suites passing and exit code 0. |

Playwright starts a separate frontend on port **3101** and stops it when the suite finishes. Its API and image responses use fixtures, so the automated frontend tests can also run with the local API and main frontend stopped. For a production build check, run `npm run build` in `frontend/`. To serve that build, stop the development server with **Ctrl+C**, then run `npm start` from `frontend/` and open the same local URL.

To test the supplied backend, run the following in a terminal **at the repository root**. uv uses the locked Python dependencies.

```sh
uv run --frozen pytest
```

Known fixture mismatch: with the supplied image archive, `tests/test_data.py::test_real_library` expects 200×200 thumbnails, while the manifest reports 500×500. This assertion can fail even when the running API reports all 10,000 assets.

## 4. Verify the running application

Use the local app from step 2 for these checks against the real backend.

| Step | Expected result |
| --- | --- |
| Open Home and choose **View all**. At 1440×900, inspect the catalog, then scroll near the end of the list. | At least ten cards are visible initially. The next batch appears below the existing cards as you scroll. |
| Enter part of a product name, choose a project or status, then clear the filters and search. Repeat at tablet and mobile widths using **Filters**. | The grid updates after typing pauses. Results follow the selected fields. The cards fit the viewport and the status and action align within each row. |
| Open a product. Drag across its image, or focus the viewer and use the left and right arrow keys. Zoom in, then choose **Reset view**. | The viewer cycles through the 36 supplied frames at a fixed camera elevation. Reset restores the initial view. On a touchscreen, swiping outside the image scrolls the page. |
| Select **Create job**. After the **Job created** notification appears, create a second job and choose **View jobs**. | The create button is disabled while each submission is pending. Jobs show their status and percentage as work progresses. |
| Select **Cancel job** on one active job and let the other finish. Reload Jobs in the same tab. | A **Job cancelled** notification confirms the cancellation. Both **Cancelled** and **Completed** entries remain visible after the reload. |

## 5. Shut down and restart

1. If running Next.js in a terminal, press **Ctrl+C** there.
2. From the **repository root**, stop the Compose services and verify shutdown.

   ```sh
   docker compose --profile web down
   docker compose --profile web ps
   ```

   The service list should be empty. The downloaded assets and installed frontend dependencies stay on disk.
3. For the next session, repeat **2. Start the application**. Repeat `npm ci` if the frontend lockfile changes.

## Implementation

- Next.js App Router serves Home, the catalog, product viewer, jobs, Studio and Materials pages. Studio and Materials are static editorial pages with their own metadata. Set `SITE_URL` to the frontend origin before building to generate absolute canonical and sitemap URLs. The features live under `frontend/src/features/`. Shared shadcn/ui components live in `src/components/ui/`. Inter Tight is self-hosted with the frontend.
- Home displays eight randomly selected catalog assets and links to the full catalog. Its hero image is preloaded. Selection thumbnails are lazy-loaded and reserve their space while loading.
- The catalog initially loads 30 assets. As the end of the grid approaches, it appends the next batch from `GET /api/assets` using the server’s opaque `next_cursor`. A null cursor ends the list. The Load more products button also supports keyboard navigation. Search and filters are reflected in the URL.
- TanStack Query keeps the loaded batches together for each debounced search term and filter combination, and handles product frames and job mutations. Axios is configured once in `src/lib/api.ts` with the API base URL and a response interceptor that normalizes backend errors and reads the rate-limit retry delay.
- The viewer uses @use-gesture/react for dragging and pinching, and React Spring for zoom and pan transitions. It supports keyboard controls and reduced motion. It loads the first frame and then preloads adjacent frames in both directions. The frame endpoint accepts direct product links. The detail page reuses cached catalog metadata when available. On direct visits it searches for the numeric name suffix produced by the mock backend and checks the returned asset ID before displaying metadata.
- Creating a job shows a Sonner notification after HTTP 202. Each active row listens for named SSE status events. Terminal rows retain their final snapshots even after the server expires them. The job list survives a reload in the same tab through session storage.
- The provided fixture library maps catalog assets to the supplied frame set. Art in a catalog thumbnail can therefore differ from the object in the viewer.
- The original backend reference is available in [the API README](README_en.md).

## Attribution

I used OpenAI Codex to help plan the application, design the interface, write code and tests, and prepare the documentation.

I adapted the visual theme from my previous work for this catalog, adjusting the colors, typography, and spacing. Furniture catalog references informed the layout. The interface uses shadcn/ui components and Tailwind CSS. The dependencies are listed in [frontend/package.json](frontend/package.json).

Phiro provided the mock backend and downloadable image library. The living room photograph on Home is from [Unsplash](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0). The studio feature uses a [living room render by Prydumano Design](https://unsplash.com/photos/vIbxvHj9m9g).
