import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_BGP_DUALHOMED: GoldenTopology = {
  id: 'golden-bgp-dualhomed',
  name: 'Dual-Homed Enterprise BGP',
  description:
    'Enterprise AS 65100 dual-homed to ISP1 (AS 65001, primary via LOCAL_PREF 200) and ISP2 (AS 65002, backup via AS-path prepend), with OSPF Area 0 underlay and iBGP Loopback0 peering reflected by R3.',
  certTracks: ['ccnp-enarsi'],
  devices: [
    {
      id: 'ISP1',
      hostname: 'ISP1',
      role: 'Primary Upstream ISP (AS 65001)',
      deviceType: 'cloud',
      platform: 'Cisco IOSv / ISP Edge',
      x: 200,
      y: 90,
      loopbackIp: '192.0.2.1',
      managementIp: '203.0.113.2',
      goldenConfig: `hostname ISP1
!
ip cef
!
interface Loopback0
 ip address 192.0.2.1 255.255.255.0
!
interface Loopback1
 ip address 198.51.100.1 255.255.255.0
!
interface GigabitEthernet0/0
 description To Enterprise R1
 ip address 203.0.113.2 255.255.255.252
 no shutdown
!
router bgp 65001
 bgp router-id 192.0.2.1
 bgp log-neighbor-changes
 network 192.0.2.0 mask 255.255.255.0
 network 198.51.100.0 mask 255.255.255.0
 neighbor 203.0.113.1 remote-as 65100
 neighbor 203.0.113.1 route-map RM-CUST-OUT out
!
route-map RM-CUST-OUT permit 10
 match ip address prefix-list PL-ISP1-OWN
!
route-map RM-CUST-OUT permit 20
 match ip address prefix-list PL-TRANSIT-ISP2
 set as-path prepend 65002
!
ip prefix-list PL-ISP1-OWN seq 10 permit 192.0.2.0/24
ip prefix-list PL-TRANSIT-ISP2 seq 10 permit 198.51.100.0/24
!
end`,
    },
    {
      id: 'ISP2',
      hostname: 'ISP2',
      role: 'Backup Upstream ISP (AS 65002)',
      deviceType: 'cloud',
      platform: 'Cisco IOSv / ISP Edge',
      x: 640,
      y: 90,
      loopbackIp: '198.51.100.1',
      managementIp: '203.0.113.6',
      goldenConfig: `hostname ISP2
!
ip cef
!
interface Loopback0
 ip address 198.51.100.1 255.255.255.0
!
interface Loopback1
 ip address 192.0.2.1 255.255.255.0
!
interface GigabitEthernet0/0
 description To Enterprise R2
 ip address 203.0.113.6 255.255.255.252
 no shutdown
!
router bgp 65002
 bgp router-id 198.51.100.1
 bgp log-neighbor-changes
 network 192.0.2.0 mask 255.255.255.0
 network 198.51.100.0 mask 255.255.255.0
 neighbor 203.0.113.5 remote-as 65100
 neighbor 203.0.113.5 route-map RM-CUST-OUT out
!
route-map RM-CUST-OUT permit 10
 match ip address prefix-list PL-ISP2-OWN
!
route-map RM-CUST-OUT permit 20
 match ip address prefix-list PL-TRANSIT-ISP1
 set as-path prepend 65001
!
ip prefix-list PL-ISP2-OWN seq 10 permit 198.51.100.0/24
ip prefix-list PL-TRANSIT-ISP1 seq 10 permit 192.0.2.0/24
!
end`,
    },
    {
      id: 'R1',
      hostname: 'R1',
      role: 'Edge Router 1 (AS 65100 Primary)',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 200,
      y: 215,
      loopbackIp: '10.255.2.1',
      managementIp: '10.255.2.1',
      goldenConfig: `hostname R1
!
ip cef
!
interface Loopback0
 description BGP/OSPF Router-ID
 ip address 10.255.2.1 255.255.255.255
!
interface GigabitEthernet0/0
 description eBGP Uplink to ISP1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description Core Link to R3 (RR)
 ip address 10.20.13.1 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/2
 description Inter-Edge Link to R2
 ip address 10.20.12.1 255.255.255.252
 no shutdown
!
router ospf 1
 router-id 10.255.2.1
 network 10.20.12.0 0.0.0.3 area 0
 network 10.20.13.0 0.0.0.3 area 0
 network 10.255.2.1 0.0.0.0 area 0
!
router bgp 65100
 bgp router-id 10.255.2.1
 bgp log-neighbor-changes
 network 198.18.0.0 mask 255.255.252.0
 neighbor 10.255.2.3 remote-as 65100
 neighbor 10.255.2.3 update-source Loopback0
 neighbor 10.255.2.3 next-hop-self
 neighbor 203.0.113.2 remote-as 65001
 neighbor 203.0.113.2 route-map RM-ISP1-IN in
 neighbor 203.0.113.2 route-map RM-ISP1-OUT out
!
ip route 198.18.0.0 255.255.252.0 Null0
!
ip prefix-list PL-EXPORT seq 10 permit 198.18.0.0/22
!
route-map RM-ISP1-IN permit 10
 set local-preference 200
!
route-map RM-ISP1-OUT permit 10
 match ip address prefix-list PL-EXPORT
!
end`,
    },
    {
      id: 'R2',
      hostname: 'R2',
      role: 'Edge Router 2 (AS 65100 Backup)',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 640,
      y: 215,
      loopbackIp: '10.255.2.2',
      managementIp: '10.255.2.2',
      goldenConfig: `hostname R2
!
ip cef
!
interface Loopback0
 description BGP/OSPF Router-ID
 ip address 10.255.2.2 255.255.255.255
!
interface GigabitEthernet0/0
 description eBGP Uplink to ISP2
 ip address 203.0.113.5 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description Core Link to R3 (RR)
 ip address 10.20.23.1 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/2
 description Inter-Edge Link to R1
 ip address 10.20.12.2 255.255.255.252
 no shutdown
!
router ospf 1
 router-id 10.255.2.2
 network 10.20.12.0 0.0.0.3 area 0
 network 10.20.23.0 0.0.0.3 area 0
 network 10.255.2.2 0.0.0.0 area 0
!
router bgp 65100
 bgp router-id 10.255.2.2
 bgp log-neighbor-changes
 network 198.18.0.0 mask 255.255.252.0
 neighbor 10.255.2.3 remote-as 65100
 neighbor 10.255.2.3 update-source Loopback0
 neighbor 10.255.2.3 next-hop-self
 neighbor 203.0.113.6 remote-as 65002
 neighbor 203.0.113.6 route-map RM-ISP2-IN in
 neighbor 203.0.113.6 route-map RM-ISP2-OUT out
!
ip route 198.18.0.0 255.255.252.0 Null0
!
ip prefix-list PL-EXPORT seq 10 permit 198.18.0.0/22
!
route-map RM-ISP2-IN permit 10
 set local-preference 100
!
route-map RM-ISP2-OUT permit 10
 match ip address prefix-list PL-EXPORT
 set as-path prepend 65100 65100
!
end`,
    },
    {
      id: 'R3',
      hostname: 'R3',
      role: 'iBGP Route Reflector (AS 65100)',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 420,
      y: 330,
      loopbackIp: '10.255.2.3',
      managementIp: '10.255.2.3',
      goldenConfig: `hostname R3
!
ip cef
!
interface Loopback0
 description BGP/OSPF Router-ID
 ip address 10.255.2.3 255.255.255.255
!
interface GigabitEthernet0/0
 description Core Link to R1
 ip address 10.20.13.2 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description Core Link to R2
 ip address 10.20.23.2 255.255.255.252
 no shutdown
!
router ospf 1
 router-id 10.255.2.3
 network 10.20.13.0 0.0.0.3 area 0
 network 10.20.23.0 0.0.0.3 area 0
 network 10.255.2.3 0.0.0.0 area 0
!
router bgp 65100
 bgp router-id 10.255.2.3
 bgp log-neighbor-changes
 neighbor RR-CLIENTS peer-group
 neighbor RR-CLIENTS remote-as 65100
 neighbor RR-CLIENTS update-source Loopback0
 neighbor RR-CLIENTS route-reflector-client
 neighbor 10.255.2.1 peer-group RR-CLIENTS
 neighbor 10.255.2.2 peer-group RR-CLIENTS
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-r1-isp1',
      source: 'R1',
      target: 'ISP1',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '203.0.113.0/30',
      label: 'eBGP 65001',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r2-isp2',
      source: 'R2',
      target: 'ISP2',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '203.0.113.4/30',
      label: 'eBGP 65002',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r1-r3',
      source: 'R1',
      target: 'R3',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.20.13.0/30',
      label: 'OSPF A0 / iBGP',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r2-r3',
      source: 'R2',
      target: 'R3',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/1',
      subnet: '10.20.23.0/30',
      label: 'OSPF A0 / iBGP',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r1-r2',
      source: 'R1',
      target: 'R2',
      sourceIntf: 'GigabitEthernet0/2',
      targetIntf: 'GigabitEthernet0/2',
      subnet: '10.20.12.0/30',
      label: 'OSPF A0 Backup',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-as65100',
      label: 'Enterprise AS 65100',
      sublabel: '198.18.0.0/22 | OSPF Area 0',
      color: 'blue',
      nodeIds: ['R1', 'R2', 'R3'],
    },
    {
      id: 'zone-isp1',
      label: 'ISP1 (AS 65001)',
      sublabel: 'Primary Exit',
      color: 'emerald',
      nodeIds: ['ISP1'],
      dashed: true,
    },
    {
      id: 'zone-isp2',
      label: 'ISP2 (AS 65002)',
      sublabel: 'Backup Exit',
      color: 'amber',
      nodeIds: ['ISP2'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    R1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.1     YES NVRAM  up                    up
GigabitEthernet0/1     10.20.13.1      YES NVRAM  up                    up
GigabitEthernet0/2     10.20.12.1      YES NVRAM  up                    up
Loopback0              10.255.2.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, S - static, O - OSPF, B - BGP
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 8 subnets, 2 masks
C        10.20.12.0/30 is directly connected, GigabitEthernet0/2
L        10.20.12.1/32 is directly connected, GigabitEthernet0/2
C        10.20.13.0/30 is directly connected, GigabitEthernet0/1
L        10.20.13.1/32 is directly connected, GigabitEthernet0/1
O        10.20.23.0/30 [110/2] via 10.20.13.2, 01:14:22, GigabitEthernet0/1
                       [110/2] via 10.20.12.2, 01:14:22, GigabitEthernet0/2
C        10.255.2.1/32 is directly connected, Loopback0
O        10.255.2.2/32 [110/2] via 10.20.12.2, 01:14:22, GigabitEthernet0/2
O        10.255.2.3/32 [110/2] via 10.20.13.2, 01:14:22, GigabitEthernet0/1
B     192.0.2.0/24 [20/0] via 203.0.113.2, 01:12:08
S     198.18.0.0/22 is directly connected, Null0
B     198.51.100.0/24 [20/0] via 203.0.113.2, 01:12:08
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/30 is directly connected, GigabitEthernet0/0
L        203.0.113.1/32 is directly connected, GigabitEthernet0/0`,
      'show ip bgp summary': `BGP router identifier 10.255.2.1, local AS number 65100
BGP table version is 7, main routing table version 7
3 network entries using 744 bytes of memory
5 path entries using 680 bytes of memory

Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.2.3      4        65100      82      84        7    0    0 01:12:15        1
203.0.113.2     4        65001      79      81        7    0    0 01:12:08        2`,
      'show ip bgp': `BGP table version is 7, local router ID is 10.255.2.1
Status codes: s suppressed, d damped, h history, * valid, > best, i - internal, r RIB-failure
Origin codes: i - IGP, e - EGP, ? - incomplete

   Network          Next Hop            Metric LocPrf Weight Path
*> 192.0.2.0/24     203.0.113.2              0    200      0 65001 i
*> 198.18.0.0/22    0.0.0.0                  0         32768 i
* i                 10.255.2.2               0    100      0 i
*> 198.51.100.0/24  203.0.113.2              0    200      0 65001 65002 i`,
      'show ip bgp neighbors': `BGP neighbor is 10.255.2.3,  remote AS 65100, internal link
  BGP version 4, remote router ID 10.255.2.3
  BGP state = Established, up for 01:12:15
  Update source is Loopback0
  NEXT_HOP is always this router to this neighbor
  For address family: IPv4 Unicast
    Prefixes Current: 1 (Consumes 80 bytes)

BGP neighbor is 203.0.113.2,  remote AS 65001, external link
  BGP version 4, remote router ID 192.0.2.1
  BGP state = Established, up for 01:12:08
  Inbound route map configured is RM-ISP1-IN
  Outbound route map configured is RM-ISP1-OUT
  For address family: IPv4 Unicast
    Prefixes Current: 2 (Consumes 160 bytes)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.2.3        1   FULL/DR         00:00:34    10.20.13.2      GigabitEthernet0/1
10.255.2.2        1   FULL/BDR        00:00:36    10.20.12.2      GigabitEthernet0/2`,
      'show ip prefix-list': `ip prefix-list PL-EXPORT: 1 entries
   seq 10 permit 198.18.0.0/22`,
      'show route-map': `route-map RM-ISP1-IN, permit, sequence 10
  Match clauses:
  Set clauses:
    local-preference 200
  Policy routing matches: 0 packets, 0 bytes
route-map RM-ISP1-OUT, permit, sequence 10
  Match clauses:
    ip address prefix-lists: PL-EXPORT
  Set clauses:
  Policy routing matches: 0 packets, 0 bytes`,
      'ping 192.0.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 192.0.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 12/14/16 ms`,
      'ping 198.51.100.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 22/24/27 ms`,
      'traceroute 192.0.2.1': `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 203.0.113.2 12 msec 12 msec 14 msec`,
      'traceroute 198.51.100.1': `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 203.0.113.2 14 msec 13 msec 14 msec
  2 198.51.100.1 24 msec 22 msec 25 msec`,
    },
    R2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.5     YES NVRAM  up                    up
GigabitEthernet0/1     10.20.23.1      YES NVRAM  up                    up
GigabitEthernet0/2     10.20.12.2      YES NVRAM  up                    up
Loopback0              10.255.2.2      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, S - static, O - OSPF, B - BGP
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 8 subnets, 2 masks
C        10.20.12.0/30 is directly connected, GigabitEthernet0/2
L        10.20.12.2/32 is directly connected, GigabitEthernet0/2
O        10.20.13.0/30 [110/2] via 10.20.23.2, 01:14:20, GigabitEthernet0/1
                       [110/2] via 10.20.12.1, 01:14:20, GigabitEthernet0/2
C        10.20.23.0/30 is directly connected, GigabitEthernet0/1
L        10.20.23.1/32 is directly connected, GigabitEthernet0/1
O        10.255.2.1/32 [110/2] via 10.20.12.1, 01:14:20, GigabitEthernet0/2
C        10.255.2.2/32 is directly connected, Loopback0
O        10.255.2.3/32 [110/2] via 10.20.23.2, 01:14:20, GigabitEthernet0/1
B     192.0.2.0/24 [200/0] via 10.255.2.1, 01:12:04
S     198.18.0.0/22 is directly connected, Null0
B     198.51.100.0/24 [200/0] via 10.255.2.1, 01:12:04
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.4/30 is directly connected, GigabitEthernet0/0
L        203.0.113.5/32 is directly connected, GigabitEthernet0/0`,
      'show ip bgp summary': `BGP router identifier 10.255.2.2, local AS number 65100
BGP table version is 9, main routing table version 9
3 network entries using 744 bytes of memory
6 path entries using 816 bytes of memory

Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.2.3      4        65100      83      84        9    0    0 01:12:12        3
203.0.113.6     4        65002      78      80        9    0    0 01:12:05        2`,
      'show ip bgp': `BGP table version is 9, local router ID is 10.255.2.2
Status codes: s suppressed, d damped, h history, * valid, > best, i - internal, r RIB-failure
Origin codes: i - IGP, e - EGP, ? - incomplete

   Network          Next Hop            Metric LocPrf Weight Path
*>i192.0.2.0/24     10.255.2.1               0    200      0 65001 i
*                   203.0.113.6              0    100      0 65002 65001 i
*> 198.18.0.0/22    0.0.0.0                  0         32768 i
* i                 10.255.2.1               0    100      0 i
*>i198.51.100.0/24  10.255.2.1               0    200      0 65001 65002 i
*                   203.0.113.6              0    100      0 65002 i`,
      'show ip bgp neighbors': `BGP neighbor is 10.255.2.3,  remote AS 65100, internal link
  BGP version 4, remote router ID 10.255.2.3
  BGP state = Established, up for 01:12:12
  Update source is Loopback0
  NEXT_HOP is always this router to this neighbor
  For address family: IPv4 Unicast
    Prefixes Current: 3 (Consumes 240 bytes)

BGP neighbor is 203.0.113.6,  remote AS 65002, external link
  BGP version 4, remote router ID 198.51.100.1
  BGP state = Established, up for 01:12:05
  Inbound route map configured is RM-ISP2-IN
  Outbound route map configured is RM-ISP2-OUT
  For address family: IPv4 Unicast
    Prefixes Current: 2 (Consumes 160 bytes)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.2.3        1   FULL/DR         00:00:32    10.20.23.2      GigabitEthernet0/1
10.255.2.1        1   FULL/DR         00:00:35    10.20.12.1      GigabitEthernet0/2`,
      'show ip prefix-list': `ip prefix-list PL-EXPORT: 1 entries
   seq 10 permit 198.18.0.0/22`,
      'show route-map': `route-map RM-ISP2-IN, permit, sequence 10
  Match clauses:
  Set clauses:
    local-preference 100
  Policy routing matches: 0 packets, 0 bytes
route-map RM-ISP2-OUT, permit, sequence 10
  Match clauses:
    ip address prefix-lists: PL-EXPORT
  Set clauses:
    as-path prepend 65100 65100
  Policy routing matches: 0 packets, 0 bytes`,
      'ping 192.0.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 192.0.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 15/17/19 ms`,
      'ping 198.51.100.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 25/27/30 ms`,
      'traceroute 192.0.2.1': `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 10.20.12.1 2 msec 2 msec 3 msec
  2 203.0.113.2 15 msec 14 msec 16 msec`,
      'traceroute 198.51.100.1': `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 10.20.12.1 2 msec 2 msec 3 msec
  2 203.0.113.2 15 msec 15 msec 16 msec
  3 198.51.100.1 26 msec 25 msec 27 msec`,
    },
    R3: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.20.13.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.20.23.2      YES NVRAM  up                    up
Loopback0              10.255.2.3      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, S - static, O - OSPF, B - BGP
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 7 subnets, 2 masks
O        10.20.12.0/30 [110/2] via 10.20.13.1, 01:14:18, GigabitEthernet0/0
                       [110/2] via 10.20.23.1, 01:14:18, GigabitEthernet0/1
C        10.20.13.0/30 is directly connected, GigabitEthernet0/0
L        10.20.13.2/32 is directly connected, GigabitEthernet0/0
C        10.20.23.0/30 is directly connected, GigabitEthernet0/1
L        10.20.23.2/32 is directly connected, GigabitEthernet0/1
O        10.255.2.1/32 [110/2] via 10.20.13.1, 01:14:18, GigabitEthernet0/0
O        10.255.2.2/32 [110/2] via 10.20.23.1, 01:14:18, GigabitEthernet0/1
C        10.255.2.3/32 is directly connected, Loopback0
B     192.0.2.0/24 [200/0] via 10.255.2.1, 01:12:04
B     198.18.0.0/22 [200/0] via 10.255.2.1, 01:12:04
B     198.51.100.0/24 [200/0] via 10.255.2.1, 01:12:04`,
      'show ip bgp summary': `BGP router identifier 10.255.2.3, local AS number 65100
BGP table version is 10, main routing table version 10
3 network entries using 744 bytes of memory
4 path entries using 544 bytes of memory

Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.2.1      4        65100      84      82       10    0    0 01:12:15        3
10.255.2.2      4        65100      84      83       10    0    0 01:12:12        1`,
      'show ip bgp': `BGP table version is 10, local router ID is 10.255.2.3
Status codes: s suppressed, d damped, h history, * valid, > best, i - internal, r RIB-failure
Origin codes: i - IGP, e - EGP, ? - incomplete

   Network          Next Hop            Metric LocPrf Weight Path
*>i192.0.2.0/24     10.255.2.1               0    200      0 65001 i
*>i198.18.0.0/22    10.255.2.1               0    100      0 i
* i                 10.255.2.2               0    100      0 i
*>i198.51.100.0/24  10.255.2.1               0    200      0 65001 65002 i`,
      'show ip bgp neighbors': `BGP neighbor is 10.255.2.1, member of peer-group RR-CLIENTS, remote AS 65100, internal link
  BGP version 4, remote router ID 10.255.2.1
  BGP state = Established, up for 01:12:15
  Update source is Loopback0
  Route-Reflector Client
  For address family: IPv4 Unicast
    Prefixes Current: 3 (Consumes 240 bytes)

BGP neighbor is 10.255.2.2, member of peer-group RR-CLIENTS, remote AS 65100, internal link
  BGP version 4, remote router ID 10.255.2.2
  BGP state = Established, up for 01:12:12
  Update source is Loopback0
  Route-Reflector Client
  For address family: IPv4 Unicast
    Prefixes Current: 1 (Consumes 80 bytes)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.2.1        1   FULL/BDR        00:00:35    10.20.13.1      GigabitEthernet0/0
10.255.2.2        1   FULL/BDR        00:00:33    10.20.23.1      GigabitEthernet0/1`,
      'show ip prefix-list': `No prefix-lists configured.`,
      'show route-map': `No route-maps configured.`,
      'ping 192.0.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 192.0.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 14/16/18 ms`,
      'ping 198.51.100.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 24/26/28 ms`,
      'traceroute 192.0.2.1': `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 10.20.13.1 2 msec 2 msec 3 msec
  2 203.0.113.2 14 msec 15 msec 16 msec`,
      'traceroute 198.51.100.1': `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 10.20.13.1 2 msec 2 msec 2 msec
  2 203.0.113.2 14 msec 14 msec 15 msec
  3 198.51.100.1 25 msec 24 msec 26 msec`,
    },
    ISP1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.2     YES NVRAM  up                    up
Loopback0              192.0.2.1       YES NVRAM  up                    up
Loopback1              198.51.100.1    YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, B - BGP
C     192.0.2.0/24 is directly connected, Loopback0
L     192.0.2.1/32 is directly connected, Loopback0
B     198.18.0.0/22 [20/0] via 203.0.113.1, 01:12:08
C     198.51.100.0/24 is directly connected, Loopback1
L     198.51.100.1/32 is directly connected, Loopback1
C     203.0.113.0/30 is directly connected, GigabitEthernet0/0
L     203.0.113.2/32 is directly connected, GigabitEthernet0/0`,
      'show ip bgp summary': `BGP router identifier 192.0.2.1, local AS number 65001
Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
203.0.113.1     4        65100      81      79        5    0    0 01:12:08        1`,
      'show ip bgp': `   Network          Next Hop            Metric LocPrf Weight Path
*> 192.0.2.0/24     0.0.0.0                  0         32768 i
*> 198.18.0.0/22    203.0.113.1              0             0 65100 i
*> 198.51.100.0/24  0.0.0.0                  0         32768 i`,
      'show ip bgp neighbors': `BGP neighbor is 203.0.113.1,  remote AS 65100, external link
  BGP version 4, remote router ID 10.255.2.1
  BGP state = Established, up for 01:12:08
  Outbound route map configured is RM-CUST-OUT`,
      'show ip prefix-list': `ip prefix-list PL-ISP1-OWN: 1 entries
   seq 10 permit 192.0.2.0/24
ip prefix-list PL-TRANSIT-ISP2: 1 entries
   seq 10 permit 198.51.100.0/24`,
      'show route-map': `route-map RM-CUST-OUT, permit, sequence 10
  Match clauses:
    ip address prefix-lists: PL-ISP1-OWN
route-map RM-CUST-OUT, permit, sequence 20
  Match clauses:
    ip address prefix-lists: PL-TRANSIT-ISP2
  Set clauses:
    as-path prepend 65002`,
    },
    ISP2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.6     YES NVRAM  up                    up
Loopback0              198.51.100.1    YES NVRAM  up                    up
Loopback1              192.0.2.1       YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, B - BGP
C     192.0.2.0/24 is directly connected, Loopback1
L     192.0.2.1/32 is directly connected, Loopback1
B     198.18.0.0/22 [20/0] via 203.0.113.5, 01:12:05
C     198.51.100.0/24 is directly connected, Loopback0
L     198.51.100.1/32 is directly connected, Loopback0
C     203.0.113.4/30 is directly connected, GigabitEthernet0/0
L     203.0.113.6/32 is directly connected, GigabitEthernet0/0`,
      'show ip bgp summary': `BGP router identifier 198.51.100.1, local AS number 65002
Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
203.0.113.5     4        65100      80      78        5    0    0 01:12:05        1`,
      'show ip bgp': `   Network          Next Hop            Metric LocPrf Weight Path
*> 192.0.2.0/24     0.0.0.0                  0         32768 i
*> 198.18.0.0/22    203.0.113.5              0             0 65100 65100 65100 i
*> 198.51.100.0/24  0.0.0.0                  0         32768 i`,
      'show ip bgp neighbors': `BGP neighbor is 203.0.113.5,  remote AS 65100, external link
  BGP version 4, remote router ID 10.255.2.2
  BGP state = Established, up for 01:12:05
  Outbound route map configured is RM-CUST-OUT`,
      'show ip prefix-list': `ip prefix-list PL-ISP2-OWN: 1 entries
   seq 10 permit 198.51.100.0/24
ip prefix-list PL-TRANSIT-ISP1: 1 entries
   seq 10 permit 192.0.2.0/24`,
      'show route-map': `route-map RM-CUST-OUT, permit, sequence 10
  Match clauses:
    ip address prefix-lists: PL-ISP2-OWN
route-map RM-CUST-OUT, permit, sequence 20
  Match clauses:
    ip address prefix-lists: PL-TRANSIT-ISP1
  Set clauses:
    as-path prepend 65001`,
    },
  },
};
