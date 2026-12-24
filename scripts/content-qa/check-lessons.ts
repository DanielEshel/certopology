import { ENARSI_TOPICS } from '../../src/data/enarsi/index';
import { validateTopics } from '../../src/lib/lesson-validator';
import type { Topic } from '../../src/types/curriculum';

function parseTopicFilter(argv: string[]): string | null {
  for (const arg of argv) {
    if (arg.startsWith('--topic=')) {
      return arg.slice('--topic='.length).trim() || null;
    }
  }
  return null;
}

function main() {
  const topicFilter = parseTopicFilter(process.argv.slice(2));
  const topicsToCheck: Topic[] = topicFilter
    ? ENARSI_TOPICS.filter((t) => t.id === topicFilter)
    : ENARSI_TOPICS;

  if (topicFilter && topicsToCheck.length === 0) {
    console.error(`Unknown topic id: ${topicFilter}`);
    process.exit(1);
  }

  const result = validateTopics(topicsToCheck);

  console.log('ENARSI Lesson QA Summary');
  console.log('========================');

  for (const summary of result.topics) {
    const status = summary.valid ? 'PASS' : `FAIL (${summary.errors.length})`;
    console.log(
      `${summary.blueprintCode.padEnd(4)} ${summary.topicId.padEnd(34)} | parts=${String(summary.parts).padStart(2)} | lessons=${String(summary.lessons).padStart(2)} | diagrams=${String(summary.headerDiagrams).padStart(2)} | ${status}`
    );
  }

  if (result.warnings.length > 0) {
    console.log(`\nWarnings (${result.warnings.length}):`);
    for (const w of result.warnings.slice(0, 40)) {
      console.log(`  WARN: ${w.message}`);
    }
    if (result.warnings.length > 40) {
      console.log(`  ... and ${result.warnings.length - 40} more warnings`);
    }
  }

  if (result.errors.length > 0) {
    console.error(`\nFailures (${result.errors.length}):`);
    for (const e of result.errors.slice(0, 60)) {
      console.error(`  ERR: ${e.message}`);
    }
    if (result.errors.length > 60) {
      console.error(`  ... and ${result.errors.length - 60} more errors`);
    }
    process.exit(1);
  }

  console.log('\nAll checked ENARSI lessons passed QA.');
}

main();
