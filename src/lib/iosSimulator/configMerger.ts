import type {
  ConfigPatchOp,
  GoldenTopology,
  TroubleshootingLabDefinition,
} from '../../types/troubleshooting-lab';
import {
  findBlock,
  normalizeBlockHeader,
  parseRunningConfig,
  renderRunningConfig,
} from './configModel';

/**
 * Applies a single ConfigPatchOp to a raw IOS running-config string.
 * Throws a descriptive error if any target section or match regex fails to match
 * so zero silent no-op patches can slip through validation.
 */
export function applyConfigPatch(rawConfig: string, patch: ConfigPatchOp): string {
  const model = parseRunningConfig(rawConfig);
  const label = `[${patch.deviceId} ${patch.action}${patch.section ? ` in "${patch.section}"` : ''}]`;

  const compileMatch = (pat: string | undefined, purpose: string): RegExp => {
    if (!pat) {
      throw new Error(`${label} Missing required "${purpose}" pattern.`);
    }
    try {
      return new RegExp(pat, 'i');
    } catch (err) {
      throw new Error(`${label} Invalid regex for "${purpose}": ${pat} (${String(err)})`);
    }
  };

  if (patch.action === 'replace-block') {
    const matchTarget = patch.match ?? patch.section;
    const re = compileMatch(matchTarget, 'match');
    if (!patch.lines || patch.lines.length === 0) {
      throw new Error(`${label} replace-block requires non-empty lines[].`);
    }
    const idx = model.blocks.findIndex(
      (b) => re.test(b.header) || re.test(normalizeBlockHeader(b.header))
    );
    if (idx < 0) {
      throw new Error(`${label} Target block matching /${matchTarget}/ not found.`);
    }
    const parsedReplacement = parseRunningConfig(patch.lines.join('\n'));
    if (parsedReplacement.blocks.length === 0) {
      throw new Error(`${label} Replacement lines did not parse as a valid IOS block.`);
    }
    model.blocks.splice(idx, 1, ...parsedReplacement.blocks);
    return renderRunningConfig(model);
  }

  if (patch.action === 'remove-block') {
    const matchTarget = patch.match ?? patch.section;
    const re = compileMatch(matchTarget, 'match');
    const idx = model.blocks.findIndex(
      (b) => re.test(b.header) || re.test(normalizeBlockHeader(b.header))
    );
    if (idx < 0) {
      throw new Error(`${label} Target block matching /${matchTarget}/ not found.`);
    }
    model.blocks.splice(idx, 1);
    return renderRunningConfig(model);
  }

  if (patch.action === 'add-block') {
    if (!patch.lines || patch.lines.length === 0) {
      throw new Error(`${label} add-block requires non-empty lines[].`);
    }
    const parsedNew = parseRunningConfig(patch.lines.join('\n'));
    if (parsedNew.blocks.length === 0) {
      throw new Error(`${label} add-block lines did not parse as an IOS block.`);
    }
    if (patch.afterMatch) {
      const re = compileMatch(patch.afterMatch, 'afterMatch');
      const idx = model.blocks.findIndex((b) => re.test(b.header));
      if (idx >= 0) {
        model.blocks.splice(idx + 1, 0, ...parsedNew.blocks);
      } else {
        model.blocks.push(...parsedNew.blocks);
      }
    } else {
      model.blocks.push(...parsedNew.blocks);
    }
    return renderRunningConfig(model);
  }

  // Line-level operations: replace-line | remove-line | add-line
  const targetBlock = patch.section
    ? (() => {
        const block = findBlock(model, patch.section);
        if (!block) {
          throw new Error(`${label} Section "${patch.section}" not found.`);
        }
        return block;
      })()
    : undefined;
  const targetLines = targetBlock ? targetBlock.lines : model.globalLines;

  const collectLineArrays = (block: NonNullable<typeof targetBlock>): string[][] => {
    const out: string[][] = [block.lines];
    if (block.subBlocks) {
      for (const sub of block.subBlocks) {
        out.push(...collectLineArrays(sub));
      }
    }
    return out;
  };
  const candidateLineArrays = targetBlock ? collectLineArrays(targetBlock) : [model.globalLines];

  if (patch.action === 'replace-line') {
    const re = compileMatch(patch.match, 'match');
    if (typeof patch.value !== 'string') {
      throw new Error(`${label} replace-line requires string "value".`);
    }
    let replaced = 0;
    for (const linesArr of candidateLineArrays) {
      for (let i = 0; i < linesArr.length; i += 1) {
        if (re.test(linesArr[i].trim())) {
          linesArr[i] = patch.value.trim();
          replaced += 1;
          break;
        }
      }
      if (replaced > 0) break;
    }
    if (replaced === 0) {
      throw new Error(`${label} Line matching /${patch.match}/ not found.`);
    }
    return renderRunningConfig(model);
  }

  if (patch.action === 'remove-line') {
    const re = compileMatch(patch.match, 'match');
    let removed = 0;
    for (const linesArr of candidateLineArrays) {
      for (let i = linesArr.length - 1; i >= 0; i -= 1) {
        if (re.test(linesArr[i].trim())) {
          linesArr.splice(i, 1);
          removed += 1;
        }
      }
    }
    if (removed === 0) {
      throw new Error(`${label} Line matching /${patch.match}/ not found to remove.`);
    }
    return renderRunningConfig(model);
  }

  if (patch.action === 'add-line') {
    if (typeof patch.value !== 'string') {
      throw new Error(`${label} add-line requires string "value".`);
    }
    const newLine = patch.value.trim();
    if (patch.afterMatch) {
      const re = compileMatch(patch.afterMatch, 'afterMatch');
      const idx = targetLines.findIndex((l) => re.test(l.trim()));
      if (idx < 0) {
        throw new Error(`${label} afterMatch /${patch.afterMatch}/ not found.`);
      }
      targetLines.splice(idx + 1, 0, newLine);
    } else {
      targetLines.push(newLine);
    }
    return renderRunningConfig(model);
  }

  throw new Error(`${label} Unsupported patch action.`);
}

/**
 * Materializes `initialBrokenConfigs` for a troubleshooting lab by cloning every device's
 * clean goldenConfig and applying every fault's `configPatches` in order.
 */
export function materializeLabBrokenConfigs(
  topology: GoldenTopology,
  lab: TroubleshootingLabDefinition
): Record<string, string> {
  const configs: Record<string, string> = {};
  const goldenById: Record<string, string> = {};

  for (const dev of topology.devices) {
    const normalized = renderRunningConfig(parseRunningConfig(dev.goldenConfig));
    configs[dev.id] = normalized;
    goldenById[dev.id] = normalized;
  }

  for (const fault of lab.faults) {
    let faultChangedSomething = false;
    for (const patch of fault.configPatches) {
      if (!(patch.deviceId in configs)) {
        throw new Error(
          `Lab "${lab.id}" fault "${fault.id}" references unknown device "${patch.deviceId}" in topology "${topology.id}".`
        );
      }
      const before = configs[patch.deviceId];
      const after = applyConfigPatch(before, patch);
      configs[patch.deviceId] = after;
      if (before !== after) {
        faultChangedSomething = true;
      }
    }
    if (!faultChangedSomething) {
      throw new Error(
        `Lab "${lab.id}" fault "${fault.id}" produced no config change relative to prior state.`
      );
    }
  }

  const anyDeviceChanged = Object.keys(configs).some(
    (id) => configs[id] !== goldenById[id]
  );
  if (!anyDeviceChanged) {
    throw new Error(`Lab "${lab.id}" produced identical configs to golden topology "${topology.id}".`);
  }

  return configs;
}
