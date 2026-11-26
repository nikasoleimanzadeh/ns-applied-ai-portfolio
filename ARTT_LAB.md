# ARTT: Root-to-Robot Synthetic Interactive Lab

The root-tip case study now has a **working browser-side interactive visualization** at `#/labs/root-tip`. Open Projects → Autonomous Root-Tip Targeting → **Explore synthetic lab**.

## What visitors can do

- Click any of five generated plant root endpoints.
- Inspect precise pixel coordinates and robot-space coordinates using the same constants and equations from `demos/synthetic_pipeline.py` in the personal GitHub repo.
- Watch an explicitly illustrative 2D L-shaped path to the target; pause, reset, replay, change speed.
- Show/hide the path and all root target markers.
- Export generated targets as CSV or a JSON report, with explicit `calibration_verified: false`, `real_cv_inference: false`, `robot_simulator_executed: false`, `robot_motion_executed: false` flags.

## Technical basis and disclosure

- The math in `src/rootTipMath.js` is a browser-side JavaScript port of the **public-safe synthetic coordinate demonstration** at `Autonomous-root-tip-targeting-with-CV-and-RL/demos/synthetic_pipeline.py`.
- It generates a plate of five deterministic mathematical polylines. Endpoints are already known, **not predicted by a trained neural network**.
- The coordinate mapping assumes a **600×600 px / 150 mm plate**, origin `(0.1077, 0.062)` metres, and `Z=0.18m`. Image row maps to robot X and image column to robot Y.
- The animation is a **2D UI illustration** and DOES NOT run real simulated or physical robot motion; it is not a replay of validated PyBullet trajectories.
- This does not redistribute the original restricted course/client images, private checkpoints, or training datasets.

## Test locally

```powershell
npm install
npm run test:root-lab
npm run dev
```

Open `http://localhost:5173/#/labs/root-tip`.

To add full trained-model inference later, do a separate asset-rights audit, verify redistributable checkpoints and data, reproduce preprocessing, and test an API deployment. The interactive synthetic demo is a useful public-facing intermediate result.
