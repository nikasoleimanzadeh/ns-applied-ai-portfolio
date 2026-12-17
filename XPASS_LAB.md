# XPASS — saved inference replay (local dev)

Extract into the existing portfolio root. This replaces the earlier XPASS lab and setup script, not the global site. It uses the original XPASS repository's `scan`, `open_rgb`, and `gradcam` functions and existing `.venv` without installing any packages, training, exporting ONNX, or starting a server. Close Streamlit first to free resources. The exporter limits TensorFlow CPU thread pools to two each. Actual runtime depends on the laptop.

```powershell
cd "$HOME\ns-ai-work\ns-applied-ai-portfolio"
powershell -ExecutionPolicy Bypass -File .\tools\xpass\setup.ps1
npm run dev
```

Open `http://localhost:5173/#/projects/xpass-ai` and click Test here. If Vite chooses another port use its terminal URL. Setup generates all six samples' saved predictions once, then applies guarded edits to App.jsx/projects.js and package scripts. No npm or pip install. The existing npm dependencies must already be installed. Subsequent sessions need only `npm run dev`. Old unused ONNX files or dependencies may remain from the earlier ZIP; they are not imported, and its exact startup hooks are removed. No automatic push or deletion of previous environments.

## Evidence and limits

The six user-supplied JPEGs are included under `xpass-replay-local/inputs`. Original inference creates full-resolution normalized-orientation PNGs and a results manifest under `xpass-replay-local/results`. The website reveals saved predictions without classifying uploads or simulating inference. No verified ground-truth labels are available for the six samples. Original historical test metrics are separate. The checkpoint hash is checked for unintended changes. The model weights are not copied into the website.

## Release gate

Local-only dev route. The setup adds local input/results directories to Git's local exclude; do not force-add them. Harvard Dataverse is the stated source, but exact dataset DOI, license, attribution, and permission for redistributing examples are not yet verified. Before publishing, verify that information, update the source attribution in results.json, copy only cleared results and images to public/xpass/, set XPASS_RELEASED=true in src/xpassRelease.js, then run npm run build and verify production preview and existing labs. Do not publish the checkpoint, old ONNX files, or local preview data. No production release is done by this package.
