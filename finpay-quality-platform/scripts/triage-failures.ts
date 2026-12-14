import fs from 'fs';
import path from 'path';

type Category = 'ENVIRONMENT_TIMEOUT' | 'SELECTOR_OR_SCRIPT_ISSUE' | 'APPLICATION_DEFECT';

interface PlaywrightReport {
  stats?: {
    expected?: number;
    unexpected?: number;
    flaky?: number;
    skipped?: number;
    duration?: number;
  };
  suites?: Suite[];
}

interface Suite {
  title: string;
  specs?: Spec[];
  suites?: Suite[];
}

interface Spec {
  title: string;
  tests: Array<{
    projectName: string;
    results: Array<{
      status: string;
      error?: { message?: string };
    }>;
  }>;
}

function classifyFailure(errorMessage: string): Category {
  const msg = errorMessage.toLowerCase();
  if (msg.includes('timeout') || msg.includes('econnrefused') || msg.includes('net::err')) {
    return 'ENVIRONMENT_TIMEOUT';
  }
  if (msg.includes('strict mode violation') || msg.includes('locator') || msg.includes('waiting for selector')) {
    return 'SELECTOR_OR_SCRIPT_ISSUE';
  }
  return 'APPLICATION_DEFECT';
}

function collectFailures(suites: Suite[] = [], prefix = ''): Array<{ title: string; project: string; category: Category; message: string }> {
  const findings: Array<{ title: string; project: string; category: Category; message: string }> = [];
  for (const suite of suites) {
    const suiteTitle = prefix ? `${prefix} > ${suite.title}` : suite.title;
    for (const spec of suite.specs ?? []) {
      for (const testCase of spec.tests ?? []) {
        const failed = testCase.results.find((r) => r.status === 'failed' || r.status === 'timedOut');
        if (failed) {
          const message = failed.error?.message || 'Unknown failure';
          findings.push({
            title: `${suiteTitle} > ${spec.title}`,
            project: testCase.projectName,
            category: classifyFailure(message),
            message: message.split('\n')[0],
          });
        }
      }
    }
    if (suite.suites?.length) {
      findings.push(...collectFailures(suite.suites, suiteTitle));
    }
  }
  return findings;
}

function main() {
  const reportPath = path.resolve(process.cwd(), 'test-results/results.json');
  if (!fs.existsSync(reportPath)) {
    console.log('No Playwright JSON report found at test-results/results.json. Run tests first.');
    process.exit(0);
  }

  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8')) as PlaywrightReport;
  const failures = collectFailures(report.suites);

  console.log('=== FinPay Quality Execution Triage Summary ===');
  console.log(JSON.stringify(report.stats ?? {}, null, 2));

  if (failures.length === 0) {
    console.log('All tests passed with zero failures to triage.');
    return;
  }

  console.log(`\nCategorized ${failures.length} failure(s):`);
  for (const item of failures) {
    console.log(`- [${item.category}] (${item.project}) ${item.title}`);
    console.log(`  Root-cause hint: ${item.message}`);
  }
}

main();
