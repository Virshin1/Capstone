package aitutor.pages;

import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.interactions.Actions;

public final class ToolsPage extends BrowserPage {
    public ToolsPage(WebDriver driver) {
        super(driver);
    }

    public ToolsPage open(String baseUrl) {
        driver.get(baseUrl);
        visible(text("h1", "Teacher Tools"));
        return this;
    }

    public void filter(String name) {
        click(text("button", name));
    }

    public List<String> cards() {
        return driver.findElements(By.tagName("h2")).stream().map(WebElement::getText).toList();
    }

    public void toggleLessonFavorite(boolean currentlyFavorite) {
        new Actions(driver).moveToElement(visible(text("h2", "Lesson Plan Generator"))).perform();
        click(By.cssSelector(currentlyFavorite ? "[aria-label='Remove from favorites']" : "[aria-label='Add to favorites']"));
    }

    public LessonPage openLesson() {
        click(text("h2", "Lesson Plan Generator"));
        return new LessonPage(driver);
    }
}
