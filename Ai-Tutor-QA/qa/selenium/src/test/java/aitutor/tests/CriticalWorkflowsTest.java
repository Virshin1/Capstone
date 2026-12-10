package aitutor.tests;

import static org.testng.Assert.*;

import aitutor.pages.LessonPage;
import aitutor.pages.OutputPage;
import aitutor.pages.ToolsPage;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.List;
import org.testng.annotations.Test;

public final class CriticalWorkflowsTest extends BrowserTest {
    @Test(description = "SEL-01 Filter creation tools and reset")
    public void filterAndReset() {
        ToolsPage tools = new ToolsPage(driver).open(baseUrl);
        assertEquals(tools.cards().size(), 7);
        step("Select Create and verify the complete filtered set");
        tools.filter("Create");
        assertEquals(tools.cards(), List.of("Rubric Generator", "Exit Ticket Generator", "Clear Directions Generator"));
        tools.filter("All Tools");
        assertEquals(tools.cards().size(), 7);
    }

    @Test(description = "SEL-02 Add and remove a favorite")
    public void manageFavorites() {
        ToolsPage tools = new ToolsPage(driver).open(baseUrl);
        step("Favorite the lesson tool and verify membership before and after removal");
        tools.filter("Plan");
        tools.toggleLessonFavorite(false);
        tools.filter("Favorites");
        assertEquals(tools.cards(), List.of("Lesson Plan Generator"));
        tools.toggleLessonFavorite(true);
        assertTrue(tools.cards().isEmpty());
    }

    @Test(description = "SEL-03 Generate a valid lesson plan")
    public void generateLesson() {
        OutputPage output = generate();
        assertEquals(output.heading(), "Equivalent fractions workshop");
        assertEquals(output.submittedTopic(), "Equivalent fractions");
    }

    @Test(description = "SEL-04 Block submission when the required topic is empty")
    public void validateRequiredTopic() {
        LessonPage form = new ToolsPage(driver).open(baseUrl).openLesson();
        step("Fill the required fields except Topic and submit");
        form.fill("");
        form.submit();
        assertTrue(form.isBlockedByMissingTopic());
    }

    @Test(description = "SEL-05 Save and reopen a generated lesson")
    public void saveGeneratedLesson() {
        OutputPage output = generate();
        step("Save the output and open its document preview");
        output.save();
        String preview = output.openDocuments().previewLesson();
        assertEquals(preview, "## Equivalent fractions workshop\n\nCompare halves and fourths with fraction strips.");
    }

    @Test(description = "SEL-06 Export a generated lesson as PDF")
    public void downloadPdf() throws Exception {
        OutputPage output = generate();
        step("Export and verify the downloaded filename and PDF signature");
        output.exportPdf();
        var pdf = awaitPdf();
        assertTrue(pdf.getFileName().toString().matches("Lesson Plan Generator-\\d{4}-\\d{2}-\\d{2}\\.pdf"));
        byte[] bytes = Files.readAllBytes(pdf);
        assertTrue(bytes.length >= 5);
        assertEquals(new String(bytes, 0, 5, StandardCharsets.US_ASCII), "%PDF-");
    }

    private OutputPage generate() {
        LessonPage form = new ToolsPage(driver).open(baseUrl).openLesson();
        step("Generate a Grade 4 Math lesson on equivalent fractions");
        form.fill("Equivalent fractions");
        form.submit();
        return new OutputPage(driver);
    }
}
