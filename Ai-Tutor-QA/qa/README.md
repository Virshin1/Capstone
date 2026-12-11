# AI Tutor – AI-Powered Teaching Assistant

## Submission test cases

1. Filter teaching tools by category and verify that All Tools restores the full list.
2. Add and remove a tool from Favorites and verify that the Favorites view updates.
3. Generate a lesson plan with valid details and verify the output and submitted parameters.
4. Submit a lesson plan without a topic and verify that the form blocks generation.
5. Save a generated lesson plan and verify that it opens with the original content in My Documents.
6. Export a generated lesson plan and verify that the browser downloads a PDF.

## Required deliverables

| Deliverable | Implementation |
| --- | --- |
| Six Selenium scenarios | [Selenium page objects](selenium/src/test/java/aitutor/pages) and [TestNG suite](selenium/src/test/java/aitutor/tests/CriticalWorkflowsTest.java) |
| One Cypress scenario | [Document search](cypress/documents.cy.js) |
| Three JMeter scenarios | [Tools page](jmeter/page-load.jmx), [saved documents](jmeter/document-list.jmx), [lesson generation](jmeter/lesson-generation.jmx) |
| Extent HTML, screenshots, and logs | `qa/selenium/target/qa-report/` |
| Defect report and evidence | [Defects](DEFECTS.md) |
| Requirements coverage | [Traceability matrix](TRACEABILITY.md) |
| Jenkins pipeline | [Jenkinsfile](../../Jenkinsfile) |

## Run the required suites

Use Node.js 22, Java 17, Maven, Chrome, JMeter 5.6.3, and Python 3. Cypress on Linux also needs its browser system libraries and Xvfb. ChromeDriver is resolved by Selenium Manager. Start a fresh fixture process before a complete run so saved documents start with the seed set.

The QA suite lives in a separate folder within the Capstone repository. It targets the sibling `../Ai-Tutor` checkout by default. Set `AI_TUTOR_APP_DIR` to the path of another checkout to override that default. The bundled app includes the compatibility edits for the missing import and accessible form labels.

To test the original standalone AI Tutor repository instead, run `bash qa/scripts/checkout-app.sh` from the QA root and then `export AI_TUTOR_APP_DIR="$PWD/.app-under-test"`. The script installs the pinned app revision in a new directory and applies [the compatibility patch](../app-compat.patch). For the app bundled with Capstone, install its dependencies with `npm --prefix ../Ai-Tutor ci`.

From the QA repository root, build and start the fixture server in one terminal:

```sh
npm ci
npm run qa:build-app
npm run qa:serve
```

Run these commands in another terminal:

```sh
mvn -B -f qa/selenium/pom.xml clean test
mkdir -p qa/results/cypress
bash -o pipefail -c 'npm run qa:cypress 2>&1 | tee qa/results/cypress/execution.log'
bash qa/scripts/run-load.sh
```

- In Jenkins Build Artifacts, open `qa/selenium/target/qa-report/index.html` for the readable Selenium summary. For a local copy, run `python3 qa/scripts/selenium-summary.py` after Selenium. The full Extent report is linked from the summary and can be downloaded with its screenshots for interactive viewing.
- Selenium writes `qa/selenium/target/qa-report/ExtentReport.html`, `execution.log`, and screenshots for each completed test. Surefire writes JUnit XML under `qa/selenium/target/surefire-reports/`.
- Cypress writes JUnit XML and screenshots under `qa/results/cypress/`. The terminal command above also saves its run log.
- JMeter writes one JTL, one runtime log, and one HTML dashboard per scenario under `qa/results/jmeter/run.*/`.

### JMeter workloads

| Case | Request | Default workload | Checks |
| --- | --- | --- | --- |
| LOAD-01 | `GET /` | 5 users, 5 iterations, 2-second ramp | HTTP 200 and React mount element |
| LOAD-02 | `GET /api/documents` | 5 users, 5 iterations, 2-second ramp | HTTP 200 and a document array marker |
| LOAD-03 | `POST /api/ai/lesson-plan` | 5 users, 5 iterations, 2-second ramp | HTTP 200 and a result marker for the synthetic lesson |

Each run requires the full expected request count, zero failed samples, and p95 at or below 1,000 ms. This threshold is a fixture-run smoke criterion. Set `LOAD_HOST`, `LOAD_PORT`, `LOAD_SCHEME`, `LOAD_USERS`, `LOAD_LOOPS`, `LOAD_RAMP_SECONDS`, and `LOAD_P95_LIMIT_MS` to configure an approved staging run. Staging generation can consume AI quota and create lesson records. Use synthetic inputs and choose a staging threshold appropriate for the AI provider's response times.

### Jenkins

Create a Pipeline job from SCM using the Capstone repository and its root `Jenkinsfile`. Provide an available build node with the tools above, `curl`, a free port 4180, and the Jenkins Pipeline and JUnit plugins. The job builds the app from the same Capstone revision, runs all three suites, marks the build failed when a suite fails, and archives the reports, screenshots, logs, and JMeter dashboards.

## Additional Playwright regression suite

From the QA repository root with Node.js 22 or later, after preparing the app checkout as above:

```sh
npm ci
npx playwright install chromium firefox
npm run test:qa
npm run test:qa:report
```

On Linux, use `npx playwright install --with-deps chromium firefox` to install system dependencies as well. The suite starts a local production build on port 4173. Run a single case with `npm run test:qa -- --project=chromium --grep QA-06`.

Playwright writes an HTML report to `playwright-report/index.html`, a JUnit report to `test-results/junit.xml`, and traces and screenshots for failures. The GitHub Actions workflow runs both browsers and uploads the artifacts.

## Test catalog

| ID | Priority | Steps and test data | Expected result |
| --- | --- | --- | --- |
| QA-01 | Medium | Open Tools, choose Create, then All Tools. | The three creation tools appear under Create. All seven tools return after reset. |
| QA-02 | Medium | Filter by Plan, favorite Lesson Plan Generator, open Favorites, and remove it. | The lesson tool appears in Favorites, then the list becomes empty. |
| QA-03 | High | Open Tools and click Lesson Plan Generator. | The lesson plan form opens at `/tools/lesson-plan`. |
| QA-04 | Medium | Open `/output/lesson-plan` directly and click Back to Tools. | The empty output message appears and the link returns to Tools. |
| QA-05 | High | Fill every required lesson field except Topic and submit. | Topic receives focus, the form stays open, and no POST is sent. |
| QA-06 | High | Submit Grade 4 Math, Equivalent fractions, 45 minutes, and a learning objective. Leave Materials empty. | The request contains the entered data. The output displays the generated heading and submitted topic. |
| QA-07 | High | Submit the valid lesson while the generation endpoint returns HTTP 503. | A generation failure message appears. |
| QA-08 | High | Submit the valid lesson while the generation request is disconnected. | A connection error message appears. |
| QA-09 | High | Generate a valid lesson, save it, and open its entry in My Documents. | Save sends the title, generated content, tool type, and parameters. The preview shows the same content. |
| QA-10 | High | Generate a valid lesson and select Export PDF. | The request contains the lesson data and the downloaded file has a dated filename and PDF signature. |
| QA-11 | Medium | With two saved documents, search for `FRACTIONS`, `rubric`, and `unmatched`, then clear the field. | Title and type matches work, a no-match state appears, and clearing restores both documents. |
| QA-12 | High | Start deleting Fractions warm-up, cancel, then reopen and confirm. | Cancel sends no DELETE. Confirmation sends one DELETE for the target and preserves Poetry assessment. |
| QA-13 | Medium | Open My Documents while its endpoint returns HTTP 503. | A loading error is displayed without the empty-library message. |

## Scope and release checks

The suite uses Chromium and Firefox against the built React app, with synthetic data and per-test API fixtures. It checks browser behavior and outgoing request payloads. Gemini generation quality, database persistence, server-side PDF rendering, and Google Classroom OAuth require a configured staging environment.

| Staging check | Procedure | Pass criteria |
| --- | --- | --- |
| Generated lesson quality | Generate a 45-minute Grade 4 lesson on equivalent fractions with a stated objective. | The output addresses the objective, uses grade-appropriate examples, and includes activities that fit the duration. |
| Persistence and PDF | Save the generated lesson, reopen My Documents in a fresh session, and export it. | The saved content survives the new session and the PDF opens with the expected lesson text. |
| Google Classroom | Connect a test Google account and attempt to post an assignment to a sandbox course. | Consent returns to the app and the assignment appears in the selected course. |

Browser QA passes when all catalog cases pass on both browsers. Live integration sign-off also requires completing the staging checks.
