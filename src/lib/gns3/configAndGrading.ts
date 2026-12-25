import type { GradeLabResult } from './protocol';
import type { LabManifestObjective } from './labManifest';

/**
 * Renders a templated base config by substituting {{ ports.p0 }} / {{p0}}
 * placeholders with the actual deployed GNS3 interface names from interfaceMap.
 */
export function renderConfigTemplate(
  template: string,
  logicalNodeId: string,
  interfaceMap: Record<string, string>,
): string[] {
  const rendered = template.replace(
    /\{\{\s*(?:ports\.)?([a-zA-Z0-9_-]+)\s*\}\}/g,
    (match, portKey: string) => {
      const realName = interfaceMap[`${logicalNodeId}:${portKey}`];
      return realName ?? match;
    },
  );

  return rendered
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);
}

export interface ObjectiveEvaluation {
  objectiveId: string;
  title: string;
  nodeId: string;
  command: string;
  passed: boolean;
  detail: string;
  rawOutput: string;
}

const PING_SUCCESS_RE = /(?:Success rate is [1-9]\d*\s*percent|\b[1-9]\d*\s+bytes from\b|\bbytes from\b.*ttl=)/i;

export function evaluateObjectives(
  objectives: LabManifestObjective[],
  gradeResult: GradeLabResult,
): ObjectiveEvaluation[] {
  return objectives.map((obj) => {
    const nodeError = gradeResult.errorsByNode?.[obj.nodeId];
    if (nodeError) {
      return {
        objectiveId: obj.id,
        title: obj.title,
        nodeId: obj.nodeId,
        command: obj.command,
        passed: false,
        detail: `Node console error: ${nodeError}`,
        rawOutput: '',
      };
    }

    const rawOutput = gradeResult.outputsByNode[obj.nodeId]?.[obj.command.trim()] ?? '';
    const { type, value, flags } = obj.assertion;

    let passed = false;
    let detail = '';

    switch (type) {
      case 'contains': {
        const needle = value ?? '';
        passed = needle.length > 0 && rawOutput.toLowerCase().includes(needle.toLowerCase());
        detail = passed
          ? `Found "${needle}" in output.`
          : `Expected output to contain "${needle}".`;
        break;
      }
      case 'notContains': {
        const needle = value ?? '';
        passed = needle.length > 0 && !rawOutput.toLowerCase().includes(needle.toLowerCase());
        detail = passed
          ? `Confirmed "${needle}" is absent.`
          : `Output unexpectedly contained "${needle}".`;
        break;
      }
      case 'regex': {
        try {
          const re = new RegExp(value ?? '', flags ?? 'i');
          passed = re.test(rawOutput);
          detail = passed
            ? `Matched pattern /${value ?? ''}/.`
            : `Output did not match /${value ?? ''}/.`;
        } catch {
          passed = false;
          detail = `Invalid regex pattern: ${value ?? ''}`;
        }
        break;
      }
      case 'pingSuccess': {
        passed = PING_SUCCESS_RE.test(rawOutput);
        detail = passed
          ? 'Ping received replies.'
          : 'Ping failed (0% success rate or no replies).';
        break;
      }
    }

    return {
      objectiveId: obj.id,
      title: obj.title,
      nodeId: obj.nodeId,
      command: obj.command,
      passed,
      detail,
      rawOutput,
    };
  });
}
