import type {
  GoldenTopology,
  TroubleshootingLabDefinition,
} from '../../types/troubleshooting-lab';

export type CliMode =
  | 'user-exec'
  | 'priv-exec'
  | 'global-config'
  | 'config-if'
  | 'config-router'
  | 'config-router-af'
  | 'config-router-af-if'
  | 'config-router-af-topo'
  | 'config-line'
  | 'config-std-nacl'
  | 'config-ext-nacl'
  | 'config-route-map'
  | 'config-vlan'
  | 'config-vrf'
  | 'config-vrf-af'
  | 'config-dhcp'
  | 'config-cp'
  | 'config-pmap'
  | 'config-pmap-c'
  | 'config-cmap'
  | 'config-sla'
  | 'config-wlan'
  | 'config-telemetry'
  | 'config-crypto'
  | 'config-flow'
  | 'config-tacacs'
  | 'config-fhs';

export interface ModeFrame {
  mode: CliMode;
  /** Header string of the active config block (e.g. 'interface GigabitEthernet0/0'). */
  context?: string;
  /** Optional nested sub-block header inside context (e.g. 'address-family ipv4 unicast autonomous-system 100'). */
  subContext?: string;
  /** Optional level-3 nested sub-block header (e.g. 'af-interface GigabitEthernet0/0' or 'topology base'). */
  nestedContext?: string;
}

export interface ConfigBlock {
  header: string;
  lines: string[];
  subBlocks?: ConfigBlock[];
}

export interface ConfigModel {
  hostname: string;
  globalLines: string[];
  blocks: ConfigBlock[];
}

export interface DeviceSessionState {
  deviceId: string;
  hostname: string;
  modeStack: ModeFrame[];
  initialBrokenConfig: string;
  config: ConfigModel;
  startupConfig: string;
  commandHistory: string[];
}

export interface SimulatorSession {
  topology: GoldenTopology;
  lab: TroubleshootingLabDefinition;
  devices: Record<string, DeviceSessionState>;
  resolvedFaultIds: string[];
  violatedConstraintIds: string[];
  createdAt: number;
}

export interface CommandExecutionResult {
  output: string;
  syslogs: string[];
  prompt: string;
  mode: CliMode;
  newlyResolvedFaultIds: string[];
  isError: boolean;
  cleared?: boolean;
}

export interface ConfigDiffLine {
  kind: 'context' | 'added' | 'removed';
  text: string;
}

export interface FaultGradeResult {
  faultId: string;
  title: string;
  topicId: string;
  deviceIds: string[];
  resolved: boolean;
  rootCause: string;
  verificationCommand: string;
  verificationDeviceId: string;
  debriefExplanation: string;
  fixCommands: Record<string, string[]>;
}

export interface ConstraintGradeResult {
  constraintId: string;
  description: string;
  violated: boolean;
  penaltyMode: 'fail-lab' | 'deduct-half';
}

export interface TroubleshootingLabGradeResult {
  labId: string;
  title: string;
  scorePercent: number;
  passed: boolean;
  resolvedFaultCount: number;
  totalFaultCount: number;
  violatedConstraints: number;
  faultResults: FaultGradeResult[];
  constraintResults: ConstraintGradeResult[];
  configDiffByDevice: Record<string, ConfigDiffLine[]>;
}
