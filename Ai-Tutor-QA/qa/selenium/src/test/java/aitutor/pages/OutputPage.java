package aitutor.pages;

import org.openqa.selenium.WebDriver;

public final class OutputPage extends BrowserPage {
    public OutputPage(WebDriver driver) {
        super(driver);
    }

    public String heading() {
        return visible(text("h2", "Equivalent fractions workshop")).getText();
    }

    public String submittedTopic() {
        return visible(text("div", "Equivalent fractions")).getText();
    }

    public void save() {
        click(text("button", "Save"));
        visible(text("div", "Saved to documents!"));
    }

    public void exportPdf() {
        click(text("button", "Export PDF"));
        visible(text("div", "Exported as PDF!"));
    }

    public DocumentsPage openDocuments() {
        click(text("a", "Documents"));
        return new DocumentsPage(driver);
    }
}
