import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_BRANCH_SERVICES: GoldenTopology = {
  id: 'golden-branch-services',
  name: 'Branch Services (NAT, DHCP, ACL, NTP, SNMPv3, QoS)',
  description:
    'Dual-router branch network with ISP uplink, VLSM addressing, static and floating static routes, NAT/PAT overload, DHCP server & relay, DNS, NTP, IPv4 ACLs, SSHv2, SNMPv3, Syslog, QoS, AAA, and IPv6 dual-stack.',
  certTracks: ['ccna-200-301', 'ccnp-enarsi'],
  devices: [
    {
      id: 'ISP1',
      hostname: 'ISP1',
      role: 'Upstream ISP Edge',
      deviceType: 'cloud',
      platform: 'Cisco ISR 4431',
      x: 130,
      y: 120,
      loopbackIp: '198.51.100.10',
      managementIp: '203.0.113.2',
      goldenConfig: `hostname ISP1
!
ipv6 unicast-routing
!
interface Loopback0
 description Public Test Server
 ip address 198.51.100.10 255.255.255.255
 ipv6 address 2001:db8:198::10/128
!
interface GigabitEthernet0/0
 description Link to Branch R1 Gi0/0
 ip address 203.0.113.2 255.255.255.252
 ipv6 address 2001:db8:203::2/64
 no shutdown
!
ipv6 route 2001:db8:1::/48 2001:db8:203::1
!
end`,
    },
    {
      id: 'R1',
      hostname: 'R1',
      role: 'Branch Hub Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 340,
      y: 200,
      loopbackIp: '10.1.255.1',
      managementIp: '10.1.0.1',
      goldenConfig: `hostname R1
!
service password-encryption
ip domain-name certopology.local
ip name-server 10.1.1.10
aaa new-model
aaa authentication login default local
username netadmin privilege 15 secret 5 $1$mERr$9cTjUIEqNGurQiFU.ZeCi1
ipv6 unicast-routing
!
ip dhcp excluded-address 10.1.0.1 10.1.0.10
ip dhcp excluded-address 10.1.1.1 10.1.1.15
ip dhcp pool BRANCH-LAN
 network 10.1.0.0 255.255.255.0
 default-router 10.1.0.1
 dns-server 10.1.1.10
ip dhcp pool REMOTE-LAN
 network 10.1.1.0 255.255.255.192
 default-router 10.1.1.1
 dns-server 10.1.1.10
!
class-map match-any VOICE-CLASS
 match dscp ef
class-map match-any MGMT-CLASS
 match dscp cs2 cs6
!
policy-map WAN-EGRESS
 class VOICE-CLASS
  priority percent 20
 class MGMT-CLASS
  bandwidth percent 10
 class class-default
  fair-queue
!
interface Loopback0
 ip address 10.1.255.1 255.255.255.255
!
interface GigabitEthernet0/0
 description WAN Uplink to ISP1
 ip address 203.0.113.1 255.255.255.252
 ip nat outside
 ipv6 address 2001:db8:203::1/64
 service-policy output WAN-EGRESS
 no shutdown
!
interface GigabitEthernet0/1
 description Branch LAN to SW1
 ip address 10.1.0.1 255.255.255.0
 ip nat inside
 ipv6 address 2001:db8:1::1/64
 no shutdown
!
interface GigabitEthernet0/2
 description P2P Link to R2 Gi0/0
 ip address 10.1.12.1 255.255.255.252
 ip nat inside
 ipv6 address 2001:db8:1:12::1/64
 no shutdown
!
ip nat inside source list ACL-NAT interface GigabitEthernet0/0 overload
ip route 0.0.0.0 0.0.0.0 203.0.113.2
ip route 0.0.0.0 0.0.0.0 10.1.12.2 250
ip route 10.1.1.0 255.255.255.192 10.1.12.2
ipv6 route ::/0 2001:db8:203::2
ipv6 route 2001:db8:1:1::/64 2001:db8:1:12::2
!
ip access-list standard ACL-NAT
 permit 10.1.0.0 0.0.0.255
 permit 10.1.1.0 0.0.0.63
 permit 10.1.12.0 0.0.0.3
!
ip ssh version 2
logging trap informational
logging host 10.1.1.10
ntp server 10.1.1.10
ntp master 3
snmp-server group OPS-GRP v3 priv
snmp-server user OPS-USR OPS-GRP v3 auth sha AuthKey123! priv aes 128 PrivKey123!
!
line vty 0 4
 transport input ssh
!
end`,
    },
    {
      id: 'R2',
      hostname: 'R2',
      role: 'Remote Branch Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4321',
      x: 620,
      y: 200,
      loopbackIp: '10.1.255.2',
      managementIp: '10.1.1.1',
      goldenConfig: `hostname R2
!
service password-encryption
ip domain-name certopology.local
ip name-server 10.1.1.10
aaa new-model
aaa authentication login default local
username netadmin privilege 15 secret 5 $1$mERr$9cTjUIEqNGurQiFU.ZeCi1
ipv6 unicast-routing
!
interface Loopback0
 ip address 10.1.255.2 255.255.255.255
!
interface GigabitEthernet0/0
 description P2P Link to R1 Gi0/2
 ip address 10.1.12.2 255.255.255.252
 ipv6 address 2001:db8:1:12::2/64
 no shutdown
!
interface GigabitEthernet0/1
 description Branch Server LAN (10.1.1.10 Services)
 ip address 10.1.1.1 255.255.255.192
 ip helper-address 10.1.12.1
 ip access-group ACL-SERVERS out
 ipv6 address 2001:db8:1:1::1/64
 no shutdown
!
ip route 0.0.0.0 0.0.0.0 10.1.12.1
ipv6 route ::/0 2001:db8:1:12::1
!
ip access-list extended ACL-SERVERS
 permit udp any eq bootps 10.1.1.0 0.0.0.63 eq bootpc
 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq domain
 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq ntp
 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq syslog
 permit tcp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 eq 22
 permit icmp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63
 permit ip 10.1.12.0 0.0.0.3 10.1.1.0 0.0.0.63
 permit ip 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63
 permit tcp any 10.1.1.0 0.0.0.63 established
 permit icmp any 10.1.1.0 0.0.0.63 echo-reply
 deny ip any any log
!
ip ssh version 2
logging trap informational
logging host 10.1.1.10
ntp server 10.1.1.10
snmp-server group OPS-GRP v3 priv
snmp-server user OPS-USR OPS-GRP v3 auth sha AuthKey123! priv aes 128 PrivKey123!
!
line vty 0 4
 transport input ssh
!
end`,
    },
    {
      id: 'SW1',
      hostname: 'SW1',
      role: 'Branch LAN Access Switch',
      deviceType: 'l2-switch',
      platform: 'Cisco Catalyst 2960-X',
      x: 340,
      y: 330,
      managementIp: '10.1.0.2',
      goldenConfig: `hostname SW1
!
service password-encryption
ip domain-name certopology.local
username netadmin privilege 15 secret 5 $1$mERr$9cTjUIEqNGurQiFU.ZeCi1
!
interface GigabitEthernet0/1
 description Uplink to R1 Gi0/1
 switchport access vlan 1
 switchport mode access
 no shutdown
!
interface FastEthernet0/1
 description User PC Port
 switchport access vlan 1
 switchport mode access
 spanning-tree portfast
 no shutdown
!
interface Vlan1
 ip address 10.1.0.2 255.255.255.0
 ipv6 address 2001:db8:1::/64 eui-64
 no shutdown
!
ip default-gateway 10.1.0.1
ip ssh version 2
logging host 10.1.1.10
ntp server 10.1.1.10
!
line vty 0 4
 transport input ssh
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-isp1-r1',
      source: 'ISP1',
      target: 'R1',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '203.0.113.0/30',
      label: 'WAN /30',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r1-r2',
      source: 'R1',
      target: 'R2',
      sourceIntf: 'GigabitEthernet0/2',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.1.12.0/30',
      label: 'Branch P2P',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r1-sw1',
      source: 'R1',
      target: 'SW1',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/1',
      subnet: '10.1.0.0/24',
      label: 'Branch LAN',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-isp',
      label: 'Internet / ISP',
      color: 'amber',
      nodeIds: ['ISP1'],
    },
    {
      id: 'zone-branch',
      label: 'Branch Campus',
      sublabel: 'NAT/PAT & Services',
      color: 'emerald',
      nodeIds: ['R1', 'SW1'],
    },
    {
      id: 'zone-servers',
      label: 'Remote Server Site',
      sublabel: '10.1.1.0/26',
      color: 'cyan',
      nodeIds: ['R2'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    ISP1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.2     YES NVRAM  up                    up
Loopback0              198.51.100.10   YES NVRAM  up                    up`,
      'show ip route': `C        198.51.100.10/32 is directly connected, Loopback0
C        203.0.113.0/30 is directly connected, GigabitEthernet0/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::203:2
    2001:DB8:203::2
Loopback0              [up/up]
    FE80::198:10
    2001:DB8:198::10`,
      'show ipv6 route': `C   2001:DB8:203::/64 [0/0] via GigabitEthernet0/0, directly connected
S   2001:DB8:1::/48 [1/0] via 2001:DB8:203::1
L   2001:DB8:198::10/128 [0/0] via Loopback0, receive`,
      'ping 203.0.113.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 203.0.113.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
    R1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.1     YES NVRAM  up                    up
GigabitEthernet0/1     10.1.0.1        YES NVRAM  up                    up
GigabitEthernet0/2     10.1.12.1       YES NVRAM  up                    up
Loopback0              10.1.255.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, S - static
Gateway of last resort is 203.0.113.2 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.2
      10.0.0.0/8 is variably subnetted, 6 subnets, 4 masks
C        10.1.0.0/24 is directly connected, GigabitEthernet0/1
L        10.1.0.1/32 is directly connected, GigabitEthernet0/1
S        10.1.1.0/26 [1/0] via 10.1.12.2
C        10.1.12.0/30 is directly connected, GigabitEthernet0/2
L        10.1.12.1/32 is directly connected, GigabitEthernet0/2
C        10.1.255.1/32 is directly connected, Loopback0
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/30 is directly connected, GigabitEthernet0/0
L        203.0.113.1/32 is directly connected, GigabitEthernet0/0`,
      'show ip nat translations': `Pro Inside global      Inside local       Outside local      Outside global
icmp 203.0.113.1:1024  10.1.0.50:1024     198.51.100.10:1024 198.51.100.10:1024
tcp  203.0.113.1:49152 10.1.1.10:49152    198.51.100.10:443  198.51.100.10:443`,
      'show ip nat statistics': `Total active translations: 2 (0 static, 2 dynamic; 2 extended)
Peak translations: 14, occurred 00:12:41 ago
Outside interfaces:
  GigabitEthernet0/0
Inside interfaces:
  GigabitEthernet0/1 , GigabitEthernet0/2
Hits: 1284  Misses: 16
Expired translations: 14`,
      'show access-lists': `Standard IP access list ACL-NAT
    10 permit 10.1.0.0, wildcard bits 0.0.0.255 (1260 matches)
    20 permit 10.1.1.0, wildcard bits 0.0.0.63 (24 matches)
    30 permit 10.1.12.0, wildcard bits 0.0.0.3`,
      'show ip dhcp binding': `Bindings from all pools not associated with VRF:
IP address      Client-ID/              Lease expiration        Type       State
                Hardware address/
                User name
10.1.0.11       0100.5056.a1b2.01       Dec 26 2026 08:00 AM    Automatic  Active
10.1.1.16       0100.5056.a1b2.02       Dec 26 2026 08:05 AM    Automatic  Active`,
      'show ip dhcp pool': `Pool BRANCH-LAN :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 254
 Leased addresses               : 1
 Excluded addresses             : 10

Pool REMOTE-LAN :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 62
 Leased addresses               : 1
 Excluded addresses             : 15`,
      'show ntp associations': `  address         ref clock       st   when   poll reach  delay  offset   disp
*~10.1.1.10       .GPS.            1     32     64   377  1.240   0.042  0.112
  127.127.1.1     .LOCL.           2     11     64   377  0.000   0.000  0.001
 * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured`,
      'show ntp status': `Clock is synchronized, stratum 2, reference is 10.1.1.10
nominal freq is 250.0000 Hz, actual freq is 250.0001 Hz, precision is 2**10
reference time is EA54C102.3A1B0012 (16:00:02.226 UTC Fri Dec 25 2026)`,
      'show snmp user': `User name: OPS-USR
Engine ID: 800000090300001122330001
storage-type: nonvolatile        active
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: OPS-GRP`,
      'show logging': `Syslog logging: enabled (0 messages dropped, 0 messages rate-limited)
    Trap logging: level informational, 42 message lines logged
        Logging to 10.1.1.10  (udp port 514, audit disabled, link up), 42 message lines logged`,
      'show ip ssh': `SSH Enabled - version 2.0
Authentication methods:publickey,keyboard-interactive,password
Authentication timeout: 120 secs; Authentication retries: 3`,
      'show policy-map interface gigabitethernet0/0': ` GigabitEthernet0/0

  Service-policy output: WAN-EGRESS

    Class-map: VOICE-CLASS (match-any)
      1420 packets, 284000 bytes
      Match: dscp ef (46)
      Queueing
        Priority: 20% (200000 kbps), burst bytes 5000000

    Class-map: MGMT-CLASS (match-any)
      312 packets, 46800 bytes
      Match: dscp cs2 cs6
      Queueing
        Bandwidth 10% (100000 kbps)

    Class-map: class-default (match-any)
      8410 packets, 6728000 bytes
      Match: any
      Queueing
        Flow Based Fair Queueing`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::203:1
    2001:DB8:203::1
GigabitEthernet0/1     [up/up]
    FE80::1:1
    2001:DB8:1::1
GigabitEthernet0/2     [up/up]
    FE80::1:12:1
    2001:DB8:1:12::1`,
      'show ipv6 route': `S   ::/0 [1/0]
     via 2001:DB8:203::2
C   2001:DB8:1::/64 [0/0]
     via GigabitEthernet0/1, directly connected
S   2001:DB8:1:1::/64 [1/0]
     via 2001:DB8:1:12::2
C   2001:DB8:1:12::/64 [0/0]
     via GigabitEthernet0/2, directly connected
C   2001:DB8:203::/64 [0/0]
     via GigabitEthernet0/0, directly connected`,
      'show interfaces gigabitethernet0/0': `GigabitEthernet0/0 is up, line protocol is up
  Hardware is ISR4331-3x1GE, address is 0011.2233.0100 (bia 0011.2233.0100)
  Description: WAN Uplink to ISP1
  Internet address is 203.0.113.1/30
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,
     reliability 255/255, txload 1/255, rxload 1/255
  Encapsulation ARPA, Full Duplex, 1000Mb/s`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
ISP1             Gig 0/0           158              R     ISR4431   Gig 0/0
SW1              Gig 0/1           162              S I   WS-C2960X Gig 0/1
R2               Gig 0/2           164              R B   ISR4321   Gig 0/0`,
      'ping 203.0.113.2': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 203.0.113.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 198.51.100.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/2/4 ms`,
      'ping 10.1.1.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 2001:db8:1:1::1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 2001:DB8:1:1::1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'traceroute 198.51.100.10': `Type escape sequence to abort.
Tracing the route to 198.51.100.10
  1 203.0.113.2 2 msec 2 msec 2 msec`,
      'traceroute 10.1.1.10': `Type escape sequence to abort.
Tracing the route to 10.1.1.10
  1 10.1.12.2 1 msec 1 msec 1 msec
  2 10.1.1.10 2 msec 2 msec 2 msec`,
    },
    R2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.1.12.2       YES NVRAM  up                    up
GigabitEthernet0/1     10.1.1.1        YES NVRAM  up                    up
Loopback0              10.1.255.2      YES NVRAM  up                    up`,
      'show ip route': `Gateway of last resort is 10.1.12.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.1.12.1
C     10.1.1.0/26 is directly connected, GigabitEthernet0/1
L     10.1.1.1/32 is directly connected, GigabitEthernet0/1
C     10.1.12.0/30 is directly connected, GigabitEthernet0/0
L     10.1.12.2/32 is directly connected, GigabitEthernet0/0
C     10.1.255.2/32 is directly connected, Loopback0`,
      'show access-lists': `Extended IP access list ACL-SERVERS
    10 permit udp any eq bootps 10.1.1.0 0.0.0.63 eq bootpc (18 matches)
    20 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq domain (214 matches)
    30 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq ntp (46 matches)
    40 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq syslog (89 matches)
    50 permit tcp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 eq 22 (12 matches)
    60 permit icmp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 (20 matches)
    70 permit ip 10.1.12.0 0.0.0.3 10.1.1.0 0.0.0.63 (35 matches)
    80 permit ip 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63
    90 permit tcp any 10.1.1.0 0.0.0.63 established (24 matches)
    100 permit icmp any 10.1.1.0 0.0.0.63 echo-reply (5 matches)
    110 deny ip any any log`,
      'show ntp associations': `  address         ref clock       st   when   poll reach  delay  offset   disp
*~10.1.1.10       .GPS.            1     28     64   377  0.510   0.015  0.098`,
      'show ntp status': `Clock is synchronized, stratum 2, reference is 10.1.1.10`,
      'show snmp user': `User name: OPS-USR
Engine ID: 800000090300001122330002
storage-type: nonvolatile        active
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: OPS-GRP`,
      'show logging': `Syslog logging: enabled (0 messages dropped)
    Trap logging: level informational, 29 message lines logged
        Logging to 10.1.1.10  (udp port 514, audit disabled, link up), 29 message lines logged`,
      'show ip ssh': `SSH Enabled - version 2.0
Authentication timeout: 120 secs; Authentication retries: 3`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::1:12:2
    2001:DB8:1:12::2
GigabitEthernet0/1     [up/up]
    FE80::1:1:1
    2001:DB8:1:1::1`,
      'show ipv6 route': `S   ::/0 [1/0] via 2001:DB8:1:12::1
C   2001:DB8:1:1::/64 [0/0] via GigabitEthernet0/1, directly connected
C   2001:DB8:1:12::/64 [0/0] via GigabitEthernet0/0, directly connected`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1               Gig 0/0           160              R B   ISR4331   Gig 0/2`,
      'ping 10.1.12.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.12.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.1.0.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.0.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 198.51.100.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'ping 10.1.1.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'traceroute 198.51.100.10': `Type escape sequence to abort.
Tracing the route to 198.51.100.10
  1 10.1.12.1 1 msec 1 msec 1 msec
  2 203.0.113.2 2 msec 2 msec 2 msec`,
    },
    SW1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/1        unassigned      YES unset  up                    up
GigabitEthernet0/1     unassigned      YES unset  up                    up
Vlan1                  10.1.0.2        YES NVRAM  up                    up`,
      'show vlan brief': `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa0/1, Gi0/1`,
      'show interfaces status': `Port      Name               Status       Vlan       Duplex  Speed Type
Fa0/1     User PC Port       connected    1          a-full  a-100 10/100BaseTX
Gi0/1     Uplink to R1 Gi0/1 connected    1          a-full a-1000 10/100/1000BaseTX`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1               Gig 0/1           160              R B   ISR4331   Gig 0/1`,
      'show ip ssh': `SSH Enabled - version 2.0
Authentication timeout: 120 secs; Authentication retries: 3`,
      'show ipv6 interface brief': `Vlan1                  [up/up]
    FE80::211:22FF:FE33:0201
    2001:DB8:1::211:22FF:FE33:201`,
      'ping 10.1.0.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.0.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.1.1.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
  },
};
