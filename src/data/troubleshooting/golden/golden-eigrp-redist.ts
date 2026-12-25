import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_EIGRP_REDIST: GoldenTopology = {
  id: 'golden-eigrp-redist',
  name: 'Dual-ASBR OSPF / EIGRP Named Mode Mutual Redistribution',
  description:
    'Dual-ASBR diamond interconnecting OSPF Area 0 (R1-R2/R3) and EIGRP Named Mode AS 100 (R2/R3-R4-R5) with loop-free tag-based mutual redistribution, AD tuning, EIGRP stub summarization, MD5 auth, and PBR on R1.',
  certTracks: ['ccnp-enarsi'],
  devices: [
    {
      id: 'R1',
      hostname: 'R1',
      role: 'OSPF Area 0 Edge Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 110,
      y: 210,
      loopbackIp: '10.255.1.1',
      managementIp: '10.255.1.1',
      goldenConfig: `hostname R1
!
interface Loopback0
 ip address 10.255.1.1 255.255.255.255
!
interface GigabitEthernet0/0
 description Primary OSPF Link to R2 Gi0/0
 ip address 10.1.12.1 255.255.255.252
 ip ospf cost 10
 no shutdown
!
interface GigabitEthernet0/1
 description OSPF Edge User/App LAN
 ip address 172.16.10.1 255.255.255.0
 ip policy route-map PBR-APP
 no shutdown
!
interface GigabitEthernet0/2
 description Secondary OSPF Link to R3 Gi0/0
 ip address 10.1.13.1 255.255.255.252
 ip ospf cost 20
 no shutdown
!
router ospf 1
 router-id 10.255.1.1
 passive-interface GigabitEthernet0/1
 network 10.1.12.0 0.0.0.3 area 0
 network 10.1.13.0 0.0.0.3 area 0
 network 10.255.1.1 0.0.0.0 area 0
 network 172.16.10.0 0.0.0.255 area 0
!
ip access-list extended ACL-APP
 permit ip 172.16.10.0 0.0.0.255 10.40.2.0 0.0.0.255
!
route-map PBR-APP permit 10
 match ip address ACL-APP
 set ip next-hop 10.1.13.2
!
end`,
    },
    {
      id: 'R2',
      hostname: 'R2',
      role: 'Primary ASBR (OSPF <-> EIGRP)',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 315,
      y: 105,
      loopbackIp: '10.255.1.2',
      managementIp: '10.255.1.2',
      goldenConfig: `hostname R2
!
key chain EIGRP-AUTH
 key 1
  key-string EigrpSec100!
!
interface Loopback0
 ip address 10.255.1.2 255.255.255.255
!
interface GigabitEthernet0/0
 description OSPF Area 0 Link to R1 Gi0/0
 ip address 10.1.12.2 255.255.255.252
 ip ospf cost 10
 no shutdown
!
interface GigabitEthernet0/1
 description EIGRP AS 100 Link to R4 Gi0/0
 ip address 10.1.24.1 255.255.255.252
 delay 100
 no shutdown
!
router ospf 1
 router-id 10.255.1.2
 network 10.1.12.0 0.0.0.3 area 0
 network 10.255.1.2 0.0.0.0 area 0
 redistribute eigrp 100 subnets route-map RM-EIGRP-TO-OSPF
 distance ospf external 175
!
router eigrp NAMED
 !
 address-family ipv4 unicast autonomous-system 100
  eigrp router-id 10.255.1.2
  network 10.1.24.0 0.0.0.3
  af-interface GigabitEthernet0/1
   authentication mode md5
   authentication key-chain EIGRP-AUTH
  exit-af-interface
  topology base
   distance eigrp 90 170
   redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM-OSPF-TO-EIGRP
  exit-af-topology
 exit-address-family
!
route-map RM-OSPF-TO-EIGRP deny 10
 match tag 90
!
route-map RM-OSPF-TO-EIGRP permit 20
 set tag 110
!
route-map RM-EIGRP-TO-OSPF deny 10
 match tag 110
!
route-map RM-EIGRP-TO-OSPF permit 20
 set tag 90
!
end`,
    },
    {
      id: 'R3',
      hostname: 'R3',
      role: 'Secondary ASBR (OSPF <-> EIGRP)',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 315,
      y: 315,
      loopbackIp: '10.255.1.3',
      managementIp: '10.255.1.3',
      goldenConfig: `hostname R3
!
key chain EIGRP-AUTH
 key 1
  key-string EigrpSec100!
!
interface Loopback0
 ip address 10.255.1.3 255.255.255.255
!
interface GigabitEthernet0/0
 description OSPF Area 0 Link to R1 Gi0/2
 ip address 10.1.13.2 255.255.255.252
 ip ospf cost 20
 no shutdown
!
interface GigabitEthernet0/1
 description EIGRP AS 100 Link to R4 Gi0/1
 ip address 10.1.34.1 255.255.255.252
 delay 500
 no shutdown
!
router ospf 1
 router-id 10.255.1.3
 network 10.1.13.0 0.0.0.3 area 0
 network 10.255.1.3 0.0.0.0 area 0
 redistribute eigrp 100 subnets route-map RM-EIGRP-TO-OSPF
 distance ospf external 175
!
router eigrp NAMED
 !
 address-family ipv4 unicast autonomous-system 100
  eigrp router-id 10.255.1.3
  network 10.1.34.0 0.0.0.3
  af-interface GigabitEthernet0/1
   authentication mode md5
   authentication key-chain EIGRP-AUTH
  exit-af-interface
  topology base
   distance eigrp 90 170
   redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM-OSPF-TO-EIGRP
  exit-af-topology
 exit-address-family
!
route-map RM-OSPF-TO-EIGRP deny 10
 match tag 90
!
route-map RM-OSPF-TO-EIGRP permit 20
 set tag 110
!
route-map RM-EIGRP-TO-OSPF deny 10
 match tag 110
!
route-map RM-EIGRP-TO-OSPF permit 20
 set tag 90
!
end`,
    },
    {
      id: 'R4',
      hostname: 'R4',
      role: 'EIGRP Core Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 525,
      y: 210,
      loopbackIp: '10.255.1.4',
      managementIp: '10.255.1.4',
      goldenConfig: `hostname R4
!
key chain EIGRP-AUTH
 key 1
  key-string EigrpSec100!
!
interface Loopback0
 ip address 10.255.1.4 255.255.255.255
!
interface GigabitEthernet0/0
 description Primary EIGRP Link to R2 Gi0/1
 ip address 10.1.24.2 255.255.255.252
 delay 100
 no shutdown
!
interface GigabitEthernet0/1
 description Secondary EIGRP Link to R3 Gi0/1
 ip address 10.1.34.2 255.255.255.252
 delay 500
 no shutdown
!
interface GigabitEthernet0/2
 description EIGRP Stub Link to R5 Gi0/0
 ip address 10.1.45.1 255.255.255.252
 no shutdown
!
router eigrp NAMED
 !
 address-family ipv4 unicast autonomous-system 100
  eigrp router-id 10.255.1.4
  network 10.1.24.0 0.0.0.3
  network 10.1.34.0 0.0.0.3
  network 10.1.45.0 0.0.0.3
  network 10.255.1.4 0.0.0.0
  af-interface GigabitEthernet0/0
   authentication mode md5
   authentication key-chain EIGRP-AUTH
  exit-af-interface
  af-interface GigabitEthernet0/1
   authentication mode md5
   authentication key-chain EIGRP-AUTH
  exit-af-interface
  af-interface GigabitEthernet0/2
   authentication mode md5
   authentication key-chain EIGRP-AUTH
  exit-af-interface
 exit-address-family
!
end`,
    },
    {
      id: 'R5',
      hostname: 'R5',
      role: 'EIGRP Stub Branch Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4321',
      x: 730,
      y: 210,
      loopbackIp: '10.255.1.5',
      managementIp: '10.255.1.5',
      goldenConfig: `hostname R5
!
key chain EIGRP-AUTH
 key 1
  key-string EigrpSec100!
!
interface Loopback0
 ip address 10.255.1.5 255.255.255.255
!
interface Loopback1
 description Branch LAN 1
 ip address 10.40.1.1 255.255.255.0
!
interface Loopback2
 description Branch App LAN 2
 ip address 10.40.2.1 255.255.255.0
!
interface GigabitEthernet0/0
 description EIGRP Uplink to R4 Gi0/2
 ip address 10.1.45.2 255.255.255.252
 no shutdown
!
router eigrp NAMED
 !
 address-family ipv4 unicast autonomous-system 100
  eigrp router-id 10.255.1.5
  eigrp stub connected summary
  network 10.1.45.0 0.0.0.3
  network 10.255.1.5 0.0.0.0
  network 10.40.1.0 0.0.0.255
  network 10.40.2.0 0.0.0.255
  af-interface GigabitEthernet0/0
   authentication mode md5
   authentication key-chain EIGRP-AUTH
   summary-address 10.40.0.0 255.255.252.0
  exit-af-interface
 exit-address-family
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-r1-r2',
      source: 'R1',
      target: 'R2',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.1.12.0/30',
      label: 'OSPF A0 (Cost 10)',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r1-r3',
      source: 'R1',
      target: 'R3',
      sourceIntf: 'GigabitEthernet0/2',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.1.13.0/30',
      label: 'OSPF A0 (Cost 20)',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r2-r4',
      source: 'R2',
      target: 'R4',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.1.24.0/30',
      label: 'EIGRP AS 100 (Pri)',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r3-r4',
      source: 'R3',
      target: 'R4',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/1',
      subnet: '10.1.34.0/30',
      label: 'EIGRP AS 100 (Sec)',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r4-r5',
      source: 'R4',
      target: 'R5',
      sourceIntf: 'GigabitEthernet0/2',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.1.45.0/30',
      label: 'EIGRP Stub',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-ospf',
      label: 'OSPF Area 0',
      sublabel: 'Tag 110 -> EIGRP',
      color: 'blue',
      nodeIds: ['R1'],
    },
    {
      id: 'zone-asbr',
      label: 'Dual ASBR Boundary',
      sublabel: 'Mutual Redist + AD Tune',
      color: 'amber',
      nodeIds: ['R2', 'R3'],
      dashed: true,
    },
    {
      id: 'zone-eigrp',
      label: 'EIGRP Named AS 100',
      sublabel: 'Tag 90 -> OSPF',
      color: 'emerald',
      nodeIds: ['R4', 'R5'],
    },
  ],
  baselineOutputs: {
    R1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.1.12.1       YES NVRAM  up                    up
GigabitEthernet0/1     172.16.10.1     YES NVRAM  up                    up
GigabitEthernet0/2     10.1.13.1       YES NVRAM  up                    up
Loopback0              10.255.1.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: C - connected, L - local, O - OSPF, E2 - OSPF external type 2
Gateway of last resort is not set

C     10.1.12.0/30 is directly connected, GigabitEthernet0/0
C     10.1.13.0/30 is directly connected, GigabitEthernet0/2
O E2  10.1.24.0/30 [110/20] via 10.1.12.2, 00:52:14, GigabitEthernet0/0
O E2  10.1.34.0/30 [110/20] via 10.1.12.2, 00:52:14, GigabitEthernet0/0
O E2  10.1.45.0/30 [110/20] via 10.1.12.2, 00:52:14, GigabitEthernet0/0
O E2  10.40.0.0/22 [110/20] via 10.1.12.2, 00:52:14, GigabitEthernet0/0
C     10.255.1.1/32 is directly connected, Loopback0
O     10.255.1.2/32 [110/11] via 10.1.12.2, 00:52:18, GigabitEthernet0/0
O     10.255.1.3/32 [110/21] via 10.1.13.2, 00:52:18, GigabitEthernet0/2
O E2  10.255.1.4/32 [110/20] via 10.1.12.2, 00:52:14, GigabitEthernet0/0
O E2  10.255.1.5/32 [110/20] via 10.1.12.2, 00:52:14, GigabitEthernet0/0
C     172.16.10.0/24 is directly connected, GigabitEthernet0/1`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.1.1
  Number of areas in this router is 1. 1 normal 0 stub 0 nssa
  Routing for Networks:
    10.1.12.0 0.0.0.3 area 0
    10.1.13.0 0.0.0.3 area 0
    10.255.1.1 0.0.0.0 area 0
    172.16.10.0 0.0.0.255 area 0
  Passive Interface(s):
    GigabitEthernet0/1
  Distance: (default is 110)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.1.2        1   FULL/DR         00:00:36    10.1.12.2       GigabitEthernet0/0
10.255.1.3        1   FULL/DR         00:00:34    10.1.13.2       GigabitEthernet0/2`,
      'show access-lists': `Extended IP access list ACL-APP
    10 permit ip 172.16.10.0 0.0.0.255 10.40.2.0 0.0.0.255 (120 matches)`,
      'show route-map': `route-map PBR-APP, permit, sequence 10
  Match clauses:
    ip address (access-lists): ACL-APP
  Set clauses:
    ip next-hop 10.1.13.2
  Policy routing matches: 120 packets, 12000 bytes`,
      'show ip policy': `Interface      Route map
Gi0/1          PBR-APP`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R2               Gig 0/0           162              R B   ISR4331   Gig 0/0
R3               Gig 0/2           160              R B   ISR4331   Gig 0/0`,
      'ping 10.40.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'ping 10.40.1.1 source 172.16.10.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
Packet sent with a source address of 172.16.10.1
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'ping 10.255.1.5': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.1.5, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'traceroute 10.40.1.1': `Type escape sequence to abort.
Tracing the route to 10.40.1.1
  1 10.1.12.2 1 msec 1 msec 1 msec
  2 10.1.24.2 1 msec 1 msec 1 msec
  3 10.1.45.2 2 msec 2 msec 2 msec`,
      'traceroute 10.40.2.1 source 172.16.10.1': `Type escape sequence to abort.
Tracing the route to 10.40.2.1
  1 10.1.13.2 1 msec 1 msec 1 msec
  2 10.1.34.2 2 msec 2 msec 2 msec
  3 10.1.45.2 3 msec 3 msec 3 msec`,
    },
    R2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.1.12.2       YES NVRAM  up                    up
GigabitEthernet0/1     10.1.24.1       YES NVRAM  up                    up
Loopback0              10.255.1.2      YES NVRAM  up                    up`,
      'show ip route': `C     10.1.12.0/30 is directly connected, GigabitEthernet0/0
O     10.1.13.0/30 [110/30] via 10.1.12.1, 00:52:16, GigabitEthernet0/0
C     10.1.24.0/30 is directly connected, GigabitEthernet0/1
D     10.1.34.0/30 [90/307200] via 10.1.24.2, 00:52:14, GigabitEthernet0/1
D     10.1.45.0/30 [90/281600] via 10.1.24.2, 00:52:14, GigabitEthernet0/1
D     10.40.0.0/22 [90/294400] via 10.1.24.2, 00:52:14, GigabitEthernet0/1
O     10.255.1.1/32 [110/11] via 10.1.12.1, 00:52:16, GigabitEthernet0/0
C     10.255.1.2/32 is directly connected, Loopback0
O     10.255.1.3/32 [110/31] via 10.1.12.1, 00:52:16, GigabitEthernet0/0
D     10.255.1.4/32 [90/281600] via 10.1.24.2, 00:52:14, GigabitEthernet0/1
D     10.255.1.5/32 [90/294400] via 10.1.24.2, 00:52:14, GigabitEthernet0/1
O     172.16.10.0/24 [110/11] via 10.1.12.1, 00:52:16, GigabitEthernet0/0`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.1.2
  It is an autonomous system boundary router
  Redistributing External Routes from,
    eigrp 100, includes subnets in redistribution, route-map RM-EIGRP-TO-OSPF
  Distance: (default is 110)
    Address-type: external 175
Routing Protocol is "eigrp 100"
  EIGRP-IPv4 VR(NAMED) Address-Family Protocol for AS(100)
  Metric weight K1=1, K2=0, K3=1, K4=0, K5=0 K6=0
  Router-ID: 10.255.1.2
  Redistributing: ospf 1 (route-map RM-OSPF-TO-EIGRP)
  Distance: internal 90 external 170`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.1.1        1   FULL/BDR        00:00:35    10.1.12.1       GigabitEthernet0/0`,
      'show ip eigrp neighbors': `EIGRP-IPv4 VR(NAMED) Address-Family Neighbors for AS(100)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
0   10.1.24.2               Gi0/1                    12 00:52:15    4   100  0  24`,
      'show ip eigrp topology': `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.2)
Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply
P 10.40.0.0/22, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1
P 172.16.10.0/24, 1 successors, FD is 2562560
        via Redistributed (2562560/0)
P 10.255.1.5/32, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1`,
      'show ip eigrp interfaces detail': `EIGRP-IPv4 VR(NAMED) Address-Family Interfaces for AS(100)
                              Xmit Queue   PeerQ        Mean   Pacing Time   Multicast    Pending
Interface              Peers  Un/Reliable  Un/Reliable  SRTT   Un/Reliable   Flow Timer   Routes
Gi0/1                    1        0/0       0/0           4       0/0           50           0
  Hello-interval is 5, Hold-time is 15
  Authentication mode is md5, key-chain is EIGRP-AUTH`,
      'show route-map': `route-map RM-OSPF-TO-EIGRP, deny, sequence 10
  Match clauses:
    tag 90
  Set clauses:
route-map RM-OSPF-TO-EIGRP, permit, sequence 20
  Match clauses:
  Set clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, deny, sequence 10
  Match clauses:
    tag 110
  Set clauses:
route-map RM-EIGRP-TO-OSPF, permit, sequence 20
  Match clauses:
  Set clauses:
    tag 90`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1               Gig 0/0           160              R B   ISR4331   Gig 0/0
R4               Gig 0/1           158              R B   ISR4331   Gig 0/0`,
      'ping 10.40.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
    R3: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.1.13.2       YES NVRAM  up                    up
GigabitEthernet0/1     10.1.34.1       YES NVRAM  up                    up
Loopback0              10.255.1.3      YES NVRAM  up                    up`,
      'show ip route': `O     10.1.12.0/30 [110/30] via 10.1.13.1, 00:52:16, GigabitEthernet0/0
C     10.1.13.0/30 is directly connected, GigabitEthernet0/0
D     10.1.24.0/30 [90/307200] via 10.1.34.2, 00:52:14, GigabitEthernet0/1
C     10.1.34.0/30 is directly connected, GigabitEthernet0/1
D     10.1.45.0/30 [90/384000] via 10.1.34.2, 00:52:14, GigabitEthernet0/1
D     10.40.0.0/22 [90/396800] via 10.1.34.2, 00:52:14, GigabitEthernet0/1
O     10.255.1.1/32 [110/21] via 10.1.13.1, 00:52:16, GigabitEthernet0/0
O     10.255.1.2/32 [110/31] via 10.1.13.1, 00:52:16, GigabitEthernet0/0
C     10.255.1.3/32 is directly connected, Loopback0
D     10.255.1.4/32 [90/384000] via 10.1.34.2, 00:52:14, GigabitEthernet0/1
D     10.255.1.5/32 [90/396800] via 10.1.34.2, 00:52:14, GigabitEthernet0/1
O     172.16.10.0/24 [110/21] via 10.1.13.1, 00:52:16, GigabitEthernet0/0`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.1.3
  It is an autonomous system boundary router
  Redistributing External Routes from,
    eigrp 100, includes subnets in redistribution, route-map RM-EIGRP-TO-OSPF
  Distance: (default is 110)
    Address-type: external 175
Routing Protocol is "eigrp 100"
  EIGRP-IPv4 VR(NAMED) Address-Family Protocol for AS(100)
  Metric weight K1=1, K2=0, K3=1, K4=0, K5=0 K6=0
  Router-ID: 10.255.1.3
  Redistributing: ospf 1 (route-map RM-OSPF-TO-EIGRP)
  Distance: internal 90 external 170`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.1.1        1   FULL/BDR        00:00:34    10.1.13.1       GigabitEthernet0/0`,
      'show ip eigrp neighbors': `EIGRP-IPv4 VR(NAMED) Address-Family Neighbors for AS(100)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
0   10.1.34.2               Gi0/1                    13 00:52:14    5   100  0  24`,
      'show ip eigrp topology': `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.3)
P 10.40.0.0/22, 1 successors, FD is 396800
        via 10.1.34.2 (396800/268800), GigabitEthernet0/1
P 172.16.10.0/24, 1 successors, FD is 2562560
        via Redistributed (2562560/0)`,
      'show ip eigrp interfaces detail': `EIGRP-IPv4 VR(NAMED) Address-Family Interfaces for AS(100)
Interface              Peers  Hello/Hold  Auth   Key-chain
Gi0/1                    1      5/15       md5   EIGRP-AUTH`,
      'show route-map': `route-map RM-OSPF-TO-EIGRP, deny, sequence 10
  Match clauses:
    tag 90
route-map RM-OSPF-TO-EIGRP, permit, sequence 20
  Set clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, deny, sequence 10
  Match clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, permit, sequence 20
  Set clauses:
    tag 90`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1               Gig 0/0           159              R B   ISR4331   Gig 0/2
R4               Gig 0/1           158              R B   ISR4331   Gig 0/1`,
      'ping 10.40.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
    R4: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.1.24.2       YES NVRAM  up                    up
GigabitEthernet0/1     10.1.34.2       YES NVRAM  up                    up
GigabitEthernet0/2     10.1.45.1       YES NVRAM  up                    up
Loopback0              10.255.1.4      YES NVRAM  up                    up`,
      'show ip route': `D EX  10.1.12.0/30 [170/2588160] via 10.1.24.1, 00:52:12, GigabitEthernet0/0
D EX  10.1.13.0/30 [170/2588160] via 10.1.24.1, 00:52:12, GigabitEthernet0/0
C     10.1.24.0/30 is directly connected, GigabitEthernet0/0
C     10.1.34.0/30 is directly connected, GigabitEthernet0/1
C     10.1.45.0/30 is directly connected, GigabitEthernet0/2
D     10.40.0.0/22 [90/268800] via 10.1.45.2, 00:52:14, GigabitEthernet0/2
D EX  10.255.1.1/32 [170/2588160] via 10.1.24.1, 00:52:12, GigabitEthernet0/0
D EX  10.255.1.2/32 [170/2588160] via 10.1.24.1, 00:52:12, GigabitEthernet0/0
D EX  10.255.1.3/32 [170/2588160] via 10.1.24.1, 00:52:12, GigabitEthernet0/0
C     10.255.1.4/32 is directly connected, Loopback0
D     10.255.1.5/32 [90/268800] via 10.1.45.2, 00:52:14, GigabitEthernet0/2
D EX  172.16.10.0/24 [170/2588160] via 10.1.24.1, 00:52:12, GigabitEthernet0/0`,
      'show ip protocols': `Routing Protocol is "eigrp 100"
  EIGRP-IPv4 VR(NAMED) Address-Family Protocol for AS(100)
  Metric weight K1=1, K2=0, K3=1, K4=0, K5=0 K6=0
  Router-ID: 10.255.1.4
  Distance: internal 90 external 170`,
      'show ip eigrp neighbors': `EIGRP-IPv4 VR(NAMED) Address-Family Neighbors for AS(100)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
2   10.1.45.2               Gi0/2                    14 00:52:16    3   100  0  12
1   10.1.34.1               Gi0/1                    12 00:52:15    5   100  0  26
0   10.1.24.1               Gi0/0                    11 00:52:15    4   100  0  28`,
      'show ip eigrp topology': `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.4)
P 10.40.0.0/22, 1 successors, FD is 268800
        via 10.1.45.2 (268800/128256), GigabitEthernet0/2
P 172.16.10.0/24, 1 successors, FD is 2588160
        via 10.1.24.1 (2588160/2562560), GigabitEthernet0/0
        via 10.1.34.1 (2690560/2562560), GigabitEthernet0/1`,
      'show ip eigrp interfaces detail': `EIGRP-IPv4 VR(NAMED) Address-Family Interfaces for AS(100)
Interface              Peers  Hello/Hold  Auth   Key-chain
Gi0/0                    1      5/15       md5   EIGRP-AUTH
Gi0/1                    1      5/15       md5   EIGRP-AUTH
Gi0/2                    1      5/15       md5   EIGRP-AUTH`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R2               Gig 0/0           158              R B   ISR4331   Gig 0/1
R3               Gig 0/1           157              R B   ISR4331   Gig 0/1
R5               Gig 0/2           161              R B   ISR4321   Gig 0/0`,
      'ping 172.16.10.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.16.10.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
    R5: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.1.45.2       YES NVRAM  up                    up
Loopback0              10.255.1.5      YES NVRAM  up                    up
Loopback1              10.40.1.1       YES NVRAM  up                    up
Loopback2              10.40.2.1       YES NVRAM  up                    up`,
      'show ip route': `D EX  10.1.12.0/30 [170/2613760] via 10.1.45.1, 00:52:12, GigabitEthernet0/0
D EX  10.1.13.0/30 [170/2613760] via 10.1.45.1, 00:52:12, GigabitEthernet0/0
D     10.1.24.0/30 [90/281600] via 10.1.45.1, 00:52:14, GigabitEthernet0/0
D     10.1.34.0/30 [90/384000] via 10.1.45.1, 00:52:14, GigabitEthernet0/0
C     10.1.45.0/30 is directly connected, GigabitEthernet0/0
D     10.40.0.0/22 is a summary, 00:52:15, Null0
C     10.40.1.0/24 is directly connected, Loopback1
C     10.40.2.0/24 is directly connected, Loopback2
D EX  10.255.1.1/32 [170/2613760] via 10.1.45.1, 00:52:12, GigabitEthernet0/0
D EX  10.255.1.2/32 [170/2613760] via 10.1.45.1, 00:52:12, GigabitEthernet0/0
D EX  10.255.1.3/32 [170/2613760] via 10.1.45.1, 00:52:12, GigabitEthernet0/0
D     10.255.1.4/32 [90/268800] via 10.1.45.1, 00:52:14, GigabitEthernet0/0
C     10.255.1.5/32 is directly connected, Loopback0
D EX  172.16.10.0/24 [170/2613760] via 10.1.45.1, 00:52:12, GigabitEthernet0/0`,
      'show ip protocols': `Routing Protocol is "eigrp 100"
  EIGRP-IPv4 VR(NAMED) Address-Family Protocol for AS(100)
  Metric weight K1=1, K2=0, K3=1, K4=0, K5=0 K6=0
  Router-ID: 10.255.1.5
  EIGRP Stub Routing Enabled
    Connected Summary
  Distance: internal 90 external 170`,
      'show ip eigrp neighbors': `EIGRP-IPv4 VR(NAMED) Address-Family Neighbors for AS(100)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
0   10.1.45.1               Gi0/0                    12 00:52:16    3   100  0  34`,
      'show ip eigrp topology': `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.5)
P 10.40.0.0/22, 1 successors, FD is 128256
        via Summary (128256/0), Null0
P 172.16.10.0/24, 1 successors, FD is 2613760
        via 10.1.45.1 (2613760/2588160), GigabitEthernet0/0`,
      'show ip eigrp interfaces detail': `EIGRP-IPv4 VR(NAMED) Address-Family Interfaces for AS(100)
Interface              Peers  Hello/Hold  Auth   Key-chain
Gi0/0                    1      5/15       md5   EIGRP-AUTH`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R4               Gig 0/0           160              R B   ISR4331   Gig 0/2`,
      'ping 172.16.10.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.16.10.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'ping 172.16.10.1 source 10.40.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.16.10.1, timeout is 2 seconds:
Packet sent with a source address of 10.40.1.1
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
      'traceroute 172.16.10.1': `Type escape sequence to abort.
Tracing the route to 172.16.10.1
  1 10.1.45.1 1 msec 1 msec 1 msec
  2 10.1.24.1 2 msec 2 msec 2 msec
  3 10.1.12.1 3 msec 3 msec 3 msec`,
    },
  },
};
