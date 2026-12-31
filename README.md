# AI Connect Release QA Lab

Independent demonstration for the Release and Quality Engineer application. It uses the **published AI Connect 0.1.30 SDK**, both the core `runConversation` interface and the official Web Component, with a synthetic QA case catalogue. It is not an upstream contribution or an official TensorPass product.

## Run locally
Node 22 or later, npm and Python 3 are sufficient for this small consumer project. Node 26 is required for upstream repository development, not used for this demo.

```sh
npm ci --ignore-scripts
npm test
npm run serve
```

Open http://127.0.0.1:8767. The dashboard displays the actual generated results in `results.json`.

## QA coverage

- Normal tool dispatch and result propagation
- Unrecognized tool rejection, source exception handling
- Duplicate ID suppression and maximum call count
- Truncated responses do not execute incomplete actions
- Empty search results remain valid

Tests exercise the installed core SDK with a deterministic provider fixture. They are not live model calls; no live wallet account, credits or production data were used. The UI loads the actual SDK Web Component and supplies read-only local data. Live connection and model inference require the visitor's own account and are explicitly out of scope. The sample case catalogue is fictional, not an upstream defect report.

## Evidence and design

`npm test` writes the timestamped, machine-readable report and exits nonzero on any failed assertion. The HTML dashboard renders these results rather than hard-coding a pass count. The project is deliberately small and dependency versions are locked.

This project was prepared with AI assistance (ChatGPT) and should be reviewed and understood by Piyush before sharing; there is no claim that it was implemented unaided. See [AI Connect upstream](https://github.com/tensorpass/aiconnect) and its Apache-2.0 license. Dependency code remains under its own license.
