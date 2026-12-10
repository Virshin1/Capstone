package aitutor.pages;

import org.openqa.selenium.WebDriver;

public final class DocumentsPage extends BrowserPage {
    public DocumentsPage(WebDriver driver) {
        super(driver);
    }

    public String previewLesson() {
        click(text("h3", "Lesson Plan Generator"));
        return visible(text("div", "## Equivalent fractions workshop Compare halves and fourths with fraction strips.")).getText();
    }
}
