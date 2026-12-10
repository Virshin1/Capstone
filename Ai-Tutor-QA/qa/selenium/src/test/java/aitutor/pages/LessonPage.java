package aitutor.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.Select;

public final class LessonPage extends BrowserPage {
    private final By topic = By.id("lesson-topic");

    public LessonPage(WebDriver driver) {
        super(driver);
        visible(text("h1", "Lesson Plan Generator"));
    }

    public void fill(String lessonTopic) {
        new Select(visible(By.id("lesson-subject"))).selectByValue("Math");
        visible(topic).sendKeys(lessonTopic);
        new Select(visible(By.id("lesson-gradeLevel"))).selectByValue("4");
        new Select(visible(By.id("lesson-duration"))).selectByValue("45 minutes");
        visible(By.id("lesson-objectives")).sendKeys("Identify equivalent fractions.");
    }

    public void submit() {
        click(text("button", "Generate Lesson Plan"));
    }

    public boolean isBlockedByMissingTopic() {
        return driver.getCurrentUrl().endsWith("/tools/lesson-plan")
            && driver.switchTo().activeElement().equals(visible(topic))
            && Boolean.TRUE.equals(((JavascriptExecutor) driver)
                .executeScript("return arguments[0].validity.valueMissing", visible(topic)));
    }
}
