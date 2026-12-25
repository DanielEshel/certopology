import type { ConfigAssertion } from '../../types/troubleshooting-lab';
import type { ConfigModel } from './types';
import { collectBlockLines, findBlock } from './configModel';

/**
 * Evaluates a recursive declarative ConfigAssertion AST against all devices' live ConfigModels.
 * Supports `all`, `any`, `not`, `line-present`, `line-absent`, `section-present`, and `section-absent`.
 */
export function evaluateConfigAssertion(
  assertion: ConfigAssertion,
  configsByDevice: Record<string, ConfigModel>
): boolean {
  switch (assertion.type) {
    case 'all':
      return assertion.checks.every((check) =>
        evaluateConfigAssertion(check, configsByDevice)
      );

    case 'any':
      return assertion.checks.some((check) =>
        evaluateConfigAssertion(check, configsByDevice)
      );

    case 'not':
      return !evaluateConfigAssertion(assertion.check, configsByDevice);

    case 'section-present': {
      const model = configsByDevice[assertion.deviceId];
      if (!model) return false;
      return Boolean(findBlock(model, assertion.section));
    }

    case 'section-absent': {
      const model = configsByDevice[assertion.deviceId];
      if (!model) return true;
      return !findBlock(model, assertion.section);
    }

    case 'line-present': {
      const model = configsByDevice[assertion.deviceId];
      if (!model) return false;
      const re = new RegExp(assertion.pattern, assertion.flags ?? 'i');
      const lines = getScopedLines(model, assertion.section);
      return lines.some((line) => re.test(line.trim()));
    }

    case 'line-absent': {
      const model = configsByDevice[assertion.deviceId];
      if (!model) return true;
      const re = new RegExp(assertion.pattern, assertion.flags ?? 'i');
      const lines = getScopedLines(model, assertion.section);
      return !lines.some((line) => re.test(line.trim()));
    }

    case 'line-before': {
      const model = configsByDevice[assertion.deviceId];
      if (!model) return false;
      const re1 = new RegExp(assertion.firstPattern, assertion.flags ?? 'i');
      const re2 = new RegExp(assertion.secondPattern, assertion.flags ?? 'i');
      const lines = getScopedLines(model, assertion.section);
      const firstIdx = lines.findIndex((line) => re1.test(line.trim()));
      if (firstIdx < 0) return false;
      return lines.slice(firstIdx + 1).some((line) => re2.test(line.trim()));
    }
  }
}

function getScopedLines(model: ConfigModel, section?: string): string[] {
  if (!section) {
    return model.globalLines;
  }
  const block = findBlock(model, section);
  if (!block) return [];
  return collectBlockLines(block, true);
}
