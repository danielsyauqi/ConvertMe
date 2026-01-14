
## Tech stack (recommended)

**Desktop framework**

* **Tauri v2** (Rust backend + Web UI frontend)

**Frontend (UI)**

* **React + TypeScript + Vite**
* Tailwind CSS (optional, for faster UI styling)

**Backend (local core)**

* **Rust (Tauri commands)**
* **Tokio** (async jobs & process handling)
* **Serde** (JSON config: converter registry, presets)

**Conversion engines (run locally)**

* **FFmpeg (required)**: mp4→mp3, video/audio conversions       
* Optional add-ons:

  * **Poppler**: PDF → images
  * **ImageMagick** or **Pillow**: image conversions + JPG/PNG → PDF
  * **LibreOffice headless (optional)**: docx/pptx/xlsx → PDF (big)

**Local storage**

* App data folder (per OS)
* **JSON** for presets/settings
* **SQLite** (optional) for history, jobs, cached metadata
* Temp directory auto-cleanup

**Build & release**

* GitHub Actions matrix build: **Windows + macOS**
* Publish binaries to **GitHub Releases** (unsigned initially is okay)

---

## Architecture (high level)

### Layer 1: UI (React)

* Drag & drop files
* Select conversion target (e.g., mp4 → mp3)
* Shows job queue + progress + logs
* Lets user choose output folder
* Privacy toggles: history on/off, auto-delete temp, clear logs

### Layer 2: Shared App Core (logic)

* **Converter Registry**: what conversions exist
* **Orchestrator / Job Queue**:

  * batch jobs
  * concurrency limit (e.g., 1–3 conversions at a time)
  * progress events
  * cancellation
  * retries + error formatting
  * temp cleanup

### Layer 3: Platform + Engines (Rust side)

* Tauri commands expose functions like:

  * `start_job(...)`, `cancel_job(job_id)`, `open_folder(...)`
* Process runner spawns local binaries:

  * `ffmpeg`, `poppler`, etc.
* Streams stdout/stderr to UI for progress
* Writes outputs to disk
* Clears temp files after each job

---

## Diagram 1 — Component diagram (ASCII)

```
+--------------------------------------------------------------+
| UI (React + TS)                                              |
|  - Drag & Drop, Queue, Presets, Output Folder, Progress       |
+---------------------------+----------------------------------+
                            |
                            | Tauri IPC (invoke / events)
                            v
+--------------------------------------------------------------+
| App Core (Shared Logic)                                      |
|  - Converter Registry (JSON plugins)                         |
|  - Orchestrator (queue, concurrency, cancel, cleanup)         |
+---------------------------+----------------------------------+
                            |
                            v
+--------------------------------------------------------------+
| Rust Backend (Tauri commands)                                |
|  - Process Runner (spawn engines, parse progress)             |
|  - Local Storage (settings, presets, optional SQLite)         |
|  - Temp Manager (create & wipe per-job working dir)           |
+---------------------------+----------------------------------+
                            |
                            v
+--------------------------------------------------------------+
| Local Engines (Bundled per OS)                               |
|  - ffmpeg  (required)                                        |
|  - poppler / imagemagick / libreoffice (optional)            |
+--------------------------------------------------------------+
```

---

## Diagram 2 — Conversion flow (local-only)

```
1) User selects files (drop / picker)
        |
2) User chooses target format (mp4->mp3, jpg->pdf)
        |
3) Validate mapping + output path
        |
4) Orchestrator creates Job + temp folder
        |
5) Rust spawns engine (ffmpeg) and streams progress
        |
6) Write output to local folder
        |
7) Cleanup temp files (and logs if user wants)
```

---

## Privacy defaults (best practice)

* ✅ **No network calls required**
* ✅ Inputs **stay in-place** (don’t copy unless user enables “Managed Library”)
* ✅ Outputs written to user folder
* ✅ Temp folder wiped after each job
* ✅ History off by default (optional toggle)

---

## Open-source GitHub release pipeline (simple)

### Diagram 3 — Release flow

```
git tag v0.1.0
   |
GitHub Actions builds:
   - windows-latest
   - macos-latest
   |
Uploads artifacts to GitHub Release:
   - Windows .exe/.msi or portable zip
   - macOS .dmg or .app.zip
   - SHA256 checksums
```

> Unsigned builds are okay for open source, but users may see SmartScreen/Gatekeeper warnings.

---

## Suggested repo structure

```
/src-ui/            (React UI)
/src-tauri/         (Rust backend)
  /bin/
    /windows/ffmpeg.exe
    /macos/ffmpeg
/converters/        (registry JSON + presets)
/docs/
/.github/workflows/ (build-release.yml)
```

If you want, next message I can give you:

* a **converter registry JSON template** (plugin format),
* the **Rust command signatures** you’ll need,
* and a **GitHub Actions workflow** for Windows+mac release (Tauri).
