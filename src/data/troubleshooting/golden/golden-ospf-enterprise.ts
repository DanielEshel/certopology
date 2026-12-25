import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_OSPF_ENTERPRISE: GoldenTopology = {
  id: 'golden-ospf-enterprise',
  name: 'Multi-Area Enterprise OSPFv2 / OSPFv3 with BFD',
  description:
    'Four-router linear enterprise OSPF backbone spanning Area 10 (Stub), Area 0 (MD5-authenticated broadcast backbone), and Area 20 (NSSA) with ABR summarization, passive LANs, BFD, and dual-stack OSPFv3.',
  certTracks: ['ccna-200-301', 'ccnp-enarsi'],
  devices: [
    {
      id: 'R1',
      hostname: 'R1',
      role: 'Area 10 Stub Edge Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 110,
      y: 210,
      loopbackIp: '10.255.0.1',
      managementIp: '10.255.0.1',
      goldenConfig: `hostname R1
!
ipv6 unicast-routing
!
interface Loopback0
 ip address 10.255.0.1 255.255.255.255
 ipv6 address 2001:db8:255::1/128
 ospfv3 1 ipv6 area 10
!
interface GigabitEthernet0/0
 description Area 10 P2P Link to R2 Gi0/0
 ip address 10.10.12.1 255.255.255.252
 ip mtu 1500
 ip ospf network point-to-point
 ip ospf bfd
 bfd interval 100 min_rx 100 multiplier 3
 ipv6 address 2001:db8:10:12::1/64
 ospfv3 1 ipv6 area 10
 ospfv3 1 ipv6 network point-to-point
 no shutdown
!
interface GigabitEthernet0/1
 description Area 10 User LAN
 ip address 10.10.1.1 255.255.255.0
 ipv6 address 2001:db8:10:1::1/64
 ospfv3 1 ipv6 area 10
 no shutdown
!
router ospf 1
 router-id 10.255.0.1
 auto-cost reference-bandwidth 1000
 area 10 stub
 passive-interface GigabitEthernet0/1
 network 10.10.1.0 0.0.0.255 area 10
 network 10.10.12.0 0.0.0.3 area 10
 network 10.255.0.1 0.0.0.0 area 10
!
router ospfv3 1
 router-id 10.255.0.1
 address-family ipv6 unicast
  area 10 stub
  passive-interface GigabitEthernet0/1
 exit-address-family
!
end`,
    },
    {
      id: 'R2',
      hostname: 'R2',
      role: 'ABR (Area 10 / Area 0)',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 315,
      y: 210,
      loopbackIp: '10.255.0.2',
      managementIp: '10.255.0.2',
      goldenConfig: `hostname R2
!
ipv6 unicast-routing
!
interface Loopback0
 ip address 10.255.0.2 255.255.255.255
 ipv6 address 2001:db8:255::2/128
 ospfv3 1 ipv6 area 0
!
interface GigabitEthernet0/0
 description Area 10 P2P Link to R1 Gi0/0
 ip address 10.10.12.2 255.255.255.252
 ip mtu 1500
 ip ospf network point-to-point
 ip ospf bfd
 bfd interval 100 min_rx 100 multiplier 3
 ipv6 address 2001:db8:10:12::2/64
 ospfv3 1 ipv6 area 10
 ospfv3 1 ipv6 network point-to-point
 no shutdown
!
interface GigabitEthernet0/1
 description Area 0 Backbone Link to R3 Gi0/0
 ip address 10.10.23.1 255.255.255.252
 ip mtu 1500
 ip ospf network broadcast
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 OspfArea0Key
 ip ospf bfd
 bfd interval 100 min_rx 100 multiplier 3
 ipv6 address 2001:db8:0:23::1/64
 ospfv3 1 ipv6 area 0
 no shutdown
!
router ospf 1
 router-id 10.255.0.2
 auto-cost reference-bandwidth 1000
 area 10 stub
 area 10 range 10.10.0.0 255.255.252.0
 network 10.10.12.0 0.0.0.3 area 10
 network 10.10.23.0 0.0.0.3 area 0
 network 10.255.0.2 0.0.0.0 area 0
!
router ospfv3 1
 router-id 10.255.0.2
 address-family ipv6 unicast
  area 10 stub
 exit-address-family
!
end`,
    },
    {
      id: 'R3',
      hostname: 'R3',
      role: 'ABR (Area 0 / Area 20)',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 525,
      y: 210,
      loopbackIp: '10.255.0.3',
      managementIp: '10.255.0.3',
      goldenConfig: `hostname R3
!
ipv6 unicast-routing
!
interface Loopback0
 ip address 10.255.0.3 255.255.255.255
 ipv6 address 2001:db8:255::3/128
 ospfv3 1 ipv6 area 0
!
interface GigabitEthernet0/0
 description Area 0 Backbone Link to R2 Gi0/1
 ip address 10.10.23.2 255.255.255.252
 ip mtu 1500
 ip ospf network broadcast
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 OspfArea0Key
 ip ospf bfd
 bfd interval 100 min_rx 100 multiplier 3
 ipv6 address 2001:db8:0:23::2/64
 ospfv3 1 ipv6 area 0
 no shutdown
!
interface GigabitEthernet0/1
 description Area 20 NSSA P2P Link to R4 Gi0/0
 ip address 10.10.34.1 255.255.255.252
 ip mtu 1500
 ip ospf network point-to-point
 ip ospf bfd
 bfd interval 100 min_rx 100 multiplier 3
 ipv6 address 2001:db8:20:34::1/64
 ospfv3 1 ipv6 area 20
 ospfv3 1 ipv6 network point-to-point
 no shutdown
!
router ospf 1
 router-id 10.255.0.3
 auto-cost reference-bandwidth 1000
 area 20 nssa
 network 10.10.23.0 0.0.0.3 area 0
 network 10.10.34.0 0.0.0.3 area 20
 network 10.255.0.3 0.0.0.0 area 0
!
router ospfv3 1
 router-id 10.255.0.3
 address-family ipv6 unicast
  area 20 nssa
 exit-address-family
!
end`,
    },
    {
      id: 'R4',
      hostname: 'R4',
      role: 'Area 20 NSSA ASBR Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 730,
      y: 210,
      loopbackIp: '10.255.0.4',
      managementIp: '10.255.0.4',
      goldenConfig: `hostname R4
!
ipv6 unicast-routing
!
interface Loopback0
 ip address 10.255.0.4 255.255.255.255
 ipv6 address 2001:db8:255::4/128
 ospfv3 1 ipv6 area 20
!
interface Loopback1
 description Redistributed External Subnet
 ip address 172.20.4.1 255.255.255.0
!
interface GigabitEthernet0/0
 description Area 20 NSSA P2P Link to R3 Gi0/1
 ip address 10.10.34.2 255.255.255.252
 ip mtu 1500
 ip ospf network point-to-point
 ip ospf bfd
 bfd interval 100 min_rx 100 multiplier 3
 ipv6 address 2001:db8:20:34::2/64
 ospfv3 1 ipv6 area 20
 ospfv3 1 ipv6 network point-to-point
 no shutdown
!
interface GigabitEthernet0/1
 description Area 20 Branch LAN
 ip address 10.10.4.1 255.255.255.0
 ipv6 address 2001:db8:20:4::1/64
 ospfv3 1 ipv6 area 20
 no shutdown
!
router ospf 1
 router-id 10.255.0.4
 auto-cost reference-bandwidth 1000
 area 20 nssa
 passive-interface GigabitEthernet0/1
 network 10.10.4.0 0.0.0.255 area 20
 network 10.10.34.0 0.0.0.3 area 20
 network 10.255.0.4 0.0.0.0 area 20
 redistribute connected subnets route-map RM-EXT
!
route-map RM-EXT permit 10
 match interface Loopback1
!
router ospfv3 1
 router-id 10.255.0.4
 address-family ipv6 unicast
  area 20 nssa
  passive-interface GigabitEthernet0/1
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
      subnet: '10.10.12.0/30',
      label: 'Area 10 Stub (P2P)',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r2-r3',
      source: 'R2',
      target: 'R3',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.10.23.0/30',
      label: 'Area 0 (MD5 + BFD)',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-r3-r4',
      source: 'R3',
      target: 'R4',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.10.34.0/30',
      label: 'Area 20 NSSA (P2P)',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-area10',
      label: 'Area 10 (Stub)',
      color: 'cyan',
      nodeIds: ['R1'],
      dashed: true,
    },
    {
      id: 'zone-area0',
      label: 'Area 0 (Backbone)',
      color: 'emerald',
      nodeIds: ['R2', 'R3'],
    },
    {
      id: 'zone-area20',
      label: 'Area 20 (NSSA)',
      color: 'violet',
      nodeIds: ['R4'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    R1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.10.12.1      YES NVRAM  up                    up
GigabitEthernet0/1     10.10.1.1       YES NVRAM  up                    up
Loopback0              10.255.0.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: C - connected, L - local, O - OSPF, IA - OSPF inter area
Gateway of last resort is 10.10.12.2 to network 0.0.0.0

O*IA  0.0.0.0/0 [110/2] via 10.10.12.2, 00:45:12, GigabitEthernet0/0
C     10.10.1.0/24 is directly connected, GigabitEthernet0/1
O IA  10.10.4.0/24 [110/4] via 10.10.12.2, 00:45:12, GigabitEthernet0/0
C     10.10.12.0/30 is directly connected, GigabitEthernet0/0
O IA  10.10.23.0/30 [110/2] via 10.10.12.2, 00:45:12, GigabitEthernet0/0
O IA  10.10.34.0/30 [110/3] via 10.10.12.2, 00:45:12, GigabitEthernet0/0
C     10.255.0.1/32 is directly connected, Loopback0
O IA  10.255.0.2/32 [110/2] via 10.10.12.2, 00:45:12, GigabitEthernet0/0
O IA  10.255.0.3/32 [110/3] via 10.10.12.2, 00:45:12, GigabitEthernet0/0
O IA  10.255.0.4/32 [110/4] via 10.10.12.2, 00:45:12, GigabitEthernet0/0`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.0.1
  It is a stub router
  Number of areas in this router is 1. 0 normal 1 stub 0 nssa
  Maximum path: 4
  Routing for Networks:
    10.10.1.0 0.0.0.255 area 10
    10.10.12.0 0.0.0.3 area 10
    10.255.0.1 0.0.0.0 area 10
  Passive Interface(s):
    GigabitEthernet0/1
  Distance: (default is 110)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        0   FULL/  -        00:00:35    10.10.12.2      GigabitEthernet0/0`,
      'show ip ospf interface brief': `Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     10              10.255.0.1/32      1     LOOP  0/0
Gi0/1        1     10              10.10.1.1/24       1     DR    0/0
Gi0/0        1     10              10.10.12.1/30      1     P2P   1/1`,
      'show ip ospf interface gigabitethernet0/0': `GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.10.12.1/30, Area 10, Attached via Network Statement
  Process ID 1, Router ID 10.255.0.1, Network Type POINT_TO_POINT, Cost: 1
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5
    Hello due in 00:00:04
  BFD enabled
  Neighbor Count is 1, Adjacent neighbor count is 1`,
      'show ip ospf database': `            OSPF Router with ID (10.255.0.1) (Process ID 1)

                Router Link States (Area 10)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.1      10.255.0.1      412         0x80000004 0x004A12 4
10.255.0.2      10.255.0.2      408         0x80000003 0x003B21 2

                Summary Net Link States (Area 10)
Link ID         ADV Router      Age         Seq#       Checksum
0.0.0.0         10.255.0.2      405         0x80000002 0x001C09
10.10.4.0       10.255.0.2      402         0x80000002 0x005E1A
10.10.23.0      10.255.0.2      405         0x80000002 0x002B14
10.10.34.0      10.255.0.2      402         0x80000002 0x007C31
10.255.0.2      10.255.0.2      405         0x80000002 0x009D12
10.255.0.3      10.255.0.2      405         0x80000002 0x008A13
10.255.0.4      10.255.0.2      402         0x80000002 0x007F14`,
      'show ip ospf': ` Routing Process "ospf 1" with ID 10.255.0.1
 Reference bandwidth unit is 1000 mbps
    Area 10
        It is a stub area
        Number of interfaces in this area is 3
        SPF algorithm executed 4 times`,
      'show bfd neighbors': `IPv4 Sessions
NeighAddr                              LD/RD         RH/RS     State     Int
10.10.12.2                              1/1          Up        Up        Gi0/0`,
      'show ipv6 ospf neighbor': `OSPFv3 Router with ID (10.255.0.1) (Process ID 1)

Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
10.255.0.2        0   FULL/  -        00:00:36    3               GigabitEthernet0/0`,
      'show ipv6 route': `OI  ::/0 [110/2] via FE80::10:12:2, GigabitEthernet0/0
C   2001:DB8:10:1::/64 [0/0] via GigabitEthernet0/1, directly connected
C   2001:DB8:10:12::/64 [0/0] via GigabitEthernet0/0, directly connected
OI  2001:DB8:20:4::/64 [110/4] via FE80::10:12:2, GigabitEthernet0/0
OI  2001:DB8:255::4/128 [110/4] via FE80::10:12:2, GigabitEthernet0/0`,
      'show ip policy': `Interface      Route map`,
      'show route-map': `No route-maps configured.`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R2               Gig 0/0           158              R B   ISR4331   Gig 0/0`,
      'ping 10.255.0.4': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.4, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 10.10.4.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 172.20.4.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.4.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'traceroute 10.10.4.1': `Type escape sequence to abort.
Tracing the route to 10.10.4.1
  1 10.10.12.2 1 msec 1 msec 1 msec
  2 10.10.23.2 1 msec 1 msec 1 msec
  3 10.10.34.2 2 msec 2 msec 2 msec`,
    },
    R2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.10.12.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.10.23.1      YES NVRAM  up                    up
Loopback0              10.255.0.2      YES NVRAM  up                    up`,
      'show ip route': `Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 9 subnets, 4 masks
O        10.10.0.0/22 is a summary, 00:45:10, Null0
O        10.10.1.0/24 [110/2] via 10.10.12.1, 00:45:12, GigabitEthernet0/0
O IA     10.10.4.0/24 [110/3] via 10.10.23.2, 00:45:10, GigabitEthernet0/1
C        10.10.12.0/30 is directly connected, GigabitEthernet0/0
C        10.10.23.0/30 is directly connected, GigabitEthernet0/1
O IA     10.10.34.0/30 [110/2] via 10.10.23.2, 00:45:10, GigabitEthernet0/1
O        10.255.0.1/32 [110/2] via 10.10.12.1, 00:45:12, GigabitEthernet0/0
C        10.255.0.2/32 is directly connected, Loopback0
O        10.255.0.3/32 [110/2] via 10.10.23.2, 00:45:10, GigabitEthernet0/1
O IA     10.255.0.4/32 [110/3] via 10.10.23.2, 00:45:10, GigabitEthernet0/1
O E2  172.20.4.0/24 [110/20] via 10.10.23.2, 00:45:08, GigabitEthernet0/1`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.0.2
  It is an area border router
  Number of areas in this router is 2. 1 normal 1 stub 0 nssa
  Area 10 range: 10.10.0.0 255.255.252.0
  Distance: (default is 110)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.1        0   FULL/  -        00:00:34    10.10.12.1      GigabitEthernet0/0
10.255.0.3        1   FULL/DR         00:00:37    10.10.23.2      GigabitEthernet0/1`,
      'show ip ospf interface brief': `Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     0               10.255.0.2/32      1     LOOP  0/0
Gi0/1        1     0               10.10.23.1/30      1     BDR   1/1
Gi0/0        1     10              10.10.12.2/30      1     P2P   1/1`,
      'show ip ospf interface gigabitethernet0/0': `GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.10.12.2/30, Area 10, Attached via Network Statement
  Process ID 1, Router ID 10.255.0.2, Network Type POINT_TO_POINT, Cost: 1
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5
  BFD enabled
  Neighbor Count is 1, Adjacent neighbor count is 1`,
      'show ip ospf database': `            OSPF Router with ID (10.255.0.2) (Process ID 1)

                Router Link States (Area 0)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.2      10.255.0.2      410         0x80000005 0x004111 2
10.255.0.3      10.255.0.3      409         0x80000005 0x003912 2

                Summary Net Link States (Area 0)
Link ID         ADV Router      Age         Seq#       Checksum
10.10.0.0       10.255.0.2      405         0x80000002 0x002A09
10.10.4.0       10.255.0.3      402         0x80000002 0x005C18
10.10.12.0      10.255.0.2      405         0x80000002 0x003C11
10.10.34.0      10.255.0.3      402         0x80000002 0x004E22

                Type-5 AS External Link States
Link ID         ADV Router      Age         Seq#       Checksum Tag
172.20.4.0      10.255.0.3      400         0x80000001 0x008A21 0`,
      'show ip ospf': ` Routing Process "ospf 1" with ID 10.255.0.2
 It is an area border router
 Reference bandwidth unit is 1000 mbps
    Area BACKBONE(0)
        Message digest authentication enabled
    Area 10
        It is a stub area
        Area ranges are
          10.10.0.0/22 Active(1)`,
      'show bfd neighbors': `IPv4 Sessions
NeighAddr                              LD/RD         RH/RS     State     Int
10.10.12.1                              1/1          Up        Up        Gi0/0
10.10.23.2                              2/1          Up        Up        Gi0/1`,
      'show ipv6 ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
10.255.0.1        0   FULL/  -        00:00:35    3               GigabitEthernet0/0
10.255.0.3        1   FULL/DR         00:00:33    3               GigabitEthernet0/1`,
      'show ipv6 route': `C   2001:DB8:0:23::/64 [0/0] via GigabitEthernet0/1, directly connected
O   2001:DB8:10:1::/64 [110/2] via FE80::10:12:1, GigabitEthernet0/0
C   2001:DB8:10:12::/64 [0/0] via GigabitEthernet0/0, directly connected
OI  2001:DB8:20:4::/64 [110/3] via FE80::0:23:2, GigabitEthernet0/1`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1               Gig 0/0           158              R B   ISR4331   Gig 0/0
R3               Gig 0/1           160              R B   ISR4331   Gig 0/0`,
      'ping 10.255.0.3': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.3, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.4.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
    R3: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.10.23.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.10.34.1      YES NVRAM  up                    up
Loopback0              10.255.0.3      YES NVRAM  up                    up`,
      'show ip route': `Gateway of last resort is not set

O IA  10.10.0.0/22 [110/2] via 10.10.23.1, 00:45:10, GigabitEthernet0/0
O     10.10.4.0/24 [110/2] via 10.10.34.2, 00:45:11, GigabitEthernet0/1
O IA  10.10.12.0/30 [110/2] via 10.10.23.1, 00:45:10, GigabitEthernet0/0
C     10.10.23.0/30 is directly connected, GigabitEthernet0/0
C     10.10.34.0/30 is directly connected, GigabitEthernet0/1
O IA  10.255.0.1/32 [110/3] via 10.10.23.1, 00:45:10, GigabitEthernet0/0
O     10.255.0.2/32 [110/2] via 10.10.23.1, 00:45:10, GigabitEthernet0/0
C     10.255.0.3/32 is directly connected, Loopback0
O     10.255.0.4/32 [110/2] via 10.10.34.2, 00:45:11, GigabitEthernet0/1
O N2  172.20.4.0/24 [110/20] via 10.10.34.2, 00:45:09, GigabitEthernet0/1`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.0.3
  It is an area border router
  Number of areas in this router is 2. 1 normal 0 stub 1 nssa
  Distance: (default is 110)`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        1   FULL/BDR        00:00:35    10.10.23.1      GigabitEthernet0/0
10.255.0.4        0   FULL/  -        00:00:32    10.10.34.2      GigabitEthernet0/1`,
      'show ip ospf interface brief': `Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     0               10.255.0.3/32      1     LOOP  0/0
Gi0/0        1     0               10.10.23.2/30      1     DR    1/1
Gi0/1        1     20              10.10.34.1/30      1     P2P   1/1`,
      'show ip ospf interface gigabitethernet0/0': `GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.10.23.2/30, Area 0, Attached via Network Statement
  Process ID 1, Router ID 10.255.0.3, Network Type BROADCAST, Cost: 1
  Message digest authentication enabled
    Youngest key id is 1
  BFD enabled
  Designated Router (ID) 10.255.0.3, Interface address 10.10.23.2
  Backup Designated router (ID) 10.255.0.2, Interface address 10.10.23.1`,
      'show ip ospf database': `            OSPF Router with ID (10.255.0.3) (Process ID 1)

                Type-7 AS External Link States (Area 20)
Link ID         ADV Router      Age         Seq#       Checksum Tag
172.20.4.0      10.255.0.4      401         0x80000001 0x0041C2 0

                Type-5 AS External Link States
Link ID         ADV Router      Age         Seq#       Checksum Tag
172.20.4.0      10.255.0.3      400         0x80000001 0x008A21 0`,
      'show ip ospf': ` Routing Process "ospf 1" with ID 10.255.0.3
 It is an area border router
    Area BACKBONE(0)
        Message digest authentication enabled
    Area 20
        It is a NSSA area
        Perform type-7/type-5 LSA translation`,
      'show bfd neighbors': `IPv4 Sessions
NeighAddr                              LD/RD         RH/RS     State     Int
10.10.23.1                              1/2          Up        Up        Gi0/0
10.10.34.2                              2/1          Up        Up        Gi0/1`,
      'show ipv6 ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
10.255.0.2        1   FULL/BDR        00:00:34    4               GigabitEthernet0/0
10.255.0.4        0   FULL/  -        00:00:36    3               GigabitEthernet0/1`,
      'show ipv6 route': `C   2001:DB8:0:23::/64 [0/0] via GigabitEthernet0/0, directly connected
OI  2001:DB8:10:1::/64 [110/3] via FE80::0:23:1, GigabitEthernet0/0
O   2001:DB8:20:4::/64 [110/2] via FE80::20:34:2, GigabitEthernet0/1
C   2001:DB8:20:34::/64 [0/0] via GigabitEthernet0/1, directly connected`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R2               Gig 0/0           160              R B   ISR4331   Gig 0/1
R4               Gig 0/1           156              R B   ISR4331   Gig 0/0`,
      'ping 10.255.0.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    },
    R4: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.10.34.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.10.4.1       YES NVRAM  up                    up
Loopback0              10.255.0.4      YES NVRAM  up                    up
Loopback1              172.20.4.1      YES NVRAM  up                    up`,
      'show ip route': `Gateway of last resort is not set

O IA  10.10.0.0/22 [110/3] via 10.10.34.1, 00:45:10, GigabitEthernet0/0
C     10.10.4.0/24 is directly connected, GigabitEthernet0/1
O IA  10.10.12.0/30 [110/3] via 10.10.34.1, 00:45:10, GigabitEthernet0/0
O IA  10.10.23.0/30 [110/2] via 10.10.34.1, 00:45:10, GigabitEthernet0/0
C     10.10.34.0/30 is directly connected, GigabitEthernet0/0
O IA  10.255.0.1/32 [110/4] via 10.10.34.1, 00:45:10, GigabitEthernet0/0
O IA  10.255.0.2/32 [110/3] via 10.10.34.1, 00:45:10, GigabitEthernet0/0
O IA  10.255.0.3/32 [110/2] via 10.10.34.1, 00:45:10, GigabitEthernet0/0
C     10.255.0.4/32 is directly connected, Loopback0
C     172.20.4.0/24 is directly connected, Loopback1`,
      'show ip protocols': `Routing Protocol is "ospf 1"
  Router ID 10.255.0.4
  It is an autonomous system boundary router
  Redistributing External Routes from,
    connected, includes subnets in redistribution
  Number of areas in this router is 1. 0 normal 0 stub 1 nssa
  Passive Interface(s):
    GigabitEthernet0/1`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.3        0   FULL/  -        00:00:35    10.10.34.1      GigabitEthernet0/0`,
      'show ip ospf interface brief': `Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     20              10.255.0.4/32      1     LOOP  0/0
Gi0/1        1     20              10.10.4.1/24       1     DR    0/0
Gi0/0        1     20              10.10.34.2/30      1     P2P   1/1`,
      'show ip ospf interface gigabitethernet0/0': `GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.10.34.2/30, Area 20, Attached via Network Statement
  Process ID 1, Router ID 10.255.0.4, Network Type POINT_TO_POINT, Cost: 1
  BFD enabled
  Neighbor Count is 1, Adjacent neighbor count is 1`,
      'show ip ospf database': `            OSPF Router with ID (10.255.0.4) (Process ID 1)

                Router Link States (Area 20)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.3      10.255.0.3      408         0x80000004 0x004D12 2
10.255.0.4      10.255.0.4      405         0x80000004 0x005B22 4

                Type-7 AS External Link States (Area 20)
Link ID         ADV Router      Age         Seq#       Checksum Tag
172.20.4.0      10.255.0.4      401         0x80000001 0x0041C2 0`,
      'show ip ospf': ` Routing Process "ospf 1" with ID 10.255.0.4
 It is an autonomous system boundary router
    Area 20
        It is a NSSA area`,
      'show bfd neighbors': `IPv4 Sessions
NeighAddr                              LD/RD         RH/RS     State     Int
10.10.34.1                              1/2          Up        Up        Gi0/0`,
      'show ipv6 ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
10.255.0.3        0   FULL/  -        00:00:34    4               GigabitEthernet0/0`,
      'show ipv6 route': `OI  2001:DB8:10:1::/64 [110/4] via FE80::20:34:1, GigabitEthernet0/0
C   2001:DB8:20:4::/64 [0/0] via GigabitEthernet0/1, directly connected
C   2001:DB8:20:34::/64 [0/0] via GigabitEthernet0/0, directly connected
OI  2001:DB8:255::1/128 [110/4] via FE80::20:34:1, GigabitEthernet0/0`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R3               Gig 0/0           156              R B   ISR4331   Gig 0/1`,
      'ping 10.10.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'traceroute 10.10.1.1': `Type escape sequence to abort.
Tracing the route to 10.10.1.1
  1 10.10.34.1 1 msec 1 msec 1 msec
  2 10.10.23.1 1 msec 1 msec 1 msec
  3 10.10.12.1 2 msec 2 msec 2 msec`,
    },
  },
};
