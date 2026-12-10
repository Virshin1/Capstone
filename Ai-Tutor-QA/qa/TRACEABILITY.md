# Requirements traceability matrix

| Requirement | Priority | Case and verification | Evidence | Linked defect |
| --- | --- | --- | --- | --- |
| REQ-01 Teachers can discover tools by category and reset the filter. | P2 | SEL-01 verifies the exact Create set and all seven tools after reset. | Extent · filterAndReset | |
| REQ-02 Teachers can add or remove a favorite. | P2 | SEL-02 verifies the lesson tool is added and removed from Favorites. | Extent · manageFavorites | |
| REQ-03 Teachers can generate a lesson from valid inputs. | P1 | SEL-03 verifies the generated heading and submitted topic. LOAD-03 asserts HTTP 200 and the response result marker. | Extent · generateLesson and JMeter · lesson-generation | |
| REQ-04 Required lesson fields prevent incomplete submissions. | P1 | SEL-04 leaves Topic empty and verifies native validity, input focus, and route. | Extent · validateRequiredTopic | |
| REQ-05 Teachers can save and reopen a lesson. | P1 | SEL-05 saves valid output and compares the preview to the generated content. | Extent · saveGeneratedLesson | DEF-02 covers the failed-generation path. |
| REQ-06 Teachers can export a lesson as a PDF. | P1 | SEL-06 checks the downloaded filename and PDF signature. | Extent · downloadPdf | |
| REQ-07 Teachers can search saved documents by title or type. | P2 | CY-01 covers case-insensitive title search, type search, no match, and reset. | Cypress JUnit and reset screenshot | |
| REQ-08 The tool page and document API respond under the configured workload. | P2 | LOAD-01 and LOAD-02 verify status, content markers, request counts, and p95. | JMeter · page-load and document-list | |
| REQ-09 A failed generation is clearly reported and cannot be saved. | P2 | Manual reproduction forces HTTP 503 and checks the output message and Save action. | [Defect report and screenshots](DEFECTS.md) | DEF-01, DEF-02 |
