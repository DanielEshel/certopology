import type { CliMode, ConfigModel, DeviceSessionState, ModeFrame } from './types';
import { normalizeBlockHeader, normalizeInterfaceName } from './configModel';

export interface PipeFilter {
  op: 'include' | 'exclude' | 'begin' | 'section';
  pattern: string;
}

export interface ParsedExecCommand {
  canonical: string;
  raw: string;
  pipe?: PipeFilter;
}

/**
 * Formats the Cisco IOS prompt for the device's current mode stack.
 */
export function formatPrompt(hostname: string, modeStack: ModeFrame[]): string {
  const top = modeStack[modeStack.length - 1]?.mode ?? 'priv-exec';
  switch (top) {
    case 'user-exec':
      return `${hostname}>`;
    case 'priv-exec':
      return `${hostname}#`;
    case 'global-config':
      return `${hostname}(config)#`;
    case 'config-if':
      return `${hostname}(config-if)#`;
    case 'config-router':
      return `${hostname}(config-router)#`;
    case 'config-router-af':
      return `${hostname}(config-router-af)#`;
    case 'config-router-af-if':
      return `${hostname}(config-router-af-interface)#`;
    case 'config-router-af-topo':
      return `${hostname}(config-router-af-topology)#`;
    case 'config-line':
      return `${hostname}(config-line)#`;
    case 'config-std-nacl':
      return `${hostname}(config-std-nacl)#`;
    case 'config-ext-nacl':
      return `${hostname}(config-ext-nacl)#`;
    case 'config-route-map':
      return `${hostname}(config-route-map)#`;
    case 'config-vlan':
      return `${hostname}(config-vlan)#`;
    case 'config-vrf':
      return `${hostname}(config-vrf)#`;
    case 'config-vrf-af':
      return `${hostname}(config-vrf-af)#`;
    case 'config-dhcp':
      return `${hostname}(dhcp-config)#`;
    case 'config-cp':
      return `${hostname}(config-cp)#`;
    case 'config-pmap':
      return `${hostname}(config-pmap)#`;
    case 'config-pmap-c':
      return `${hostname}(config-pmap-c)#`;
    case 'config-cmap':
      return `${hostname}(config-cmap)#`;
    case 'config-sla':
      return `${hostname}(config-ip-sla)#`;
    case 'config-wlan':
      return `${hostname}(config-wlan)#`;
    case 'config-telemetry':
      return `${hostname}(config-mdt-subscription)#`;
    case 'config-crypto':
      return `${hostname}(config-ikev2)#`;
    case 'config-flow':
      return `${hostname}(config-flow-monitor)#`;
    case 'config-tacacs':
      return `${hostname}(config-server-tacacs)#`;
    case 'config-fhs':
      return `${hostname}(config-nd-raguard)#`;
  }
}

export function isExecMode(mode: CliMode): boolean {
  return mode === 'user-exec' || mode === 'priv-exec';
}

const EXEC_TOP_COMMANDS = [
  'show',
  'ping',
  'traceroute',
  'configure terminal',
  'write memory',
  'copy running-config startup-config',
  'enable',
  'disable',
  'clear',
  'terminal',
  'exit',
  'end',
  'logout',
];

const SHOW_SUBCOMMANDS = [
  'show running-config',
  'show startup-config',
  'show ip interface brief',
  'show ip interface',
  'show ip route',
  'show ip protocols',
  'show ip ospf',
  'show ip ospf neighbor',
  'show ip ospf interface brief',
  'show ip ospf interface',
  'show ip ospf database',
  'show ip eigrp neighbors',
  'show ip eigrp topology',
  'show ip eigrp interfaces detail',
  'show ip bgp',
  'show ip bgp summary',
  'show ip bgp neighbors',
  'show bgp vpnv4 unicast all',
  'show bgp vpnv4 unicast all summary',
  'show ip prefix-list',
  'show route-map',
  'show ip policy',
  'show ip nat translations',
  'show ip nat statistics',
  'show ip dhcp binding',
  'show ip dhcp pool',
  'show ip dhcp snooping',
  'show ip arp inspection',
  'show ip sla summary',
  'show ip sla statistics',
  'show track',
  'show ip ssh',
  'show ip nhrp',
  'show dmvpn',
  'show crypto ikev2 sa',
  'show crypto ipsec sa',
  'show mpls ldp neighbor',
  'show mpls interfaces',
  'show mpls forwarding-table',
  'show vrf detail',
  'show bfd neighbors',
  'show access-lists',
  'show vlan brief',
  'show interfaces trunk',
  'show interfaces',
  'show etherchannel summary',
  'show spanning-tree',
  'show standby brief',
  'show port-security interface',
  'show cdp neighbors',
  'show lldp neighbors',
  'show power inline',
  'show ap summary',
  'show wlan summary',
  'show ipv6 interface brief',
  'show ipv6 route',
  'show ipv6 ospf neighbor',
  'show ipv6 dhcp binding',
  'show ipv6 nd raguard',
  'show ipv6 dhcp guard',
  'show ntp associations',
  'show ntp status',
  'show snmp user',
  'show logging',
  'show policy-map control-plane',
  'show policy-map interface',
  'show flow exporter',
  'show flow monitor',
  'show telemetry ietf subscription all',
  'show netconf-yang status',
  'show restconf',
  'show aaa servers',
  'show version',
];

const GLOBAL_CONFIG_COMMANDS = [
  'interface',
  'router ospf',
  'router ospfv3',
  'router eigrp',
  'router bgp',
  'ip route',
  'ipv6 route',
  'ipv6 unicast-routing',
  'ip access-list extended',
  'ip access-list standard',
  'ipv6 access-list',
  'ip prefix-list',
  'route-map',
  'ip nat inside source list',
  'ip dhcp pool',
  'ip dhcp excluded-address',
  'ip dhcp snooping',
  'ip arp inspection',
  'ip domain-name',
  'ip ssh version 2',
  'ip name-server',
  'ip sla',
  'track',
  'vlan',
  'vrf definition',
  'ip vrf',
  'line vty 0 4',
  'line console 0',
  'spanning-tree mode rapid-pvst',
  'spanning-tree vlan',
  'hostname',
  'logging host',
  'logging source-interface',
  'logging trap',
  'ntp server',
  'snmp-server group',
  'snmp-server user',
  'aaa new-model',
  'aaa authentication login',
  'tacacs server',
  'radius server',
  'control-plane',
  'class-map',
  'policy-map',
  'crypto ikev2 proposal',
  'crypto ikev2 keyring',
  'crypto ikev2 profile',
  'crypto ipsec transform-set',
  'crypto ipsec profile',
  'flow record',
  'flow exporter',
  'flow monitor',
  'telemetry ietf subscription',
  'netconf-yang',
  'restconf',
  'ip http secure-server',
  'ip http authentication local',
  'mpls ldp router-id',
  'bfd interval',
  'service password-encryption',
  'no ',
  'exit',
  'end',
];

/**
 * Splits a CLI line on an unquoted pipe (`|`) and parses IOS output filter syntax.
 */
export function splitPipeFilter(raw: string): { cmd: string; pipe?: PipeFilter } {
  const pipeIdx = raw.indexOf('|');
  if (pipeIdx < 0) {
    return { cmd: raw.trim() };
  }
  const cmd = raw.slice(0, pipeIdx).trim();
  const rhs = raw.slice(pipeIdx + 1).trim();
  const m = rhs.match(/^(\S+)\s+(.+)$/);
  if (!m) {
    return { cmd };
  }
  const verb = m[1].toLowerCase();
  const pattern = m[2].trim();
  if ('include'.startsWith(verb)) return { cmd, pipe: { op: 'include', pattern } };
  if ('exclude'.startsWith(verb)) return { cmd, pipe: { op: 'exclude', pattern } };
  if ('begin'.startsWith(verb)) return { cmd, pipe: { op: 'begin', pattern } };
  if ('section'.startsWith(verb)) return { cmd, pipe: { op: 'section', pattern } };
  return { cmd };
}

/**
 * Applies Cisco IOS `| include`, `| exclude`, `| begin`, or `| section` filtering to stdout.
 */
export function applyPipeFilter(output: string, pipe?: PipeFilter): string {
  if (!pipe || !pipe.pattern) return output;
  const lines = output.split('\n');
  let re: RegExp;
  try {
    re = new RegExp(pipe.pattern, 'i');
  } catch {
    re = new RegExp(pipe.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  switch (pipe.op) {
    case 'include':
      return lines.filter((l) => re.test(l)).join('\n');

    case 'exclude':
      return lines.filter((l) => !re.test(l)).join('\n');

    case 'begin': {
      const idx = lines.findIndex((l) => re.test(l));
      return idx >= 0 ? lines.slice(idx).join('\n') : '';
    }

    case 'section': {
      const result: string[] = [];
      let inSection = false;
      for (const line of lines) {
        const trimmed = line.trim();
        const isIndented = /^\s+/.test(line);
        if (!inSection) {
          if (re.test(line)) {
            inSection = true;
            result.push(line);
          }
        } else {
          if (isIndented || trimmed === '' || trimmed === '!') {
            if (trimmed === '!' && result.length > 0 && result[result.length - 1] !== '!') {
              inSection = false;
            } else {
              result.push(line);
            }
          } else if (re.test(line)) {
            result.push(line);
          } else {
            inSection = false;
          }
        }
      }
      return result.join('\n').trimEnd();
    }
  }
}

const TOKEN_ABBREV_DICT: Array<[string, string[]]> = [
  ['show', ['sh', 'sho', 'show']],
  ['running-config', ['run', 'runn', 'running', 'running-config']],
  ['startup-config', ['star', 'start', 'startup', 'startup-config']],
  ['interface', ['int', 'inte', 'inter', 'interf', 'interfa', 'interfac', 'interface']],
  ['interfaces', ['ints', 'interf', 'interfaces']],
  ['brief', ['br', 'bri', 'brie', 'brief']],
  ['route', ['ro', 'rou', 'rout', 'route']],
  ['protocols', ['prot', 'proto', 'protoc', 'protoco', 'protocols']],
  ['neighbor', ['nei', 'neig', 'neigh', 'neighb', 'neighbo', 'neighbor']],
  ['neighbors', ['neis', 'neighs', 'neighbors']],
  ['ospf', ['os', 'osp', 'ospf']],
  ['ospfv3', ['ospfv3']],
  ['eigrp', ['ei', 'eig', 'eigr', 'eigrp']],
  ['topology', ['top', 'topo', 'topol', 'topology']],
  ['bgp', ['bg', 'bgp']],
  ['summary', ['su', 'sum', 'summ', 'summa', 'summary']],
  ['database', ['da', 'dat', 'data', 'datab', 'database']],
  ['spanning-tree', ['sp', 'spa', 'span', 'spann', 'spanning', 'spanning-tree']],
  ['etherchannel', ['et', 'eth', 'ethe', 'ether', 'etherc', 'etherchannel']],
  ['trunk', ['tr', 'tru', 'trun', 'trunk']],
  ['vlan', ['vl', 'vla', 'vlan']],
  ['access-lists', ['acc', 'acce', 'acces', 'access', 'access-list', 'access-lists']],
  ['translations', ['tr', 'tra', 'tran', 'trans', 'translat', 'translations']],
  ['statistics', ['st', 'sta', 'stat', 'stati', 'statis', 'statistics']],
  ['binding', ['bi', 'bin', 'bind', 'bindi', 'binding']],
  ['associations', ['as', 'ass', 'asso', 'assoc', 'associ', 'associations']],
  ['standby', ['st', 'sta', 'stan', 'stand', 'standb', 'standby']],
  ['detail', ['de', 'det', 'deta', 'detai', 'detail']],
  ['snooping', ['sn', 'sno', 'snoo', 'snoop', 'snooping']],
  ['inspection', ['ins', 'insp', 'inspe', 'inspection']],
  ['forwarding-table', ['fo', 'for', 'forw', 'forwarding', 'forwarding-table']],
  ['dmvpn', ['dm', 'dmv', 'dmvp', 'dmvpn']],
  ['nhrp', ['nh', 'nhr', 'nhrp']],
  ['configure', ['conf', 'confi', 'config', 'configu', 'configur', 'configure']],
  ['terminal', ['t', 'te', 'ter', 'term', 'termi', 'termin', 'termina', 'terminal']],
  ['memory', ['m', 'me', 'mem', 'memo', 'memor', 'memory']],
  ['traceroute', ['tr', 'tra', 'trac', 'trace', 'tracer', 'traceroute']],
  ['prefix-list', ['pr', 'pre', 'pref', 'prefi', 'prefix', 'prefix-list']],
  ['route-map', ['route-m', 'route-ma', 'route-map']],
  ['port-security', ['port-s', 'port-sec', 'port-security']],
];

function expandExecToken(tok: string, prevTok?: string, prevPrevTok?: string): string {
  const lower = tok.toLowerCase();
  if (lower === 'sh' || lower === 'sho') return 'show';
  if (lower === 'wr') return 'write';
  if (lower === 'conf') return 'configure';
  if (lower === 't' && prevTok === 'configure') return 'terminal';
  if (lower === 'run' || lower === 'runn' || lower === 'running') {
    if (prevTok === 'show' || prevTok === 'copy') return 'running-config';
  }
  if (lower === 'start' || lower === 'star' || lower === 'startup') {
    if (prevTok === 'show' || prevTok === 'copy' || prevTok === 'running-config') return 'startup-config';
  }
  if (lower === 'tr' && prevTok === 'show') return 'track';
  if (lower === 'int' && prevTok === 'show' && prevPrevTok === undefined) return 'interfaces';
  if (prevTok === 'show' && prevTok !== undefined) {
    if (/^vl/i.test(lower)) return 'vlan';
    if (/^sp/i.test(lower)) return 'spanning-tree';
    if (/^et/i.test(lower)) return 'etherchannel';
    if (/^ac/i.test(lower)) return 'access-lists';
    if (/^dm/i.test(lower)) return 'dmvpn';
    if (/^st/i.test(lower) && 'standby'.startsWith(lower)) return 'standby';
    if (/^lo/i.test(lower)) return 'logging';
    if (/^po/i.test(lower) && lower.startsWith('port')) return 'port-security';
    if (/^po/i.test(lower) && lower.startsWith('pol')) return 'policy-map';
  }
  if (prevTok === 'ip') {
    if (/^int/i.test(lower)) return 'interface';
    if (/^ro/i.test(lower)) return 'route';
    if (/^os/i.test(lower)) return 'ospf';
    if (/^ei/i.test(lower)) return 'eigrp';
    if (/^bg/i.test(lower)) return 'bgp';
    if (/^pref/i.test(lower)) return 'prefix-list';
    if (/^pr/i.test(lower)) return 'protocols';
    if (/^nh/i.test(lower)) return 'nhrp';
    if (/^po/i.test(lower)) return 'policy';
  }
  if (prevTok === 'ipv6') {
    if (/^int/i.test(lower)) return 'interface';
    if (/^ro/i.test(lower)) return 'route';
    if (/^os/i.test(lower)) return 'ospf';
  }
  if (prevTok === 'interface' || prevTok === 'interfaces') {
    if (/^br/i.test(lower)) return 'brief';
    if (/^tr/i.test(lower)) return 'trunk';
  }
  if (prevTok === 'running-config' || prevTok === 'startup-config') {
    if (/^int/i.test(lower)) return 'interface';
  }
  if (prevTok === 'ospf' || prevTok === 'bgp' || prevTok === 'ldp' || prevTok === 'bfd' || prevTok === 'cdp' || prevTok === 'lldp') {
    if (/^nei/i.test(lower)) return prevTok === 'cdp' || prevTok === 'lldp' || prevTok === 'bgp' ? 'neighbors' : 'neighbor';
    if (/^int/i.test(lower)) return 'interface';
    if (/^da/i.test(lower)) return 'database';
    if (/^su/i.test(lower)) return 'summary';
  }
  if (prevTok === 'eigrp') {
    if (/^nei/i.test(lower)) return 'neighbors';
    if (/^top/i.test(lower)) return 'topology';
    if (/^int/i.test(lower)) return 'interfaces';
  }
  if (prevTok === 'vlan' || prevTok === 'etherchannel' || prevTok === 'standby') {
    if (/^br/i.test(lower)) return 'brief';
    if (/^su/i.test(lower)) return 'summary';
  }
  if (prevTok === 'nat') {
    if (/^tr/i.test(lower)) return 'translations';
    if (/^st/i.test(lower)) return 'statistics';
  }
  if (prevTok === 'dhcp') {
    if (/^bi/i.test(lower)) return 'binding';
    if (/^sn/i.test(lower)) return 'snooping';
  }
  if (prevTok === 'ntp') {
    if (/^as/i.test(lower)) return 'associations';
    if (/^st/i.test(lower)) return 'status';
  }
  if (prevTok === 'mpls' && /^for/i.test(lower)) return 'forwarding-table';
  if (prevTok === 'all' && /^sum/i.test(lower)) return 'summary';
  if (prevTok === 'arp' && /^ins/i.test(lower)) return 'inspection';
  if (prevTok === 'policy-map' && /^con/i.test(lower)) return 'control-plane';
  if (prevTok === 'control-plane') return lower;
  for (const [canonical, forms] of TOKEN_ABBREV_DICT) {
    if (forms.includes(lower) && (canonical === 'show' || canonical === 'running-config' || canonical === 'startup-config')) {
      return canonical;
    }
  }
  return lower;
}

/**
 * Expands Cisco EXEC command abbreviations (e.g. 'sh ip int br' -> 'show ip interface brief',
 * 'sh ip os nei' -> 'show ip ospf neighbor', 'sh int g0/0' -> 'show interfaces gigabitethernet0/0').
 */
export function canonicalizeExecCommand(rawInput: string): ParsedExecCommand {
  const { cmd, pipe } = splitPipeFilter(rawInput);
  const trimmed = cmd.trim().replace(/\s+/g, ' ');
  if (!trimmed) return { canonical: '', raw: rawInput, pipe };

  const tokens = trimmed.split(' ');
  const out: string[] = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (i === 0 && /^tr(?:ac|ace|acer|acero|acerou|acerout|aceroute)?$/i.test(t) && tokens.length > 1) {
      out.push('traceroute');
      continue;
    }
    if (i === 0 && /^wr(?:i|it|ite)?$/i.test(t)) {
      out.push('write');
      continue;
    }
    const expanded = expandExecToken(t, out[i - 1], out[i - 2]);
    // Normalize interface name args after `interface` / `interfaces` / `port-security interface`
    if (
      (out[i - 1] === 'interface' || out[i - 1] === 'interfaces') &&
      /^(?:gi|gig|g|fa|f|te|se|lo|po|tu|vl|eth|e)\d/i.test(t)
    ) {
      out.push(normalizeInterfaceName(t).toLowerCase());
      continue;
    }
    out.push(expanded);
  }

  let canonical = out.join(' ');
  // Normalize aliases
  if (canonical === 'show int brief' || canonical === 'show interfaces brief') {
    canonical = 'show ip interface brief';
  }
  if (canonical === 'show ip int br') canonical = 'show ip interface brief';
  if (canonical === 'show int trunk') canonical = 'show interfaces trunk';
  if (canonical === 'show ip eigrp neighbor') canonical = 'show ip eigrp neighbors';
  if (canonical === 'show ip ospf neighbors') canonical = 'show ip ospf neighbor';
  if (canonical === 'show access-list') canonical = 'show access-lists';
  if (canonical === 'show cdp neighbor') canonical = 'show cdp neighbors';
  if (canonical === 'show lldp neighbor') canonical = 'show lldp neighbors';
  if (canonical === 'show bfd neighbor') canonical = 'show bfd neighbors';
  if (canonical === 'show mpls ldp neighbors') canonical = 'show mpls ldp neighbor';
  if (canonical === 'show ip route summary' || canonical === 'show ip route') {
    // keep exact
  }
  if (canonical === 'show ip bgp sum') canonical = 'show ip bgp summary';
  if (canonical === 'show ip interface brief'.replace('interface', 'interfaces')) {
    canonical = 'show ip interface brief';
  }
  if (canonical === 'show running') canonical = 'show running-config';
  if (canonical === 'show startup') canonical = 'show startup-config';
  if (canonical === 'show ip ospf int br' || canonical === 'show ip ospf interfaces brief') {
    canonical = 'show ip ospf interface brief';
  }
  if (canonical === 'show bgp vpnv4 uni all sum') canonical = 'show bgp vpnv4 unicast all summary';
  if (canonical === 'show bgp vpnv4 uni all') canonical = 'show bgp vpnv4 unicast all';
  if (canonical === 'show ip dhcp bin') canonical = 'show ip dhcp binding';
  if (canonical === 'show ip nat trans') canonical = 'show ip nat translations';
  if (canonical === 'show ip protocols' || canonical === 'show ip proto') {
    canonical = 'show ip protocols';
  }
  if (canonical === 'show ip route' || canonical === 'show ip routes') {
    canonical = 'show ip route';
  }
  if (canonical === 'write' || canonical === 'write mem' || canonical === 'write memory') {
    canonical = 'write memory';
  }
  if (canonical === 'copy run start' || canonical === 'copy running-config startup-config') {
    canonical = 'copy running-config startup-config';
  }
  if (canonical === 'configure' || canonical === 'configure terminal' || canonical === 'conf t') {
    canonical = 'configure terminal';
  }
  if (canonical === 'en' || canonical === 'ena' || canonical === 'enab' || canonical === 'enable') {
    canonical = 'enable';
  }
  if (canonical === 'dis' || canonical === 'disable') {
    canonical = 'disable';
  }
  if (canonical === 'ex' || canonical === 'exi' || canonical === 'exit') {
    canonical = 'exit';
  }

  return { canonical, raw: rawInput, pipe };
}

/**
 * Attempts to expand a config-mode command abbreviation (e.g. `int g0/1` -> `interface GigabitEthernet0/1`,
 * `no shut` -> `no shutdown`, `ip add ...` -> `ip address ...`, `sw mode trunk` -> `switchport mode trunk`).
 */
export function expandConfigCommand(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';

  // Handle `int range` or `int <name>`
  const intMatch = trimmed.match(/^(?:int|inte|inter|interf|interface)\s+(.+)$/i);
  if (intMatch) {
    return `interface ${normalizeInterfaceName(intMatch[1])}`;
  }

  // Handle `no shut`
  if (/^no\s+shut(?:d|do|dow|down)?$/i.test(trimmed)) return 'no shutdown';
  if (/^shut(?:d|do|dow|down)?$/i.test(trimmed)) return 'shutdown';

  // Common shorthands
  const replacements: Array<[RegExp, string]> = [
    [/^ip\s+add(?:r|re|res|ress)?\s+/i, 'ip address '],
    [/^desc(?:r|ri|rip|ript|ripti|riptio|ription)?\s+/i, 'description '],
    [/^sw(?:i|it|itc|itch|itchp|itchpo|itchpor|itchport)?\s+/i, 'switchport '],
    [/^net(?:w|wo|wor|work)?\s+/i, 'network '],
    [/^nei(?:g|gh|ghb|ghbo|ghbor)?\s+/i, 'neighbor '],
    [/^pass(?:i|iv|ive|ive-|ive-i|ive-in|ive-int|ive-inte|ive-inter|ive-interf|ive-interface)?\s+/i, 'passive-interface '],
    [/^no\s+pass(?:i|iv|ive|ive-.*)?\s+/i, 'no passive-interface '],
    [/^enc(?:a|ap|aps|apsu|apsul|apsula|apsulat|apsulati|apsulatio|apsulation)?\s+dot1q\s+/i, 'encapsulation dot1Q '],
    [/^redist(?:r|ri|rib|ribu|ribut|ribute)?\s+/i, 'redistribute '],
    [/^af-int(?:e|er|erf|erfa|erfac|erface)?\s+/i, 'af-interface '],
    [/^addr(?:e|es|ess|ess-|ess-f|ess-fa|ess-fam|ess-fami|ess-famil|ess-family)?\s+/i, 'address-family '],
    [/^topo(?:l|lo|log|logy)?\s+/i, 'topology '],
    [/^exit-af-int\S*$/i, 'exit-af-interface'],
    [/^exit-af-top\S*$/i, 'exit-af-topology'],
    [/^exit-addr\S*$/i, 'exit-address-family'],
    [/^no\s+ip\s+split-h\S*\s+/i, 'no ip split-horizon '],
    [/^no\s+ip\s+next-h\S*\s+/i, 'no ip next-hop-self '],
    [/^ip\s+route-m\S*\s+/i, 'route-map '],
  ];

  let result = trimmed;
  for (const [re, rep] of replacements) {
    if (re.test(result)) {
      result = result.replace(re, rep);
    }
  }

  // Normalize interface name if `passive-interface g0/1` or `af-interface g0/1`
  const piMatch = result.match(/^(no\s+)?(passive-interface|af-interface)\s+(\S+)$/i);
  if (piMatch && piMatch[3].toLowerCase() !== 'default') {
    result = `${piMatch[1] ?? ''}${piMatch[2]} ${normalizeInterfaceName(piMatch[3])}`;
  }

  // Normalize interface name inside `switchport` / `ip access-list` etc.
  return result;
}

/**
 * Checks if a config-mode command enters a submode and returns the pushed ModeFrame.
 */
export function resolveSubmodeTransition(
  modeStack: ModeFrame[],
  expandedCmd: string
): { action: 'push'; frame: ModeFrame } | { action: 'pop' } | { action: 'pop-to-global' } | { action: 'none' } {
  const top = modeStack[modeStack.length - 1];
  if (!top) return { action: 'none' };

  const lower = expandedCmd.toLowerCase();

  // Nested exit keywords
  if (lower === 'exit-af-interface' && top.mode === 'config-router-af-if') {
    return { action: 'pop' };
  }
  if (lower === 'exit-af-topology' && top.mode === 'config-router-af-topo') {
    return { action: 'pop' };
  }
  if (lower === 'exit-address-family' && (top.mode === 'config-router-af' || top.mode === 'config-vrf-af')) {
    return { action: 'pop' };
  }
  if (lower === 'exit') {
    return { action: 'pop' };
  }

  // Global config -> Level 1 submodes (also allow hopping directly from one L1 submode to another in IOS)
  const canHopL1 =
    top.mode === 'global-config' ||
    top.mode === 'config-if' ||
    top.mode === 'config-router' ||
    top.mode === 'config-line' ||
    top.mode === 'config-std-nacl' ||
    top.mode === 'config-ext-nacl' ||
    top.mode === 'config-route-map' ||
    top.mode === 'config-vlan' ||
    top.mode === 'config-vrf' ||
    top.mode === 'config-dhcp' ||
    top.mode === 'config-cp' ||
    top.mode === 'config-pmap' ||
    top.mode === 'config-cmap' ||
    top.mode === 'config-sla' ||
    top.mode === 'config-wlan' ||
    top.mode === 'config-telemetry' ||
    top.mode === 'config-crypto' ||
    top.mode === 'config-flow' ||
    top.mode === 'config-tacacs' ||
    top.mode === 'config-fhs';

  if (canHopL1) {
    if (/^interface\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-if', context: normalizeBlockHeader(expandedCmd) },
      };
    }
    if (/^(?:router\s+(?:ospf|ospfv3|eigrp|bgp|rip)|ipv6\s+router\s+ospf)\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-router', context: expandedCmd },
      };
    }
    if (/^ip\s+access-list\s+extended\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-ext-nacl', context: expandedCmd },
      };
    }
    if (/^ip\s+access-list\s+standard\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-std-nacl', context: expandedCmd },
      };
    }
    if (/^ipv6\s+access-list\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-ext-nacl', context: expandedCmd },
      };
    }
    if (/^route-map\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-route-map', context: expandedCmd },
      };
    }
    if (/^line\s+(?:vty|console|aux)\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-line', context: expandedCmd },
      };
    }
    if (/^vlan\s+\d+$/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-vlan', context: expandedCmd },
      };
    }
    if (/^(?:vrf\s+definition|ip\s+vrf)\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-vrf', context: expandedCmd },
      };
    }
    if (/^(?:ip|ipv6)\s+dhcp\s+pool\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-dhcp', context: expandedCmd },
      };
    }
    if (/^control-plane$/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-cp', context: 'control-plane' },
      };
    }
    if (/^policy-map\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-pmap', context: expandedCmd },
      };
    }
    if (/^class-map\s+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-cmap', context: expandedCmd },
      };
    }
    if (/^ip\s+sla\s+\d+$/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-sla', context: expandedCmd },
      };
    }
    if (/^wlan\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-wlan', context: expandedCmd },
      };
    }
    if (/^telemetry\s+ietf\s+subscription\s+\d+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-telemetry', context: expandedCmd },
      };
    }
    if (/^crypto\s+(?:ikev2\s+(?:proposal|keyring|profile)|ipsec\s+(?:profile|transform-set))\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-crypto', context: expandedCmd },
      };
    }
    if (/^flow\s+(?:record|exporter|monitor)\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-flow', context: expandedCmd },
      };
    }
    if (/^(?:tacacs|radius)\s+server\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-tacacs', context: expandedCmd },
      };
    }
    if (/^ipv6\s+(?:nd\s+raguard|dhcp\s+guard)\s+policy\s+\S+/i.test(expandedCmd)) {
      return {
        action: 'push',
        frame: { mode: 'config-fhs', context: expandedCmd },
      };
    }
  }

  // Nested Level 2 transitions
  if (top.mode === 'config-router' && /^address-family\b/i.test(expandedCmd)) {
    return {
      action: 'push',
      frame: {
        mode: 'config-router-af',
        context: top.context,
        subContext: expandedCmd,
      },
    };
  }
  if (top.mode === 'config-vrf' && /^address-family\b/i.test(expandedCmd)) {
    return {
      action: 'push',
      frame: {
        mode: 'config-vrf-af',
        context: top.context,
        subContext: expandedCmd,
      },
    };
  }
  if (top.mode === 'config-pmap' && /^class\s+/i.test(expandedCmd)) {
    return {
      action: 'push',
      frame: {
        mode: 'config-pmap-c',
        context: top.context,
        subContext: expandedCmd,
      },
    };
  }
  if (top.mode === 'config-crypto' && /^peer\s+/i.test(expandedCmd)) {
    return {
      action: 'push',
      frame: {
        mode: 'config-crypto',
        context: top.context,
        subContext: expandedCmd,
      },
    };
  }

  // Nested Level 3 transitions (EIGRP Named Mode)
  if (
    (top.mode === 'config-router-af' ||
      top.mode === 'config-router-af-if' ||
      top.mode === 'config-router-af-topo') &&
    /^af-interface\s+/i.test(expandedCmd)
  ) {
    return {
      action: 'push',
      frame: {
        mode: 'config-router-af-if',
        context: top.context,
        subContext: top.subContext,
        nestedContext: normalizeBlockHeader(expandedCmd),
      },
    };
  }
  if (
    (top.mode === 'config-router-af' ||
      top.mode === 'config-router-af-if' ||
      top.mode === 'config-router-af-topo') &&
    /^topology\s+/i.test(expandedCmd)
  ) {
    return {
      action: 'push',
      frame: {
        mode: 'config-router-af-topo',
        context: top.context,
        subContext: top.subContext,
        nestedContext: expandedCmd,
      },
    };
  }

  return { action: 'none' };
}

/**
 * Provides Tab-completion candidates for the active device and CLI mode.
 */
export function getCompletions(device: DeviceSessionState, partialInput: string): string[] {
  const mode = device.modeStack[device.modeStack.length - 1]?.mode ?? 'priv-exec';
  const trimmedStart = partialInput.trimStart();
  const lower = trimmedStart.toLowerCase();

  let candidates: string[] = [];
  if (mode === 'user-exec' || mode === 'priv-exec') {
    candidates = [...EXEC_TOP_COMMANDS, ...SHOW_SUBCOMMANDS];
  } else if (lower.startsWith('do ')) {
    const rest = trimmedStart.slice(3);
    return getCompletions(
      { ...device, modeStack: [{ mode: 'priv-exec' }] },
      rest
    ).map((c) => `do ${c}`);
  } else if (mode === 'global-config') {
    candidates = [
      ...GLOBAL_CONFIG_COMMANDS,
      ...device.config.blocks
        .filter((b) => b.header.toLowerCase().startsWith('interface '))
        .map((b) => b.header),
    ];
  } else if (mode === 'config-if') {
    candidates = [
      'ip address',
      'ipv6 address',
      'description',
      'shutdown',
      'no shutdown',
      'ip mtu',
      'mtu',
      'ip ospf network point-to-point',
      'ip ospf network broadcast',
      'ip ospf hello-interval',
      'ip ospf dead-interval',
      'ip ospf cost',
      'ip ospf priority',
      'ip ospf mtu-ignore',
      'ip ospf authentication message-digest',
      'ip ospf message-digest-key',
      'ip ospf bfd',
      'switchport mode access',
      'switchport mode trunk',
      'switchport access vlan',
      'switchport voice vlan',
      'switchport trunk native vlan',
      'switchport trunk allowed vlan',
      'switchport port-security',
      'spanning-tree portfast',
      'spanning-tree bpduguard enable',
      'spanning-tree guard root',
      'channel-group',
      'standby',
      'ip nat inside',
      'ip nat outside',
      'ip helper-address',
      'ip access-group',
      'ip policy route-map',
      'ip verify unicast source reachable-via rx',
      'ip dhcp snooping trust',
      'ip arp inspection trust',
      'no ip split-horizon eigrp',
      'no ip next-hop-self eigrp',
      'ip nhrp authentication',
      'ip nhrp network-id',
      'ip nhrp nhs',
      'ip nhrp redirect',
      'ip nhrp shortcut',
      'tunnel protection ipsec profile',
      'tunnel mode gre multipoint',
      'tunnel source',
      'tunnel key',
      'vrf forwarding',
      'mpls ip',
      'bfd interval',
      'exit',
      'end',
    ];
  } else if (mode === 'config-router' || mode === 'config-router-af' || mode === 'config-router-af-topo') {
    candidates = [
      'network',
      'neighbor',
      'passive-interface',
      'no passive-interface',
      'router-id',
      'area',
      'redistribute',
      'default-information originate',
      'distance',
      'summary-address',
      'auto-summary',
      'no auto-summary',
      'address-family ipv4 unicast autonomous-system',
      'address-family ipv4',
      'address-family vpnv4',
      'af-interface',
      'topology base',
      'eigrp stub connected summary',
      'metric weights',
      'bfd all-interfaces',
      'bgp router-id',
      'exit-address-family',
      'exit-af-topology',
      'exit',
      'end',
    ];
  } else {
    candidates = ['permit', 'deny', 'match', 'set', 'no', 'do', 'exit', 'end'];
  }

  if (!lower) return Array.from(new Set(candidates)).slice(0, 14);
  return Array.from(
    new Set(candidates.filter((c) => c.toLowerCase().startsWith(lower)))
  );
}

/**
 * Formats Cisco-style `?` context help output for the active mode and partial command.
 */
export function getContextHelp(
  device: DeviceSessionState,
  baselineCommands: string[],
  partialInput: string
): string {
  const mode = device.modeStack[device.modeStack.length - 1]?.mode ?? 'priv-exec';
  const cleaned = partialInput.replace(/\?$/, '').trim();
  const baseMatches = getCompletions(device, cleaned);
  const extraShow =
    isExecMode(mode) && (!cleaned || 'show'.startsWith(cleaned.toLowerCase()) || cleaned.toLowerCase().startsWith('sh'))
      ? baselineCommands.filter((c) => !cleaned || c.toLowerCase().startsWith(cleaned.toLowerCase()))
      : [];
  const merged = Array.from(new Set([...baseMatches, ...extraShow])).sort();
  if (merged.length === 0) {
    return '% Unrecognized command';
  }
  return merged.map((cmd) => `  ${cmd}`).join('\n');
}

/**
 * Dynamically updates `show ip interface brief` output if the user mutated `shutdown`/`no shutdown`
 * or `ip address` on any interface in live running-config.
 */
export function patchShowIpIntBriefFromConfig(
  baselineOutput: string,
  config: ConfigModel
): string {
  if (!baselineOutput) return baselineOutput;
  const ifaceBlocks = config.blocks.filter((b) =>
    b.header.toLowerCase().startsWith('interface ')
  );
  if (ifaceBlocks.length === 0) return baselineOutput;

  const stateByIntf = new Map<string, { ip?: string; adminDown: boolean }>();
  for (const blk of ifaceBlocks) {
    const intfName = blk.header.replace(/^interface\s+/i, '').trim().toLowerCase();
    const adminDown = blk.lines.some((l) => l.trim().toLowerCase() === 'shutdown');
    const ipLine = blk.lines.find((l) => /^ip\s+address\s+\d+\.\d+\.\d+\.\d+/i.test(l.trim()));
    const ip = ipLine?.trim().split(/\s+/)[2];
    stateByIntf.set(intfName, { ip, adminDown });
  }

  return baselineOutput
    .split('\n')
    .map((line) => {
      const m = line.match(/^(\S+)(\s+)(\S+)(\s+)(YES|NO)(\s+)(\S+)(\s+)(administratively down|up|down)(\s+)(up|down)\s*$/i);
      if (!m) return line;
      const [, name, s1, oldIp, s2, yesNo, s3, method, s4, oldStatus, s5, oldProto] = m;
      const st = stateByIntf.get(normalizeInterfaceName(name).toLowerCase());
      if (!st) return line;
      const nextIp = st.ip ?? oldIp;
      const nextStatus = st.adminDown
        ? 'administratively down'
        : oldStatus.toLowerCase() === 'administratively down'
          ? 'up'
          : oldStatus;
      const nextProto = st.adminDown
        ? 'down'
        : oldStatus.toLowerCase() === 'administratively down'
          ? 'up'
          : oldProto;
      // Preserve column alignment reasonably
      const padIp = nextIp.padEnd(Math.max(oldIp.length, nextIp.length));
      const padStatus = nextStatus.padEnd(Math.max(oldStatus.length, nextStatus.length));
      return `${name}${s1}${padIp}${s2}${yesNo}${s3}${method}${s4}${padStatus}${s5}${nextProto}`;
    })
    .join('\n');
}
