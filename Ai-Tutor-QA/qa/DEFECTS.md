# AI Tutor defect report

Environment. Built React app, Chromium headless, local API fixture returning HTTP 503 for lesson generation. Both issues were reproduced on 2026-11-27.

## DEF-01 — Generation failure displays a success message

**Status** Open · **Severity** Medium · **Priority** P2

1. Build with `npm run qa:build-app` and start the fixture with `QA_GENERATION_FAILURE=1 npm run qa:serve`.
2. Open `http://127.0.0.1:4180/tools/lesson-plan`.
3. Choose Mathematics, Grade 4, and 45 minutes. Enter **Equivalent fractions** as the topic and **Identify equivalent fractions** as the objective.
4. Select **Generate Lesson Plan**.

**Expected** The interface should clearly indicate that generation failed and let the teacher retry.

**Actual** The output screen says “Your AI-generated content is ready!” above “Failed to generate lesson plan. Please try again.”

[Failure screen](evidence/DEF-01-generation-failure.png)

## DEF-02 — Failed generation can be saved as a lesson

**Status** Open · **Severity** Medium · **Priority** P2

1. Follow DEF-01 through the failure screen.
2. Select **Save**.

**Expected** Saving requires successfully generated lesson content.

**Actual** The UI sends the failure message as the document's `content` in `POST /api/documents`. The fixture accepts it and the UI reports “Saved to documents!” The browser request and success toast were observed. Persistence was reproduced with the fixture.

[Save confirmation](evidence/DEF-02-error-saved.png)
