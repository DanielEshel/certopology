import { ENARSI_TOPICS } from '../../src/data/enarsi/index';
import { CCNA_TOPICS } from '../../src/data/ccna/index';
import { validateTopics } from '../../src/lib/lesson-validator';
import type { Topic } from '../../src/types/curriculum';

const ALL_TOPICS: Topic[] = [...ENARSI_TOPICS, ...CCNA_TOPICS];

function parseFilters(argv: string[]): {
  topicFilter: string | null;
  certFilter: string | null;
} {
  let topicFilter: string | null = null;
  let certFilter: string | null = null;
  for (const arg of argv) {
    if (arg.startsWith('--topic=')) {
      topicFilter = arg.slice('--topic='.length).trim() || null;
    } else if (arg.startsWith('--cert=')) {
      certFilter = arg.slice('--cert='.length).trim() || null;
    }
  }
  return { topicFilter, certFilter };
}

function main() {
  const { topicFilter, certFilter } = parseFilters(process.argv.slice(2));
  let topicsToCheck: Topic[] = ALL_TOPICS;
  if (certFilter) {
    topicsToCheck = topicsToCheck.filter((t) => t.certId === certFilter);
  }
  if (topicFilter) {
    topicsToCheck = topicsToCheck.filter((t) => t.id === topicFilter);
  }

  if ((topicFilter || certFilter) && topicsToCheck.length === 0) {
    console.error(
      `No matching topics (cert=${certFilter ?? '*'}, topic=${topicFilter ?? '*'})`
    );
    process.exit(1);
  }

  const result = validateTopics(topicsToCheck);

  console.log('Certopology Lesson QA Summary (ENARSI + CCNA)');
  console.log('=============================================');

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

  console.log(`\nAll ${topicsToCheck.length} checked lessons passed QA.`);
}

main();
