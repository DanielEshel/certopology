export type LabType = 'build' | 'troubleshoot';

export type TroubleshootingDifficulty = 'foundational' | 'exam' | 'advanced';

export type TroubleshootingCertId = 'ccna-200-301' | 'ccnp-enarsi';

export type GoldenDeviceType =
  | 'router'
  | 'l3-switch'
  | 'l2-switch'
  | 'wlc'
  | 'firewall'
  | 'server'
  | 'host'
  | 'cloud';

export interface GoldenDevice {
  id: string;
  hostname: string;
  role: string;
  deviceType: GoldenDeviceType;
  platform: string;
  /** SVG diagram coordinate in 0..840 logical width */
  x: number;
  /** SVG diagram coordinate in 0..420 logical height */
  y: number;
  loopbackIp?: string;
  managementIp?: string;
  /** Complete, 100% working Cisco IOS/IOS-XE running-config */
  goldenConfig: string;
}

export interface GoldenLink {
  id: string;
  source: string;
  target: string;
  sourceIntf: string;
  targetIntf: string;
  subnet?: string;
  label?: string;
  linkType?: 'ethernet' | 'serial' | 'trunk' | 'port-channel';
}

export interface GoldenZone {
  id: string;
  label: string;
  sublabel?: string;
  color: 'emerald' | 'blue' | 'amber' | 'violet' | 'cyan' | 'rose' | 'zinc';
  nodeIds: string[];
  dashed?: boolean;
}

export interface GoldenTopology {
  id: string;
  name: string;
  description: string;
  certTracks: TroubleshootingCertId[];
  devices: GoldenDevice[];
  links: GoldenLink[];
  zones?: GoldenZone[];
  /**
   * Healthy baseline outputs keyed by deviceId -> canonical lowercase command -> stdout string.
   * Examples of keys: 'show ip interface brief', 'show ip route', 'show ip ospf neighbor',
   * 'ping 10.255.1.4', 'traceroute 10.40.1.1'.
   */
  baselineOutputs: Record<string, Record<string, string>>;
}

export type ConfigPatchAction =
  | 'replace-line'
  | 'remove-line'
  | 'add-line'
  | 'replace-block'
  | 'remove-block'
  | 'add-block';

export interface ConfigPatchOp {
  action: ConfigPatchAction;
  deviceId: string;
  /**
   * Optional IOS block header to scope line operations (e.g. 'interface GigabitEthernet0/1',
   * 'router ospf 1', 'router bgp 65100', 'ip access-list extended ACL-NAT').
   * Interface names are normalized automatically.
   */
  section?: string;
  /**
   * Optional regex string (case-insensitive) to match a target line (or block header for
   * replace-block / remove-block).
   */
  match?: string;
  /** Replacement line text (for replace-line) or new line text (for add-line). */
  value?: string;
  /** Optional regex string after which add-line / add-block inserts. */
  afterMatch?: string;
  /** Multi-line block content (header + indented lines) for replace-block / add-block. */
  lines?: string[];
}

export type ConfigAssertion =
  | {
      type: 'line-present';
      deviceId: string;
      /** Optional block header scope; if omitted searches global lines (or anywhere if anyScope: true). */
      section?: string;
      /** Case-insensitive regex matched against trimmed line. */
      pattern: string;
      flags?: string;
    }
  | {
      type: 'line-absent';
      deviceId: string;
      section?: string;
      pattern: string;
      flags?: string;
    }
  | {
      type: 'section-present';
      deviceId: string;
      /** Regex or exact header matched against block headers (normalized for interfaces). */
      section: string;
    }
  | {
      type: 'section-absent';
      deviceId: string;
      section: string;
    }
  | {
      type: 'line-before';
      deviceId: string;
      section: string;
      firstPattern: string;
      secondPattern: string;
      flags?: string;
    }
  | {
      type: 'all';
      checks: ConfigAssertion[];
    }
  | {
      type: 'any';
      checks: ConfigAssertion[];
    }
  | {
      type: 'not';
      check: ConfigAssertion;
    };

export interface OutputLinePatch {
  /** Case-insensitive regex matching a single line in baseline output. */
  match: string;
  /** Replacement line text (or empty string with remove: true to drop line). */
  replace?: string;
  remove?: boolean;
  /** Optional line(s) to append to output if match is not found or at end. */
  append?: string[];
}

export interface OutputOverride {
  deviceId: string;
  /**
   * Case-insensitive regex matched against the canonicalized EXEC command
   * (e.g. '^show ip ospf neighbor$', '^ping 10\\.40\\.1\\.1(?:\\s|$)').
   */
  commandPattern: string;
  mode: 'replace' | 'patch-lines';
  /** Full stdout replacement when mode === 'replace'. */
  output?: string;
  /** Targeted line mutations applied to baseline output when mode === 'patch-lines'. */
  linePatches?: OutputLinePatch[];
}

export interface TroubleshootingFault {
  id: string;
  /** Concise internal/debrief title (NEVER shown in ticket before submission!). */
  title: string;
  deviceIds: string[];
  topicId: string;
  /** Config patches applied to the golden topology to inject this fault. */
  configPatches: ConfigPatchOp[];
  /** Declarative checks supporting alternative valid Cisco IOS fixes via `any`. */
  resolutionChecks: ConfigAssertion;
  /** Output overrides active while this fault (or any dependency fault) remains unresolved. */
  activeOutputOverrides: OutputOverride[];
  /**
   * Optional IDs of prerequisite faults. While any prerequisite remains unresolved,
   * this fault's activeOutputOverrides remain active even if the user already fixed this fault
   * (models cascading failures across layers/protocols).
   */
  dependsOnFaultIds?: string[];
  /** Realistic Cisco IOS console syslog message emitted the moment this fault is resolved. */
  syslogOnResolve?: {
    deviceId: string;
    message: string;
  };
  /**
   * Exact CLI commands used by the automated playthrough test and shown in post-lab debrief.
   * Keyed by deviceId -> ordered array of CLI commands starting from Privileged EXEC (#).
   */
  fixCommands: Record<string, string[]>;
  rootCause: string;
  /** Primary verification command (e.g. 'show ip ospf neighbor' or 'ping 10.40.1.1'). */
  verificationCommand: string;
  verificationDeviceId: string;
  debriefExplanation: string;
}

export interface TroubleshootingConstraint {
  id: string;
  description: string;
  /** Evaluates to TRUE when the user has VIOLATED this constraint. */
  violationCheck: ConfigAssertion;
  penaltyMode?: 'fail-lab' | 'deduct-half';
}

export interface TroubleshootingTicket {
  /** Operational symptoms ONLY — zero root-cause or command leakage. */
  scenario: string;
  reportedSymptoms: string[];
  constraints: string[];
  successCriteria: string[];
  primaryDeviceIds?: string[];
}

export interface TroubleshootingLabDefinition {
  id: string;
  labType: 'troubleshoot';
  certId: TroubleshootingCertId;
  topicIds: string[];
  isCrossTopic: boolean;
  difficulty: TroubleshootingDifficulty;
  estimatedMinutes: number;
  /** Ticket title shown to candidate (MUST NOT leak root cause!). */
  title: string;
  baseTopologyId: string;
  ticket: TroubleshootingTicket;
  faults: TroubleshootingFault[];
  constraintChecks?: TroubleshootingConstraint[];
  progressiveHints: string[];
  /** Materialized deterministically by scripts/ts-labs/materialize-and-validate.ts. */
  initialBrokenConfigs?: Record<string, string>;
}

export interface TroubleshootingLabResultSummary {
  labId: string;
  title: string;
  topicIds: string[];
  difficulty: TroubleshootingDifficulty;
  scorePercent: number;
  passed: boolean;
  resolvedFaultCount: number;
  totalFaultCount: number;
  violatedConstraints: number;
}
