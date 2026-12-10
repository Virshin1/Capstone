package aitutor.tests;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import java.io.IOException;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Map;
import java.util.logging.FileHandler;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.ITestResult;
import org.testng.annotations.*;

public abstract class BrowserTest {
    private static final Path REPORT = Path.of("target", "qa-report");
    private static final Logger LOG = Logger.getLogger(BrowserTest.class.getName());
    private final ExtentReports extent = new ExtentReports();
    private FileHandler logHandler;
    private ExtentTest current;
    protected WebDriver driver;
    protected Path downloadDir;
    protected final String baseUrl = System.getProperty("qa.baseUrl", "http://127.0.0.1:4180");

    @BeforeClass
    public void setupReports() throws IOException {
        Files.createDirectories(REPORT.resolve("screenshots"));
        logHandler = new FileHandler(REPORT.resolve("execution.log").toString());
        logHandler.setFormatter(new SimpleFormatter());
        LOG.addHandler(logHandler);
        extent.attachReporter(new ExtentSparkReporter(REPORT.resolve("ExtentReport.html").toString()));
    }

    @BeforeMethod
    public void startBrowser(Method method) throws IOException {
        current = extent.createTest(method.getAnnotation(Test.class).description());
        step("Starting Chrome for " + method.getName());
        try {
            downloadDir = Files.createTempDirectory(
                Files.createDirectories(Path.of("target", "downloads")), "chrome-").toAbsolutePath();
            ChromeOptions options = new ChromeOptions();
            options.addArguments("--headless=new", "--window-size=1440,1000", "--disable-dev-shm-usage");
            if ("1".equals(System.getenv("QA_CHROME_NO_SANDBOX"))) options.addArguments("--no-sandbox");
            String binary = System.getenv("QA_CHROME_BINARY");
            if (binary != null && !binary.isBlank()) options.setBinary(binary);
            options.setExperimentalOption("prefs", Map.of("download.default_directory", downloadDir.toString(),
                "download.prompt_for_download", false));
            driver = new ChromeDriver(options);
        } catch (IOException | RuntimeException error) {
            current.fail(error);
            LOG.severe("Chrome setup failed: " + error);
            throw error;
        }
    }

    protected void step(String message) {
        LOG.info(message);
        current.info(message);
    }

    protected Path awaitPdf() throws IOException, InterruptedException {
        long deadline = System.nanoTime() + Duration.ofSeconds(10).toNanos();
        do {
            try (var files = Files.list(downloadDir)) {
                var pdf = files.filter(path -> path.getFileName().toString().endsWith(".pdf")).findFirst();
                if (pdf.isPresent()) return pdf.get();
            }
            Thread.sleep(100);
        } while (System.nanoTime() < deadline);
        throw new AssertionError("No PDF downloaded to " + downloadDir);
    }

    @AfterMethod(alwaysRun = true)
    public void recordOutcome(ITestResult result) {
        if (current == null || driver == null) return;
        String name = result.getMethod().getMethodName();
        try {
            String relative = "screenshots/" + name + ".png";
            Files.write(REPORT.resolve(relative), ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES));
            current.addScreenCaptureFromPath(relative);
        } catch (IOException | RuntimeException error) {
            LOG.warning("Screenshot failed for " + name + ": " + error);
            current.warning(error);
        } finally {
            if (result.isSuccess()) {
                LOG.info("PASS " + name);
                current.pass("Passed");
            } else if (result.getThrowable() != null) {
                LOG.log(java.util.logging.Level.SEVERE, "FAIL " + name, result.getThrowable());
                current.fail(result.getThrowable());
            } else {
                current.skip("Skipped");
            }
            driver.quit();
            driver = null;
        }
    }

    @AfterClass(alwaysRun = true)
    public void publishReports() {
        extent.flush();
        if (logHandler != null) {
            LOG.removeHandler(logHandler);
            logHandler.close();
        }
    }
}
