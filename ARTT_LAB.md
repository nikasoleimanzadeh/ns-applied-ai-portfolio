# ARTT / Root-to-Robot Research Showcase

Route: `/#/labs/root-tip` (existing React route). This patch updates the ARTT source/test files, adds a scoped robotics component and schematic media, and updates this documentation. No new dependencies, backend, models, photos, client data, or SentinelFlow changes.

## Features

- Four interactive workflow stages: generated input, illustrative binary mask, measured primary polylines, assumed robot coordinate handoff.
- Five selectable generated roots, synthetic lateral branches, exact polyline lengths, coordinates, illustrative path animation and CSV/JSON export.
- Residual U-Net architecture schematic, historical training/competition summary and recorded aggregate controller benchmark.

The synthetic mask is derived from known geometry; it is not neural-network inference. Path animation is illustrative, not simulated OT-2 physics, and calibration is not validated. Millimetre lengths assume a 150 mm plate over 600 pixels. No restricted weights or client images are bundled. Historical aggregate metrics are from the existing repository's documented experiments (not this lab): `unet-root-segmentation/README.md`, `root-length-prediction-pipeline/README.md`, and `vision-guided-robotics-and-benchmarking/results/benchmark_run_20261013_144535/benchmark_summary.json`. Verify permission to publish aggregate research results; this patch does not resolve publication rights for the original repository.

## Install / verify

From the portfolio repository root, extract the archive with overwrite enabled (back up local changes first). Then run `npm install` if dependencies are not already installed, `npm run test:root-lab`, `npm run build`, and `npm run dev`. Open `http://localhost:5173/#/labs/root-tip`. Test each stage, root selection, animation/pause/reset, both exports, mobile layout and SentinelFlow navigation before committing. Stage only the ARTT paths listed below. Do not copy model weights, client datasets, or ChronoRoot experiment artifacts.

## Final upgrade — controller highlights and motion gallery

- Individual PI and SAC achievement panels; independent evaluation protocols remain separate from the matched 13-target comparison.
- PI seed summaries 101, 202 and 303 each report 20/20 under 1 mm. Seed 303 repeats the initial 20-target summary. Its mean settling time is 0.235625 s. Tiny numerical errors are not physical accuracy.
- Frozen SAC holdout: 87/100 settled, 0/100 flagged unsafe, 0.64112572 mm mean final error; best individual final error 0.067210 mm (wide_24). Sources: `pid-motion-control/results/pid_summary*.json` and `reinforcement-learning-control/Path_Y/runs/final_push_20261012_155636_757034/final_holdout.csv` in the research repository.
- Two clickable schematic GIF replays: wide_04 and near_19. These use every fourth recorded step and the final step from `reinforcement-learning-control/evidence/rl_gifs_20261012_171100_025733/{case}_trajectory.csv`; goal coordinates come from `holdout_cases_DO_NOT_TUNE_ON.json`. Original drawings do not use the OT-2 simulator meshes/textures or client images. Playback is illustrative; no live policy execution. Review permission to publish the research results and independent motion logs before pushing.
- GIFs and posters are in `public/artt/`; `tools/generate_artt_replays.py` is an optional reproducibility script (requires Pillow only if regenerated). No new website dependencies. The original PyBullet GIFs, including PI, are intentionally not bundled because asset clearance was not established.

### Deploy (PowerShell, from the portfolio repo root)

```powershell
npm run test:root-lab
npm run build
# If tests and build pass, stage the scoped upgrade:
git add ARTT_LAB.md src/RootTipLab.jsx src/ArttRobotics.jsx src/rootTipLab.css src/rootTipMath.js src/rootTipMath.test.js public/artt/ tools/generate_artt_replays.py
git diff --cached --stat
git commit -m "Complete ARTT portfolio showcase and recorded trajectory gallery"
git push origin main
```

Check the local preview first, and check the Cloudflare Pages deployment for the new commit. The deploy commands assume the current branch is main and the production integration follows main; verify before pushing. No SentinelFlow source or routing changes. The ZIP supersedes the earlier ARTT ZIP.
