import type {
  GoldenTopology,
  OutputOverride,
  TroubleshootingLabDefinition,
} from '../../types/troubleshooting-lab';
import type {
  CommandExecutionResult,
  ConfigDiffLine,
  ConfigModel,
  ConstraintGradeResult,
  DeviceSessionState,
  FaultGradeResult,
  ModeFrame,
  SimulatorSession,
  TroubleshootingLabGradeResult,
} from './types';
import {
  applyConfigCommand,
  cloneConfigModel,
  normalizeBlockHeader,
  parseRunningConfig,
  renderRunningConfig,
} from './configModel';
import { materializeLabBrokenConfigs } from './configMerger';
import { evaluateConfigAssertion } from './assertions';
import {
  applyPipeFilter,
  canonicalizeExecCommand,
  expandConfigCommand,
  formatPrompt,
  getContextHelp,
  isExecMode,
  patchShowIpIntBriefFromConfig,
  resolveSubmodeTransition,
} from './cliParser';

function getConfigsByDevice(session: SimulatorSession): Record<string, ConfigModel> {
  const map: Record<string, ConfigModel> = {};
  for (const [id, dev] of Object.entries(session.devices)) {
    map[id] = dev.config;
  }
  return map;
}

function evaluateResolvedFaultIds(
  lab: TroubleshootingLabDefinition,
  configsByDevice: Record<string, ConfigModel>
): string[] {
  const resolved: string[] = [];
  for (const fault of lab.faults) {
    if (evaluateConfigAssertion(fault.resolutionChecks, configsByDevice)) {
      resolved.push(fault.id);
    }
  }
  return resolved;
}

function evaluateViolatedConstraintIds(
  lab: TroubleshootingLabDefinition,
  configsByDevice: Record<string, ConfigModel>
): string[] {
  const violated: string[] = [];
  for (const constraint of lab.constraintChecks ?? []) {
    if (evaluateConfigAssertion(constraint.violationCheck, configsByDevice)) {
      violated.push(constraint.id);
    }
  }
  return violated;
}

/**
 * Creates a fresh, deterministic in-browser IOS SimulatorSession for a troubleshooting lab.
 * Starts every device in Privileged EXEC (`#`) with its materialized broken config.
 */
export function createSimulatorSession(
  topology: GoldenTopology,
  lab: TroubleshootingLabDefinition,
  preMaterializedBrokenConfigs?: Record<string, string>
): SimulatorSession {
  const brokenConfigs =
    preMaterializedBrokenConfigs ??
    lab.initialBrokenConfigs ??
    materializeLabBrokenConfigs(topology, lab);

  const devices: Record<string, DeviceSessionState> = {};
  for (const dev of topology.devices) {
    const rawBroken = brokenConfigs[dev.id] ?? dev.goldenConfig;
    const parsed = parseRunningConfig(rawBroken);
    const canonicalBroken = renderRunningConfig(parsed);
    devices[dev.id] = {
      deviceId: dev.id,
      hostname: parsed.hostname || dev.hostname,
      modeStack: [{ mode: 'priv-exec' }],
      initialBrokenConfig: canonicalBroken,
      config: parsed,
      startupConfig: canonicalBroken,
      commandHistory: [],
    };
  }

  const session: SimulatorSession = {
    topology,
    lab,
    devices,
    resolvedFaultIds: [],
    violatedConstraintIds: [],
    createdAt: Date.now(),
  };

  const configs = getConfigsByDevice(session);
  session.resolvedFaultIds = evaluateResolvedFaultIds(lab, configs);
  session.violatedConstraintIds = evaluateViolatedConstraintIds(lab, configs);
  return session;
}

/**
 * Clones a SimulatorSession cleanly (for immutable React state updates).
 */
export function cloneSimulatorSession(session: SimulatorSession): SimulatorSession {
  const devices: Record<string, DeviceSessionState> = {};
  for (const [id, dev] of Object.entries(session.devices)) {
    devices[id] = {
      deviceId: dev.deviceId,
      hostname: dev.hostname,
      modeStack: dev.modeStack.map((m) => ({ ...m })),
      initialBrokenConfig: dev.initialBrokenConfig,
      config: cloneConfigModel(dev.config),
      startupConfig: dev.startupConfig,
      commandHistory: [...dev.commandHistory],
    };
  }
  return {
    topology: session.topology,
    lab: session.lab,
    devices,
    resolvedFaultIds: [...session.resolvedFaultIds],
    violatedConstraintIds: [...session.violatedConstraintIds],
    createdAt: session.createdAt,
  };
}

function getActiveFaults(session: SimulatorSession) {
  const resolvedSet = new Set(session.resolvedFaultIds);
  // A fault's overrides stay active while IT is unresolved OR any dependency fault is unresolved
  return session.lab.faults.filter((fault) => {
    if (!resolvedSet.has(fault.id)) return true;
    return (fault.dependsOnFaultIds ?? []).some((depId) => !resolvedSet.has(depId));
  });
}

function applyOutputOverride(baseOutput: string, override: OutputOverride): string {
  if (override.mode === 'replace') {
    return override.output ?? '';
  }

  // patch-lines mode
  let lines = baseOutput.split('\n');
  for (const patch of override.linePatches ?? []) {
    const re = new RegExp(patch.match, 'i');
    if (patch.remove) {
      lines = lines.filter((line) => !re.test(line));
      continue;
    }
    let matched = false;
    lines = lines.map((line) => {
      if (!matched && re.test(line)) {
        matched = true;
        return patch.replace ?? line;
      }
      return line;
    });
    if (patch.append && patch.append.length > 0) {
      lines.push(...patch.append);
    }
  }
  return lines.join('\n');
}

function resolveBaselineOutput(
  session: SimulatorSession,
  deviceId: string,
  canonicalCmd: string
): { found: boolean; output: string } {
  const deviceBaseline = session.topology.baselineOutputs[deviceId] ?? {};
  // Exact match
  if (canonicalCmd in deviceBaseline) {
    return { found: true, output: deviceBaseline[canonicalCmd] };
  }
  // Case-insensitive match
  const lower = canonicalCmd.toLowerCase();
  for (const [k, v] of Object.entries(deviceBaseline)) {
    if (k.toLowerCase() === lower) {
      return { found: true, output: v };
    }
  }
  // Handle ping / traceroute variations with repeat/source flags (e.g. `ping 10.40.1.1 source lo0`)
  const pingOrTrace = lower.match(/^(ping|traceroute)(?:\s+vrf\s+\S+)?\s+(\S+)/);
  if (pingOrTrace) {
    const verb = pingOrTrace[1];
    const dest = pingOrTrace[2];
    const shortKey = lower.includes(' vrf ')
      ? `${verb} vrf ${lower.split(/\s+/)[2]} ${dest}`
      : `${verb} ${dest}`;
    for (const [k, v] of Object.entries(deviceBaseline)) {
      if (k.toLowerCase() === shortKey) {
        return { found: true, output: v };
      }
    }
    // Generic fallback for unknown ping/trace targets
    if (verb === 'ping') {
      return {
        found: true,
        output: `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${dest}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5)`,
      };
    }
    return {
      found: true,
      output: `Type escape sequence to abort.\nTracing the route to ${dest}\n  1  *  *  *\n  2  *  *  *\n  3  *  *  *`,
    };
  }
  return { found: false, output: '' };
}

function executeExecCommand(
  session: SimulatorSession,
  device: DeviceSessionState,
  rawCmd: string
): { output: string; isError: boolean; cleared?: boolean } {
  const trimmed = rawCmd.trim();
  if (!trimmed) return { output: '', isError: false };

  if (trimmed.endsWith('?')) {
    const baselineCmds = Object.keys(session.topology.baselineOutputs[device.deviceId] ?? {});
    return { output: getContextHelp(device, baselineCmds, trimmed), isError: false };
  }

  const parsed = canonicalizeExecCommand(trimmed);
  const cmd = parsed.canonical;
  const top = device.modeStack[device.modeStack.length - 1];

  if (cmd === 'clear') {
    return { output: '', isError: false, cleared: true };
  }

  if (cmd === 'enable') {
    device.modeStack = [{ mode: 'priv-exec' }];
    return { output: '', isError: false };
  }

  if (cmd === 'disable') {
    device.modeStack = [{ mode: 'user-exec' }];
    return { output: '', isError: false };
  }

  if (cmd === 'exit' || cmd === 'logout') {
    if (top.mode === 'priv-exec') {
      device.modeStack = [{ mode: 'user-exec' }];
    }
    return { output: '', isError: false };
  }

  if (cmd === 'configure terminal') {
    if (top.mode === 'user-exec') {
      return { output: '% Invalid input detected at \'^\' marker.', isError: true };
    }
    device.modeStack.push({ mode: 'global-config' });
    return {
      output: 'Enter configuration commands, one per line.  End with CNTL/Z.',
      isError: false,
    };
  }

  if (cmd === 'write memory' || cmd === 'copy running-config startup-config') {
    device.startupConfig = renderRunningConfig(device.config);
    return {
      output:
        cmd === 'write memory'
          ? 'Building configuration...\n[OK]'
          : 'Destination filename [startup-config]? \nBuilding configuration...\n[OK]',
      isError: false,
    };
  }

  if (cmd.startsWith('terminal ')) {
    return { output: '', isError: false };
  }

  if (cmd === 'show running-config') {
    const rendered = `Building configuration...\n\nCurrent configuration :\n!\n${renderRunningConfig(device.config)}`;
    return { output: applyPipeFilter(rendered, parsed.pipe), isError: false };
  }

  if (cmd.startsWith('show running-config interface ')) {
    const ifArg = cmd.slice('show running-config interface '.length).trim();
    const header = normalizeBlockHeader(`interface ${ifArg}`);
    const block =
      device.config.blocks.find((b) => normalizeBlockHeader(b.header).toLowerCase() === header.toLowerCase()) ??
      undefined;
    if (!block) {
      return {
        output: `% Invalid input detected at '^' marker.`,
        isError: true,
      };
    }
    const blockLines = [block.header, ...block.lines.map((l) => ` ${l}`), 'end'];
    const rendered = `Building configuration...\n\nCurrent configuration :\n!\n${blockLines.join('\n')}`;
    return { output: applyPipeFilter(rendered, parsed.pipe), isError: false };
  }

  if (cmd === 'show startup-config') {
    const rendered = `Using ${device.startupConfig.length} bytes\n!\n${device.startupConfig}`;
    return { output: applyPipeFilter(rendered, parsed.pipe), isError: false };
  }

  if (cmd === 'show version') {
    const devMeta = session.topology.devices.find((d) => d.id === device.deviceId);
    const ver = `Cisco IOS XE Software, Version 17.09.04a\n${device.hostname} uptime is 2 days, 14 hours, 22 minutes\nPlatform: ${devMeta?.platform ?? 'Cisco IOS-XE'}\nConfiguration register is 0x2102`;
    return { output: applyPipeFilter(ver, parsed.pipe), isError: false };
  }

  // Resolve baseline output for show / ping / traceroute
  const baseline = resolveBaselineOutput(session, device.deviceId, cmd);
  let output = baseline.output;
  let matchedAnyOverride = false;

  const activeFaults = getActiveFaults(session);
  // Layer overrides: patch-lines stack cleanly; for `replace`, earlier unresolved faults take priority
  let replacedByActiveFault = false;
  for (const fault of activeFaults) {
    for (const ov of fault.activeOutputOverrides) {
      if (ov.deviceId !== device.deviceId) continue;
      let re: RegExp;
      try {
        re = new RegExp(ov.commandPattern, 'i');
      } catch {
        continue;
      }
      if (!re.test(cmd)) continue;
      matchedAnyOverride = true;
      if (ov.mode === 'replace') {
        if (!replacedByActiveFault) {
          output = ov.output ?? '';
          replacedByActiveFault = true;
        }
      } else {
        output = applyOutputOverride(output, ov);
      }
    }
  }

  if (!baseline.found && !matchedAnyOverride) {
    if (cmd.startsWith('show ') || cmd.startsWith('ping') || cmd.startsWith('traceroute')) {
      return {
        output: `% Invalid input detected — unsupported or unknown command "${trimmed}". Type "?" for available commands.`,
        isError: true,
      };
    }
    return { output: "% Invalid input detected at '^' marker.", isError: true };
  }

  // Live config reflection for `show ip interface brief` if no active replace override hid it
  if (cmd === 'show ip interface brief' && !replacedByActiveFault) {
    output = patchShowIpIntBriefFromConfig(output, device.config);
  }

  return {
    output: applyPipeFilter(output, parsed.pipe),
    isError: false,
  };
}

/**
 * Executes a single Cisco IOS CLI command on the specified device, mutating session state
 * and returning rendered output, any newly triggered syslog-on-resolve messages, and prompt.
 */
export function executeCommand(
  session: SimulatorSession,
  deviceId: string,
  rawInput: string
): CommandExecutionResult {
  const device = session.devices[deviceId];
  if (!device) {
    return {
      output: `% Unknown device "${deviceId}".`,
      syslogs: [],
      prompt: '>',
      mode: 'priv-exec',
      newlyResolvedFaultIds: [],
      isError: true,
    };
  }

  const trimmed = rawInput.replace(/\r?\n/g, '').trim();
  const currentFrame = device.modeStack[device.modeStack.length - 1] ?? { mode: 'priv-exec' };

  if (trimmed && !trimmed.endsWith('?')) {
    device.commandHistory.push(trimmed);
    if (device.commandHistory.length > 100) device.commandHistory.shift();
  }

  // Handle Ctrl+Z (\x1a) or `end` inside config modes
  if (trimmed === '\x1a' || (trimmed.toLowerCase() === 'end' && !isExecMode(currentFrame.mode))) {
    device.modeStack = [{ mode: 'priv-exec' }];
    return {
      output: '',
      syslogs: [
        `%SYS-5-CONFIG_I: Configured from console by console`,
      ],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: 'priv-exec',
      newlyResolvedFaultIds: [],
      isError: false,
    };
  }

  // Handle empty Enter
  if (!trimmed) {
    return {
      output: '',
      syslogs: [],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: currentFrame.mode,
      newlyResolvedFaultIds: [],
      isError: false,
    };
  }

  // Handle EXEC modes
  if (isExecMode(currentFrame.mode)) {
    const res = executeExecCommand(session, device, trimmed);
    return {
      output: res.output,
      syslogs: [],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: device.modeStack[device.modeStack.length - 1].mode,
      newlyResolvedFaultIds: [],
      isError: res.isError,
      cleared: res.cleared,
    };
  }

  // Handle `?` inside config mode
  if (trimmed.endsWith('?')) {
    const baselineCmds = Object.keys(session.topology.baselineOutputs[deviceId] ?? {});
    return {
      output: getContextHelp(device, baselineCmds, trimmed),
      syslogs: [],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: currentFrame.mode,
      newlyResolvedFaultIds: [],
      isError: false,
    };
  }

  // Handle `do <exec-cmd>` inside any config mode
  if (/^do\s+/i.test(trimmed)) {
    const innerExec = trimmed.slice(3).trim();
    const savedStack = device.modeStack;
    device.modeStack = [{ mode: 'priv-exec' }];
    const res = executeExecCommand(session, device, innerExec);
    device.modeStack = savedStack;
    return {
      output: res.output,
      syslogs: [],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: currentFrame.mode,
      newlyResolvedFaultIds: [],
      isError: res.isError,
      cleared: res.cleared,
    };
  }

  // Config mode command expansion & submode transitions
  const expanded = expandConfigCommand(trimmed);
  const transition = resolveSubmodeTransition(device.modeStack, expanded);

  if (transition.action === 'pop') {
    if (device.modeStack.length > 1) {
      device.modeStack.pop();
    }
    return {
      output: '',
      syslogs: [],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: device.modeStack[device.modeStack.length - 1].mode,
      newlyResolvedFaultIds: [],
      isError: false,
    };
  }

  if (transition.action === 'push') {
    const frame: ModeFrame = transition.frame;
    // Allow clean L1->L1 hopping without inflating modeStack infinitely
    if (
      device.modeStack.length >= 2 &&
      !frame.subContext &&
      !frame.nestedContext &&
      device.modeStack[1].mode !== 'global-config'
    ) {
      device.modeStack = [device.modeStack[0], { mode: 'global-config' }, frame];
    } else if (
      frame.nestedContext &&
      device.modeStack[device.modeStack.length - 1]?.nestedContext
    ) {
      device.modeStack[device.modeStack.length - 1] = frame;
    } else {
      device.modeStack.push(frame);
    }

    // Ensure the block exists in ConfigModel immediately (for `show run` visibility)
    if (frame.mode === 'config-if' || frame.mode === 'config-router' || frame.mode === 'config-ext-nacl' || frame.mode === 'config-std-nacl' || frame.mode === 'config-route-map' || frame.mode === 'config-vlan' || frame.mode === 'config-vrf' || frame.mode === 'config-dhcp' || frame.mode === 'config-cp' || frame.mode === 'config-pmap' || frame.mode === 'config-cmap' || frame.mode === 'config-sla' || frame.mode === 'config-wlan' || frame.mode === 'config-telemetry' || frame.mode === 'config-crypto' || frame.mode === 'config-flow' || frame.mode === 'config-tacacs' || frame.mode === 'config-fhs' || frame.mode === 'config-line') {
      applyConfigCommand(device.config, [{ mode: 'global-config' }], '');
      // Touching target list via empty upsert won't add blank lines; create block lazily on first subcommand
      // OR explicitly ensure block header exists for `vlan 20`, `interface ...`, etc.
      if (frame.context && !device.config.blocks.some((b) => b.header.toLowerCase() === frame.context!.toLowerCase())) {
        device.config.blocks.push({ header: frame.context, lines: [] });
      }
    }

    return {
      output: '',
      syslogs: [],
      prompt: formatPrompt(device.hostname, device.modeStack),
      mode: frame.mode,
      newlyResolvedFaultIds: [],
      isError: false,
    };
  }

  // Apply config mutation to live ConfigModel
  const prevResolved = new Set(session.resolvedFaultIds);
  const feedback = applyConfigCommand(device.config, device.modeStack, expanded);
  device.hostname = device.config.hostname || device.hostname;

  // Re-evaluate all faults & constraints
  const configs = getConfigsByDevice(session);
  const nextResolved = evaluateResolvedFaultIds(session.lab, configs);
  const nextViolated = evaluateViolatedConstraintIds(session.lab, configs);
  session.resolvedFaultIds = nextResolved;
  session.violatedConstraintIds = nextViolated;

  const newlyResolvedFaultIds = nextResolved.filter((id) => !prevResolved.has(id));
  const syslogs: string[] = [];
  for (const faultId of newlyResolvedFaultIds) {
    const fault = session.lab.faults.find((f) => f.id === faultId);
    if (fault?.syslogOnResolve?.message) {
      syslogs.push(fault.syslogOnResolve.message);
    }
  }

  return {
    output: feedback,
    syslogs,
    prompt: formatPrompt(device.hostname, device.modeStack),
    mode: device.modeStack[device.modeStack.length - 1].mode,
    newlyResolvedFaultIds,
    isError: false,
  };
}

/**
 * Resets a single device back to its initial broken config and Priv-EXEC mode.
 */
export function resetDevice(session: SimulatorSession, deviceId: string): void {
  const device = session.devices[deviceId];
  if (!device) return;
  device.config = parseRunningConfig(device.initialBrokenConfig);
  device.hostname = device.config.hostname || device.hostname;
  device.startupConfig = device.initialBrokenConfig;
  device.modeStack = [{ mode: 'priv-exec' }];
  const configs = getConfigsByDevice(session);
  session.resolvedFaultIds = evaluateResolvedFaultIds(session.lab, configs);
  session.violatedConstraintIds = evaluateViolatedConstraintIds(session.lab, configs);
}

/**
 * Resets all devices in the lab session to their initial broken state.
 */
export function resetLab(session: SimulatorSession): void {
  for (const deviceId of Object.keys(session.devices)) {
    resetDevice(session, deviceId);
  }
}

/**
 * Computes a concise unified line diff between a device's initial broken config and live config.
 */
export function computeConfigDiff(beforeRaw: string, afterRaw: string): ConfigDiffLine[] {
  const beforeLines = beforeRaw.replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd());
  const afterLines = afterRaw.replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd());

  if (beforeLines.join('\n') === afterLines.join('\n')) {
    return [];
  }

  // Standard LCS dynamic programming table (configs are small: ~40–120 lines)
  const m = beforeLines.length;
  const n = afterLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] =
        beforeLines[i] === afterLines[j]
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const full: ConfigDiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (beforeLines[i] === afterLines[j]) {
      full.push({ kind: 'context', text: beforeLines[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      full.push({ kind: 'removed', text: beforeLines[i] });
      i += 1;
    } else {
      full.push({ kind: 'added', text: afterLines[j] });
      j += 1;
    }
  }
  while (i < m) {
    full.push({ kind: 'removed', text: beforeLines[i] });
    i += 1;
  }
  while (j < n) {
    full.push({ kind: 'added', text: afterLines[j] });
    j += 1;
  }

  // Keep changed lines plus 1 line of surrounding context
  const keep = new Set<number>();
  full.forEach((line, idx) => {
    if (line.kind !== 'context') {
      keep.add(Math.max(0, idx - 1));
      keep.add(idx);
      keep.add(Math.min(full.length - 1, idx + 1));
    }
  });
  return full.filter((_l, idx) => keep.has(idx));
}

/**
 * Evaluates all faults and constraints on a SimulatorSession and returns full/partial score,
 * per-fault root-cause debriefs, and per-device config diffs.
 */
export function gradeLabSession(session: SimulatorSession): TroubleshootingLabGradeResult {
  const configs = getConfigsByDevice(session);
  const faultResults: FaultGradeResult[] = session.lab.faults.map((fault) => ({
    faultId: fault.id,
    title: fault.title,
    topicId: fault.topicId,
    deviceIds: fault.deviceIds,
    resolved: evaluateConfigAssertion(fault.resolutionChecks, configs),
    rootCause: fault.rootCause,
    verificationCommand: fault.verificationCommand,
    verificationDeviceId: fault.verificationDeviceId,
    debriefExplanation: fault.debriefExplanation,
    fixCommands: fault.fixCommands,
  }));

  const constraintResults: ConstraintGradeResult[] = (session.lab.constraintChecks ?? []).map(
    (c) => ({
      constraintId: c.id,
      description: c.description,
      violated: evaluateConfigAssertion(c.violationCheck, configs),
      penaltyMode: c.penaltyMode ?? 'fail-lab',
    })
  );

  const resolvedFaultCount = faultResults.filter((f) => f.resolved).length;
  const totalFaultCount = faultResults.length;
  const violatedList = constraintResults.filter((c) => c.violated);
  const violatedConstraints = violatedList.length;

  let scorePercent =
    totalFaultCount > 0 ? Math.round((resolvedFaultCount / totalFaultCount) * 100) : 0;

  if (violatedList.some((c) => c.penaltyMode === 'fail-lab')) {
    scorePercent = Math.min(scorePercent, 40);
  } else if (violatedList.some((c) => c.penaltyMode === 'deduct-half')) {
    scorePercent = Math.round(scorePercent * 0.5);
  }

  const passed = resolvedFaultCount === totalFaultCount && violatedConstraints === 0;

  const configDiffByDevice: Record<string, ConfigDiffLine[]> = {};
  for (const [devId, dev] of Object.entries(session.devices)) {
    const diff = computeConfigDiff(dev.initialBrokenConfig, renderRunningConfig(dev.config));
    if (diff.length > 0) {
      configDiffByDevice[devId] = diff;
    }
  }

  return {
    labId: session.lab.id,
    title: session.lab.title,
    scorePercent,
    passed,
    resolvedFaultCount,
    totalFaultCount,
    violatedConstraints,
    faultResults,
    constraintResults,
    configDiffByDevice,
  };
}
