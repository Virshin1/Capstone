"""Render the TestNG results as a static page for Jenkins build artifacts."""

from collections import Counter
from html import escape
from pathlib import Path
from shutil import copyfile
from urllib.parse import quote
from xml.etree import ElementTree

target = Path(__file__).resolve().parents[1] / "selenium" / "target"
report = target / "qa-report"
source = target / "surefire-reports" / "testng-results.xml"
labels = {"PASS": "Passed", "FAIL": "Failed", "SKIP": "Skipped"}


def details(method):
    name = method.attrib["name"]
    parts = []
    message = method.findtext("exception/message", "").strip()
    if message:
        parts.append(f"<pre>{escape(message)}</pre>")
    screenshot = report / "screenshots" / f"{name}.png"
    if screenshot.is_file():
        path = f"screenshots/{quote(screenshot.name)}"
        parts.append(f'<a href="{path}"><img src="{path}" alt="Screenshot for {escape(name)}"></a>')
    return f'<details><summary>Evidence</summary>{"".join(parts)}</details>' if parts else "—"


methods = ElementTree.parse(source).findall(".//test-method") if source.is_file() else []
tests = sorted(
    (method for method in methods if method.get("is-config") != "true"),
    key=lambda method: method.get("description", method.attrib["name"]),
)
counts = Counter(method.get("status") for method in tests)
cards = "".join(
    f'<div><dt>{label}</dt><dd>{counts[status]}</dd></div>' for status, label in labels.items()
)
rows = []
for method in tests:
    status = method.get("status", "")
    duration = int(method.get("duration-ms", "0")) / 1000
    description = escape(method.get("description", method.attrib["name"]))
    rows.append(
        f'<tr><th scope="row">{description}</th>'
        f'<td><span class="{status.lower() if status in labels else ""}">{labels.get(status, "Unknown")}</span></td>'
        f'<td>{duration:.2f} s</td><td>{details(method)}</td></tr>'
    )
table = (
    '<div class="results"><table><thead><tr><th scope="col">Scenario</th><th scope="col">Result</th>'
    '<th scope="col">Duration</th><th scope="col">Evidence</th></tr></thead><tbody>'
    + "".join(rows) + '</tbody></table></div>'
) if rows else '<p>No Selenium results were recorded. See the Jenkins console output for details.</p>'

links = " · ".join(
    f'<a href="{filename}">{label}</a>'
    for filename, label in (("ExtentReport.html", "Extent report"), ("execution.log", "Execution log"))
    if (report / filename).is_file()
)
config_errors = [
    escape(method.attrib["name"]) for method in methods
    if method.get("is-config") == "true" and method.get("status") == "FAIL"
]
notice = f'<p class="fail">Test setup or teardown failed: {", ".join(config_errors)}</p>' if config_errors else ""

report.mkdir(parents=True, exist_ok=True)
copyfile(Path(__file__).with_name("selenium-summary.css"), report / "selenium-summary.css")
(report / "index.html").write_text(f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AI Tutor Selenium results</title>
  <link rel="stylesheet" href="selenium-summary.css">
</head>
<body>
<main>
  <header><h1>AI Tutor Selenium results</h1><nav aria-label="Detailed reports">{links}</nav></header>
  <dl class="counts">{cards}</dl>
  {notice}
  {table}
</main>
</body>
</html>
""", encoding="utf-8")
