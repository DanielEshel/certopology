import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_ASSURANCE_AUTO: GoldenTopology = {
  id: 'golden-assurance-auto',
  name: 'Network Assurance, Management & Automation',
  description:
    'Enterprise management and automation topology with Catalyst Center (NMS1), DHCPv4/v6 relay, SSHv2, SNMPv3, Syslog, NTP, Flexible NetFlow, IP SLA + Object Tracking, Model-Driven Telemetry, RESTCONF, and NETCONF-YANG.',
  certTracks: ['ccna-200-301', 'ccnp-enarsi'],
  devices: [
    {
      id: 'R1',
      hostname: 'R1',
      role: 'Core Edge & Telemetry Router',
      deviceType: 'router',
      platform: 'Cisco Catalyst 8300 / IOS-XE',
      x: 420,
      y: 190,
      loopbackIp: '10.255.4.1',
      managementIp: '10.99.0.1',
      goldenConfig: `hostname R1
!
ipv6 unicast-routing
ip domain name certopology.local
ip ssh version 2
username netadmin privilege 15 secret CiscoNetAdmin1
!
flow record FR-NETFLOW
 match ipv4 source address
 match ipv4 destination address
 match ipv4 protocol
 match transport source-port
 match transport destination-port
 collect counter bytes
 collect counter packets
 collect timestamp sys-uptime first
 collect timestamp sys-uptime last
!
flow exporter FE-CATC
 destination 10.99.0.10
 source GigabitEthernet0/0
 transport udp 2055
 export-protocol netflow-v9
!
flow monitor FM-NETFLOW
 record FR-NETFLOW
 exporter FE-CATC
 cache timeout active 60
!
track 10 ip sla 10 reachability
!
interface Loopback0
 ip address 10.255.4.1 255.255.255.255
!
interface GigabitEthernet0/0
 description Management Subnet to SW1 / NMS1
 ip address 10.99.0.1 255.255.255.0
 ipv6 address 2001:db8:99:0::1/64
 no shutdown
!
interface GigabitEthernet0/1
 description Branch WAN Link to R2
 ip address 10.99.12.1 255.255.255.252
 ip flow monitor FM-NETFLOW input
 ipv6 address 2001:db8:99:12::1/64
 no shutdown
!
router ospf 1
 router-id 10.255.4.1
 network 10.99.0.0 0.0.0.255 area 0
 network 10.99.12.0 0.0.0.3 area 0
 network 10.255.4.1 0.0.0.0 area 0
!
ipv6 route 2001:db8:99:20::/64 2001:db8:99:12::2
!
ip sla 10
 icmp-echo 10.99.0.10 source-interface GigabitEthernet0/0
 frequency 10
ip sla schedule 10 life forever start-time now
!
logging trap informational
logging source-interface GigabitEthernet0/0
logging host 10.99.0.10
ntp server 10.99.0.10
!
snmp-server group GRP-ADMIN v3 priv read V3READ write V3WRITE
snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha AuthPass123 priv aes 128 PrivPass123
snmp-server host 10.99.0.10 version 3 priv SNMP-ADMIN
!
no ip http server
ip http secure-server
ip http authentication local
netconf-yang
restconf
!
telemetry ietf subscription 101
 encoding encode-kvgpb
 filter xpath /process-cpu-ios-xe-oper:cpu-usage/cpu-utilization/five-seconds
 source-address 10.99.0.1
 stream yang-push
 update-policy periodic 3000
 receiver ip address 10.99.0.10 57500 protocol grpc-tcp
!
line vty 0 4
 login local
 transport input ssh
!
end`,
    },
    {
      id: 'R2',
      hostname: 'R2',
      role: 'Branch Access & DHCP Relay Router',
      deviceType: 'router',
      platform: 'Cisco Catalyst 8200 / IOS-XE',
      x: 680,
      y: 190,
      loopbackIp: '10.255.4.2',
      managementIp: '10.99.12.2',
      goldenConfig: `hostname R2
!
ipv6 unicast-routing
ip domain name certopology.local
ip ssh version 2
username netadmin privilege 15 secret CiscoNetAdmin1
!
flow record FR-NETFLOW
 match ipv4 source address
 match ipv4 destination address
 match ipv4 protocol
 collect counter bytes
 collect counter packets
!
flow exporter FE-CATC
 destination 10.99.0.10
 source GigabitEthernet0/0
 transport udp 2055
 export-protocol netflow-v9
!
flow monitor FM-NETFLOW
 record FR-NETFLOW
 exporter FE-CATC
 cache timeout active 60
!
track 10 ip sla 10 reachability
!
interface Loopback0
 ip address 10.255.4.2 255.255.255.255
!
interface GigabitEthernet0/0
 description WAN Uplink to R1
 ip address 10.99.12.2 255.255.255.252
 ipv6 address 2001:db8:99:12::2/64
 no shutdown
!
interface GigabitEthernet0/1
 description Branch Client LAN
 ip address 10.99.20.1 255.255.255.0
 ip helper-address 10.99.0.10
 ip flow monitor FM-NETFLOW input
 ipv6 address 2001:db8:99:20::1/64
 ipv6 nd managed-config-flag
 ipv6 dhcp relay destination 2001:db8:99:0::10
 no shutdown
!
router ospf 1
 router-id 10.255.4.2
 network 10.99.12.0 0.0.0.3 area 0
 network 10.99.20.0 0.0.0.255 area 0
 network 10.255.4.2 0.0.0.0 area 0
 passive-interface GigabitEthernet0/1
!
ipv6 route ::/0 2001:db8:99:12::1
!
ip sla 10
 icmp-echo 10.99.0.10 source-interface GigabitEthernet0/0
 frequency 10
ip sla schedule 10 life forever start-time now
!
logging trap informational
logging source-interface GigabitEthernet0/0
logging host 10.99.0.10
ntp server 10.99.0.10
!
snmp-server group GRP-ADMIN v3 priv read V3READ write V3WRITE
snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha AuthPass123 priv aes 128 PrivPass123
snmp-server host 10.99.0.10 version 3 priv SNMP-ADMIN
!
no ip http server
ip http secure-server
ip http authentication local
netconf-yang
restconf
!
line vty 0 4
 login local
 transport input ssh
!
end`,
    },
    {
      id: 'SW1',
      hostname: 'SW1',
      role: 'Campus Management Switch',
      deviceType: 'l3-switch',
      platform: 'Cisco Catalyst 9300',
      x: 150,
      y: 270,
      managementIp: '10.99.0.2',
      goldenConfig: `hostname SW1
!
ip domain name certopology.local
ip ssh version 2
username netadmin privilege 15 secret CiscoNetAdmin1
!
vlan 99
 name MANAGEMENT
!
interface GigabitEthernet0/1
 description Management Server NMS1
 switchport mode access
 switchport access vlan 99
 spanning-tree portfast
 no shutdown
!
interface GigabitEthernet0/2
 description Uplink to R1
 switchport mode access
 switchport access vlan 99
 no shutdown
!
interface Vlan99
 description Switch Management SVI
 ip address 10.99.0.2 255.255.255.0
 ipv6 address 2001:db8:99:0::2/64
 no shutdown
!
ip default-gateway 10.99.0.1
!
logging trap informational
logging source-interface Vlan99
logging host 10.99.0.10
ntp server 10.99.0.10
!
snmp-server group GRP-ADMIN v3 priv read V3READ write V3WRITE
snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha AuthPass123 priv aes 128 PrivPass123
snmp-server host 10.99.0.10 version 3 priv SNMP-ADMIN
!
no ip http server
ip http secure-server
ip http authentication local
netconf-yang
restconf
!
telemetry ietf subscription 101
 encoding encode-kvgpb
 filter xpath /process-cpu-ios-xe-oper:cpu-usage/cpu-utilization/five-seconds
 source-address 10.99.0.2
 stream yang-push
 update-policy periodic 3000
 receiver ip address 10.99.0.10 57500 protocol grpc-tcp
!
line vty 0 4
 login local
 transport input ssh
!
end`,
    },
    {
      id: 'NMS1',
      hostname: 'NMS1',
      role: 'Catalyst Center / Telemetry / DHCP / Syslog / NTP',
      deviceType: 'server',
      platform: 'Cisco Catalyst Center Appliance',
      x: 150,
      y: 110,
      managementIp: '10.99.0.10',
      goldenConfig: `hostname NMS1
!
interface GigabitEthernet0/0
 description Management NIC
 ip address 10.99.0.10 255.255.255.0
 ipv6 address 2001:db8:99:0::10/64
 no shutdown
!
ip route 0.0.0.0 0.0.0.0 10.99.0.1
ipv6 route ::/0 2001:db8:99:0::1
!
ip dhcp pool BRANCH-LAN
 network 10.99.20.0 255.255.255.0
 default-router 10.99.20.1
 dns-server 10.99.0.10
!
ipv6 dhcp pool BRANCH-V6
 address prefix 2001:db8:99:20::/64
 dns-server 2001:db8:99:0::10
!
ntp master 2
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-nms1-sw1',
      source: 'NMS1',
      target: 'SW1',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/1',
      subnet: '10.99.0.0/24',
      label: 'VLAN 99 Mgmt',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-sw1-r1',
      source: 'SW1',
      target: 'R1',
      sourceIntf: 'GigabitEthernet0/2',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.99.0.0/24',
      label: 'VLAN 99 / Telemetry',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r1-r2',
      source: 'R1',
      target: 'R2',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.99.12.0/30',
      label: 'OSPF A0 / IPv6',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-mgmt',
      label: 'Management & Assurance',
      sublabel: 'VLAN 99 | 10.99.0.0/24',
      color: 'emerald',
      nodeIds: ['NMS1', 'SW1'],
    },
    {
      id: 'zone-branch',
      label: 'Branch Client LAN',
      sublabel: '10.99.20.0/24 | 2001:db8:99:20::/64',
      color: 'blue',
      nodeIds: ['R2'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    R1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.99.0.1       YES NVRAM  up                    up
GigabitEthernet0/1     10.99.12.1      YES NVRAM  up                    up
Loopback0              10.255.4.1      YES NVRAM  up                    up`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::1
    2001:DB8:99:0::1
GigabitEthernet0/1     [up/up]
    FE80::1
    2001:DB8:99:12::1`,
      'show ipv6 route': `IPv6 Routing Table - default - 6 entries
Codes: C - Connected, L - Local, S - Static
C   2001:DB8:99:0::/64 [0/0]
     via GigabitEthernet0/0, directly connected
L   2001:DB8:99:0::1/128 [0/0]
     via GigabitEthernet0/0, receive
C   2001:DB8:99:12::/64 [0/0]
     via GigabitEthernet0/1, directly connected
L   2001:DB8:99:12::1/128 [0/0]
     via GigabitEthernet0/1, receive
S   2001:DB8:99:20::/64 [1/0]
     via 2001:DB8:99:12::2
L   FF00::/8 [0/0]
     via Null0, receive`,
      'show ip route': `Codes: L - local, C - connected, O - OSPF
      10.0.0.0/8 is variably subnetted, 6 subnets, 2 masks
C        10.99.0.0/24 is directly connected, GigabitEthernet0/0
L        10.99.0.1/32 is directly connected, GigabitEthernet0/0
C        10.99.12.0/30 is directly connected, GigabitEthernet0/1
L        10.99.12.1/32 is directly connected, GigabitEthernet0/1
O        10.99.20.0/24 [110/2] via 10.99.12.2, 01:05:14, GigabitEthernet0/1
C        10.255.4.1/32 is directly connected, Loopback0
O        10.255.4.2/32 [110/2] via 10.99.12.2, 01:05:14, GigabitEthernet0/1`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.4.2        1   FULL/DR         00:00:34    10.99.12.2      GigabitEthernet0/1`,
      'show ip sla summary': `IPSLAs Latest Operation Summary
Codes: * active, ^ inactive, ~ pending
ID           Type        Destination       Stats       Return      Last
                                           (ms)        Code        Run
-----------------------------------------------------------------------
*10          icmp-echo   10.99.0.10        RTT=2       OK          4 seconds ago`,
      'show ip sla statistics': `IPSLAs Latest Operation Statistics
IPSLA operation id: 10
        Latest RTT: 2 milliseconds
Latest operation start time: 15:58:10 UTC
Latest operation return code: OK
Number of successes: 390
Number of failures: 0
Operation time to live: Forever`,
      'show track': `Track 10
  IP SLA 10 reachability
  Reachability is Up
    2 changes, last change 01:05:00
  Latest operation return code: OK
  Latest RTT (millisecs) 2`,
      'show flow monitor fm-netflow statistics': `  Cache type:                               Normal (Platform cache)
  Cache size:                               10000
  Current entries:                          42
  Flows added:                              618
  Flows aged:                               576
    - Active timeout      (    60 secs)     412
    - Inactive timeout    (    15 secs)     164`,
      'show flow exporter fe-catc': `Flow Exporter FE-CATC:
  Description:              User defined
  Export protocol:          NetFlow Version 9
  Transport Configuration:
    Destination IP address: 10.99.0.10
    Source IP address:      10.99.0.1
    Source Interface:       GigabitEthernet0/0
    Transport Protocol:     UDP
    Destination Port:       2055
  Exporter Statistics:
    Packets sent:           148
    Bytes sent:             84216`,
      'show telemetry ietf subscription all': `Telemetry subscription detail:

  Subscription ID: 101
  Type: Configured
  State: Valid
  Stream: yang-push
  Filter:
    Filter type: xpath
    XPath: /process-cpu-ios-xe-oper:cpu-usage/cpu-utilization/five-seconds
  Update policy:
    Update Trigger: periodic
    Period: 3000
  Encoding: encode-kvgpb
  Receivers:
    Address                                  Port     Protocol         State
    10.99.0.10                               57500    grpc-tcp         Connected`,
      'show netconf-yang status': `netconf-yang: enabled
netconf-yang ssh port: 830
netconf-yang candidate-datastore: enabled`,
      'show restconf': `RESTCONF server is enabled (HTTPS port 443)
Status: Running`,
      'show snmp user': `User name: SNMP-ADMIN
Engine ID: 800000090300AABBCC000100
storage-type: nonvolatile        active
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: GRP-ADMIN`,
      'show logging': `Syslog logging: enabled (0 messages dropped, 0 messages rate-limited)
    Trap logging: level informational, 48 message lines logged
        Logging to 10.99.0.10  (udp port 514, audit disabled, link up)
        Logging Source-Interface:       VRF Name:
        GigabitEthernet0/0`,
      'show ntp associations': `  address         ref clock       st   when   poll reach  delay  offset   disp
*~10.99.0.10      127.127.1.0      2     18     64   377  1.042  -0.128  0.840
 * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured`,
      'show ip ssh': `SSH Enabled - version 2.0
Authentication methods:publickey,keyboard-interactive,password
Authentication timeout: 120 secs; Authentication retries: 3`,
      'ping 10.99.0.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.0.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 10.99.20.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.20.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'traceroute 10.99.0.10': `Type escape sequence to abort.
Tracing the route to 10.99.0.10
  1 10.99.0.10 1 msec 2 msec 2 msec`,
    },
    R2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.99.12.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.99.20.1      YES NVRAM  up                    up
Loopback0              10.255.4.2      YES NVRAM  up                    up`,
      'show ip interface gigabitethernet0/1': `GigabitEthernet0/1 is up, line protocol is up
  Internet address is 10.99.20.1/24
  Broadcast address is 255.255.255.255
  Helper address is 10.99.0.10`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::2
    2001:DB8:99:12::2
GigabitEthernet0/1     [up/up]
    FE80::2
    2001:DB8:99:20::1`,
      'show ipv6 interface gigabitethernet0/1': `GigabitEthernet0/1 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::2
  Global unicast address(es):
    2001:DB8:99:20::1, subnet is 2001:DB8:99:20::/64
  Joined group address(es):
    FF02::1
    FF02::2
    FF02::1:FF00:1
    FF02::1:FF00:2
  Hosts use DHCP to obtain routable addresses.
  ND advertised reachable time is 0 (unspecified)
  ND advertised retransmit interval is 0 (unspecified)
  ND router advertisements are sent every 200 seconds`,
      'show ipv6 route': `IPv6 Routing Table - default - 6 entries
Codes: C - Connected, L - Local, S - Static
S   ::/0 [1/0]
     via 2001:DB8:99:12::1
C   2001:DB8:99:12::/64 [0/0]
     via GigabitEthernet0/0, directly connected
L   2001:DB8:99:12::2/128 [0/0]
     via GigabitEthernet0/0, receive
C   2001:DB8:99:20::/64 [0/0]
     via GigabitEthernet0/1, directly connected
L   2001:DB8:99:20::1/128 [0/0]
     via GigabitEthernet0/1, receive
L   FF00::/8 [0/0]
     via Null0, receive`,
      'ping 2001:db8:99:0::10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 2001:DB8:99:0::10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'show ip route': `Codes: L - local, C - connected, O - OSPF
      10.0.0.0/8 is variably subnetted, 6 subnets, 2 masks
O        10.99.0.0/24 [110/2] via 10.99.12.1, 01:05:14, GigabitEthernet0/0
C        10.99.12.0/30 is directly connected, GigabitEthernet0/0
L        10.99.12.2/32 is directly connected, GigabitEthernet0/0
C        10.99.20.0/24 is directly connected, GigabitEthernet0/1
L        10.99.20.1/32 is directly connected, GigabitEthernet0/1
O        10.255.4.1/32 [110/2] via 10.99.12.1, 01:05:14, GigabitEthernet0/0
C        10.255.4.2/32 is directly connected, Loopback0`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.4.1        1   FULL/BDR        00:00:36    10.99.12.1      GigabitEthernet0/0`,
      'show ip sla summary': `IPSLAs Latest Operation Summary
ID           Type        Destination       Stats       Return      Last
                                           (ms)        Code        Run
-----------------------------------------------------------------------
*10          icmp-echo   10.99.0.10        RTT=3       OK          2 seconds ago`,
      'show ip sla statistics': `IPSLAs Latest Operation Statistics
IPSLA operation id: 10
        Latest RTT: 3 milliseconds
Latest operation return code: OK
Number of successes: 390
Number of failures: 0`,
      'show track': `Track 10
  IP SLA 10 reachability
  Reachability is Up
    1 change, last change 01:05:00`,
      'show flow monitor fm-netflow statistics': `  Cache size:                               10000
  Current entries:                          28
  Flows added:                              410
  Flows aged:                               382`,
      'show flow exporter fe-catc': `Flow Exporter FE-CATC:
  Export protocol:          NetFlow Version 9
  Destination IP address:   10.99.0.10
  Source Interface:         GigabitEthernet0/0
  Destination Port:         2055
  Packets sent:             94`,
      'show netconf-yang status': `netconf-yang: enabled
netconf-yang ssh port: 830`,
      'show restconf': `RESTCONF server is enabled (HTTPS port 443)
Status: Running`,
      'show snmp user': `User name: SNMP-ADMIN
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: GRP-ADMIN`,
      'show logging': `Syslog logging: enabled (0 messages dropped)
    Trap logging: level informational, 32 message lines logged
        Logging to 10.99.0.10  (udp port 514, link up)
        Logging Source-Interface: GigabitEthernet0/0`,
      'show ntp associations': `  address         ref clock       st   when   poll reach  delay  offset   disp
*~10.99.0.10      127.127.1.0      2     22     64   377  2.114  -0.215  0.910`,
      'show ip ssh': `SSH Enabled - version 2.0`,
      'ping 10.99.0.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.0.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'ping 10.99.20.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.20.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'traceroute 10.99.0.10': `Type escape sequence to abort.
Tracing the route to 10.99.0.10
  1 10.99.12.1 2 msec 2 msec 2 msec
  2 10.99.0.10 3 msec 3 msec 4 msec`,
    },
    SW1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/1     unassigned      YES unset  up                    up
GigabitEthernet0/2     unassigned      YES unset  up                    up
Vlan99                 10.99.0.2       YES NVRAM  up                    up`,
      'show ipv6 interface brief': `Vlan99                 [up/up]
    FE80::2
    2001:DB8:99:0::2`,
      'show ip route': `Default gateway is 10.99.0.1
Host               Gateway           Last Use    Total Uses  Interface
ICMP redirect cache is empty`,
      'show telemetry ietf subscription all': `Telemetry subscription detail:

  Subscription ID: 101
  Type: Configured
  State: Valid
  Stream: yang-push
  Filter:
    Filter type: xpath
    XPath: /process-cpu-ios-xe-oper:cpu-usage/cpu-utilization/five-seconds
  Encoding: encode-kvgpb
  Receivers:
    Address                                  Port     Protocol         State
    10.99.0.10                               57500    grpc-tcp         Connected`,
      'show netconf-yang status': `netconf-yang: enabled
netconf-yang ssh port: 830`,
      'show restconf': `RESTCONF server is enabled (HTTPS port 443)
Status: Running`,
      'show snmp user': `User name: SNMP-ADMIN
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: GRP-ADMIN`,
      'show logging': `Syslog logging: enabled (0 messages dropped)
    Trap logging: level informational, 24 message lines logged
        Logging to 10.99.0.10  (udp port 514, link up)
        Logging Source-Interface: Vlan99`,
      'show ntp associations': `  address         ref clock       st   when   poll reach  delay  offset   disp
*~10.99.0.10      127.127.1.0      2     14     64   377  1.012  -0.092  0.620`,
      'show ip ssh': `SSH Enabled - version 2.0`,
      'ping 10.99.0.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.0.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.99.20.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.20.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'traceroute 10.99.0.10': `Type escape sequence to abort.
Tracing the route to 10.99.0.10
  1 10.99.0.10 1 msec 1 msec 2 msec`,
    },
    NMS1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.99.0.10      YES NVRAM  up                    up`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::10
    2001:DB8:99:0::10`,
      'show ip route': `Gateway of last resort is 10.99.0.1 to network 0.0.0.0
S*    0.0.0.0/0 [1/0] via 10.99.0.1
C     10.99.0.0/24 is directly connected, GigabitEthernet0/0
L     10.99.0.10/32 is directly connected, GigabitEthernet0/0`,
      'show ip dhcp binding': `Bindings from all pools not associated with VRF:
IP address       Client-ID/              Lease expiration        Type
                 Hardware address/
                 User name
10.99.20.11      0100.5056.ab01.0011     Dec 26 2026 16:00 UTC   Automatic
10.99.20.12      0100.5056.ab01.0012     Dec 26 2026 16:00 UTC   Automatic`,
      'show ipv6 dhcp binding': `Client: FE80::5056:FF:FEAB:11
  DUID: 00030001005056AB0011
  Username : unassigned
  IA NA: IA ID 0x00110001, T1 43200, T2 69120
    Address: 2001:DB8:99:20::11
      preferred lifetime 86400, valid lifetime 172800`,
      'show ntp associations': `  address         ref clock       st   when   poll reach  delay  offset   disp
*~127.127.1.0     .LOCL.           2      8     16   377  0.000   0.000  0.000`,
      'ping 10.99.0.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.0.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/1 ms`,
      'ping 10.99.20.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.20.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'ping 2001:db8:99:20::1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 2001:DB8:99:20::1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'traceroute 10.99.20.1': `Type escape sequence to abort.
Tracing the route to 10.99.20.1
  1 10.99.0.1 1 msec 1 msec 2 msec
  2 10.99.12.2 2 msec 3 msec 4 msec`,
    },
  },
};
