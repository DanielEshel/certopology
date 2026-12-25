import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_MPLS_VRF: GoldenTopology = {
  id: 'golden-mpls-vrf',
  name: 'MPLS L3VPN & VRF Core',
  description:
    'Service provider MPLS LDP core (AS 65000) with OSPF Area 0 transport, MP-BGP VPNv4 peering between PE1 and PE2, VRFs CUST-A and CUST-B, and eBGP PE-CE connectivity for Customer A sites.',
  certTracks: ['ccnp-enarsi'],
  devices: [
    {
      id: 'CE1',
      hostname: 'CE1',
      role: 'Customer A Site 1 Router (AS 65001)',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 95,
      y: 210,
      loopbackIp: '172.20.1.1',
      managementIp: '172.20.1.1',
      goldenConfig: `hostname CE1
!
ip cef
!
interface Loopback0
 description Customer A Site 1 LAN
 ip address 172.20.1.1 255.255.255.0
!
interface GigabitEthernet0/0
 description Uplink to Provider PE1
 ip address 10.100.1.2 255.255.255.252
 no shutdown
!
router bgp 65001
 bgp router-id 172.20.1.1
 bgp log-neighbor-changes
 network 172.20.1.0 mask 255.255.255.0
 neighbor 10.100.1.1 remote-as 65000
!
end`,
    },
    {
      id: 'PE1',
      hostname: 'PE1',
      role: 'Provider Edge 1 (AS 65000)',
      deviceType: 'router',
      platform: 'Cisco IOSv / ASR 1000',
      x: 255,
      y: 210,
      loopbackIp: '10.255.3.1',
      managementIp: '10.255.3.1',
      goldenConfig: `hostname PE1
!
vrf definition CUST-A
 rd 65000:100
 route-target export 65000:100
 route-target import 65000:100
 !
 address-family ipv4
 exit-address-family
!
vrf definition CUST-B
 rd 65000:200
 route-target export 65000:200
 route-target import 65000:200
 !
 address-family ipv4
 exit-address-family
!
ip cef
mpls label protocol ldp
mpls ldp router-id Loopback0 force
!
interface Loopback0
 description MPLS Core Router-ID
 ip address 10.255.3.1 255.255.255.255
!
interface Loopback10
 description CUST-B Test Subnet
 vrf forwarding CUST-B
 ip address 172.21.1.1 255.255.255.0
!
interface GigabitEthernet0/0
 description PE-CE Link to CE1 (CUST-A)
 vrf forwarding CUST-A
 ip address 10.100.1.1 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description MPLS Core Link to P1
 ip address 10.30.12.1 255.255.255.252
 mpls ip
 no shutdown
!
router ospf 1
 router-id 10.255.3.1
 network 10.30.12.0 0.0.0.3 area 0
 network 10.255.3.1 0.0.0.0 area 0
!
router bgp 65000
 bgp router-id 10.255.3.1
 bgp log-neighbor-changes
 no bgp default ipv4-unicast
 neighbor 10.255.3.3 remote-as 65000
 neighbor 10.255.3.3 update-source Loopback0
 !
 address-family vpnv4
  neighbor 10.255.3.3 activate
  neighbor 10.255.3.3 send-community extended
 exit-address-family
 !
 address-family ipv4 vrf CUST-A
  neighbor 10.100.1.2 remote-as 65001
  neighbor 10.100.1.2 activate
 exit-address-family
 !
 address-family ipv4 vrf CUST-B
  redistribute connected
 exit-address-family
!
end`,
    },
    {
      id: 'P1',
      hostname: 'P1',
      role: 'Provider Core LSR (AS 65000)',
      deviceType: 'router',
      platform: 'Cisco IOSv / ASR 1000',
      x: 420,
      y: 210,
      loopbackIp: '10.255.3.2',
      managementIp: '10.255.3.2',
      goldenConfig: `hostname P1
!
ip cef
mpls label protocol ldp
mpls ldp router-id Loopback0 force
!
interface Loopback0
 description MPLS Core Router-ID
 ip address 10.255.3.2 255.255.255.255
!
interface GigabitEthernet0/0
 description MPLS Core Link to PE1
 ip address 10.30.12.2 255.255.255.252
 mpls ip
 no shutdown
!
interface GigabitEthernet0/1
 description MPLS Core Link to PE2
 ip address 10.30.23.1 255.255.255.252
 mpls ip
 no shutdown
!
router ospf 1
 router-id 10.255.3.2
 network 10.30.12.0 0.0.0.3 area 0
 network 10.30.23.0 0.0.0.3 area 0
 network 10.255.3.2 0.0.0.0 area 0
!
end`,
    },
    {
      id: 'PE2',
      hostname: 'PE2',
      role: 'Provider Edge 2 (AS 65000)',
      deviceType: 'router',
      platform: 'Cisco IOSv / ASR 1000',
      x: 585,
      y: 210,
      loopbackIp: '10.255.3.3',
      managementIp: '10.255.3.3',
      goldenConfig: `hostname PE2
!
vrf definition CUST-A
 rd 65000:100
 route-target export 65000:100
 route-target import 65000:100
 !
 address-family ipv4
 exit-address-family
!
vrf definition CUST-B
 rd 65000:200
 route-target export 65000:200
 route-target import 65000:200
 !
 address-family ipv4
 exit-address-family
!
ip cef
mpls label protocol ldp
mpls ldp router-id Loopback0 force
!
interface Loopback0
 description MPLS Core Router-ID
 ip address 10.255.3.3 255.255.255.255
!
interface Loopback10
 description CUST-B Test Subnet
 vrf forwarding CUST-B
 ip address 172.21.2.1 255.255.255.0
!
interface GigabitEthernet0/0
 description PE-CE Link to CE2 (CUST-A)
 vrf forwarding CUST-A
 ip address 10.100.2.1 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description MPLS Core Link to P1
 ip address 10.30.23.2 255.255.255.252
 mpls ip
 no shutdown
!
router ospf 1
 router-id 10.255.3.3
 network 10.30.23.0 0.0.0.3 area 0
 network 10.255.3.3 0.0.0.0 area 0
!
router bgp 65000
 bgp router-id 10.255.3.3
 bgp log-neighbor-changes
 no bgp default ipv4-unicast
 neighbor 10.255.3.1 remote-as 65000
 neighbor 10.255.3.1 update-source Loopback0
 !
 address-family vpnv4
  neighbor 10.255.3.1 activate
  neighbor 10.255.3.1 send-community extended
 exit-address-family
 !
 address-family ipv4 vrf CUST-A
  neighbor 10.100.2.2 remote-as 65002
  neighbor 10.100.2.2 activate
 exit-address-family
 !
 address-family ipv4 vrf CUST-B
  redistribute connected
 exit-address-family
!
end`,
    },
    {
      id: 'CE2',
      hostname: 'CE2',
      role: 'Customer A Site 2 Router (AS 65002)',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 745,
      y: 210,
      loopbackIp: '172.20.2.1',
      managementIp: '172.20.2.1',
      goldenConfig: `hostname CE2
!
ip cef
!
interface Loopback0
 description Customer A Site 2 LAN
 ip address 172.20.2.1 255.255.255.0
!
interface GigabitEthernet0/0
 description Uplink to Provider PE2
 ip address 10.100.2.2 255.255.255.252
 no shutdown
!
router bgp 65002
 bgp router-id 172.20.2.1
 bgp log-neighbor-changes
 network 172.20.2.0 mask 255.255.255.0
 neighbor 10.100.2.1 remote-as 65000
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-ce1-pe1',
      source: 'CE1',
      target: 'PE1',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.100.1.0/30',
      label: 'VRF CUST-A / eBGP',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-pe1-p1',
      source: 'PE1',
      target: 'P1',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.30.12.0/30',
      label: 'OSPF A0 / LDP',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-p1-pe2',
      source: 'P1',
      target: 'PE2',
      sourceIntf: 'GigabitEthernet0/1',
      targetIntf: 'GigabitEthernet0/1',
      subnet: '10.30.23.0/30',
      label: 'OSPF A0 / LDP',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-pe2-ce2',
      source: 'PE2',
      target: 'CE2',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/0',
      subnet: '10.100.2.0/30',
      label: 'VRF CUST-A / eBGP',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-ce1',
      label: 'Customer A - Site 1',
      sublabel: 'AS 65001 | 172.20.1.0/24',
      color: 'amber',
      nodeIds: ['CE1'],
      dashed: true,
    },
    {
      id: 'zone-sp-core',
      label: 'MPLS Backbone AS 65000',
      sublabel: 'OSPF Area 0 | LDP | MP-BGP VPNv4',
      color: 'blue',
      nodeIds: ['PE1', 'P1', 'PE2'],
    },
    {
      id: 'zone-ce2',
      label: 'Customer A - Site 2',
      sublabel: 'AS 65002 | 172.20.2.0/24',
      color: 'amber',
      nodeIds: ['CE2'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    CE1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.100.1.2      YES NVRAM  up                    up
Loopback0              172.20.1.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.100.1.0/30 is directly connected, GigabitEthernet0/0
L        10.100.1.2/32 is directly connected, GigabitEthernet0/0
B     10.100.2.0/30 [20/0] via 10.100.1.1, 00:48:11
C     172.20.1.0/24 is directly connected, Loopback0
L     172.20.1.1/32 is directly connected, Loopback0
B     172.20.2.0/24 [20/0] via 10.100.1.1, 00:48:11`,
      'show ip bgp summary': `BGP router identifier 172.20.1.1, local AS number 65001
Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.100.1.1      4        65000      56      58        4    0    0 00:48:11        2`,
      'ping 172.20.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 8/10/12 ms`,
      'traceroute 172.20.2.1': `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1 10.100.1.1 2 msec 2 msec 3 msec
  2 10.30.12.2 [MPLS: Labels 201/301 Exp 0] 6 msec 7 msec 7 msec
  3 10.100.2.1 [MPLS: Label 301 Exp 0] 9 msec 9 msec 10 msec
  4 172.20.2.1 10 msec 10 msec 12 msec`,
    },
    PE1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.100.1.1      YES NVRAM  up                    up
GigabitEthernet0/1     10.30.12.1      YES NVRAM  up                    up
Loopback0              10.255.3.1      YES NVRAM  up                    up
Loopback10             172.21.1.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, O - OSPF
      10.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
C        10.30.12.0/30 is directly connected, GigabitEthernet0/1
L        10.30.12.1/32 is directly connected, GigabitEthernet0/1
O        10.30.23.0/30 [110/2] via 10.30.12.2, 00:52:40, GigabitEthernet0/1
C        10.255.3.1/32 is directly connected, Loopback0
O        10.255.3.2/32 [110/2] via 10.30.12.2, 00:52:40, GigabitEthernet0/1
O        10.255.3.3/32 [110/3] via 10.30.12.2, 00:52:40, GigabitEthernet0/1`,
      'show ip route vrf cust-a': `Routing Table: CUST-A
Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 3 subnets, 2 masks
C        10.100.1.0/30 is directly connected, GigabitEthernet0/0
L        10.100.1.1/32 is directly connected, GigabitEthernet0/0
B        10.100.2.0/30 [200/0] via 10.255.3.3, 00:48:15
B     172.20.1.0/24 [20/0] via 10.100.1.2, 00:48:14
B     172.20.2.0/24 [200/0] via 10.255.3.3, 00:48:15`,
      'show mpls ldp neighbor': `    Peer LDP Ident: 10.255.3.2:0; Local LDP Ident 10.255.3.1:0
        TCP connection: 10.255.3.2.646 - 10.255.3.1.38412
        State: Oper; Msgs sent/rcvd: 112/114; Downstream
        Up time: 00:52:18
        LDP discovery sources:
          GigabitEthernet0/1, Src IP addr: 10.30.12.2
        Addresses bound to peer LDP Ident:
          10.30.12.2      10.30.23.1      10.255.3.2`,
      'show mpls interfaces': `Interface              IP            Tunnel   BGP Static Operational
GigabitEthernet0/1     Yes (ldp)     No       No  No     Yes`,
      'show mpls forwarding-table': `Local      Outgoing   Prefix           Bytes Label   Outgoing   Next Hop
Label      Label      or Tunnel Id     Switched      interface
100        Pop Label  10.30.23.0/30    0             Gi0/1      10.30.12.2
101        201        10.255.3.3/32    2460          Gi0/1      10.30.12.2
102        No Label   172.20.1.0/24[V] 1980          Gi0/0      10.100.1.2
103        No Label   172.21.1.0/24[V] 0             aggregate/CUST-B`,
      'show bgp vpnv4 unicast all summary': `BGP router identifier 10.255.3.1, local AS number 65000
BGP table version is 8, main routing table version 8
4 network entries using 1088 bytes of memory

Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.3.3      4        65000      62      61        8    0    0 00:48:22        3`,
      'show bgp vpnv4 unicast all': `Route Distinguisher: 65000:100 (default for vrf CUST-A)
 *>  10.100.1.0/30    0.0.0.0                  0         32768 ?
 *>i 10.100.2.0/30    10.255.3.3               0    100      0 ?
 *>  172.20.1.0/24    10.100.1.2               0             0 65001 i
 *>i 172.20.2.0/24    10.255.3.3               0    100      0 65002 i
Route Distinguisher: 65000:200 (default for vrf CUST-B)
 *>  172.21.1.0/24    0.0.0.0                  0         32768 ?
 *>i 172.21.2.0/24    10.255.3.3               0    100      0 ?`,
      'show vrf detail': `VRF CUST-A (VRF Id = 1); default RD 65000:100; default VPNID <not set>
  Interfaces:
    Gi0/0
  Address family ipv4 unicast (Table ID = 0x1):
    Export VPN route-target communities
      RT:65000:100
    Import VPN route-target communities
      RT:65000:100

VRF CUST-B (VRF Id = 2); default RD 65000:200; default VPNID <not set>
  Interfaces:
    Lo10
  Address family ipv4 unicast (Table ID = 0x2):
    Export VPN route-target communities
      RT:65000:200
    Import VPN route-target communities
      RT:65000:200`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.3.2        1   FULL/DR         00:00:35    10.30.12.2      GigabitEthernet0/1`,
      'ping vrf cust-a 172.20.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 7/9/11 ms`,
      'ping 172.20.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
      'traceroute vrf cust-a 172.20.2.1': `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1 10.30.12.2 [MPLS: Labels 201/301 Exp 0] 4 msec 5 msec 5 msec
  2 10.100.2.1 [MPLS: Label 301 Exp 0] 7 msec 7 msec 8 msec
  3 172.20.2.1 9 msec 9 msec 11 msec`,
      'traceroute 172.20.2.1': `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1  *  *  *
  2  *  *  *`,
    },
    P1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.30.12.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.30.23.1      YES NVRAM  up                    up
Loopback0              10.255.3.2      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, O - OSPF
      10.0.0.0/8 is variably subnetted, 7 subnets, 2 masks
C        10.30.12.0/30 is directly connected, GigabitEthernet0/0
L        10.30.12.2/32 is directly connected, GigabitEthernet0/0
C        10.30.23.0/30 is directly connected, GigabitEthernet0/1
L        10.30.23.1/32 is directly connected, GigabitEthernet0/1
O        10.255.3.1/32 [110/2] via 10.30.12.1, 00:52:39, GigabitEthernet0/0
C        10.255.3.2/32 is directly connected, Loopback0
O        10.255.3.3/32 [110/2] via 10.30.23.2, 00:52:39, GigabitEthernet0/1`,
      'show mpls ldp neighbor': `    Peer LDP Ident: 10.255.3.1:0; Local LDP Ident 10.255.3.2:0
        TCP connection: 10.255.3.1.38412 - 10.255.3.2.646
        State: Oper; Msgs sent/rcvd: 114/112; Downstream
        Up time: 00:52:18
        LDP discovery sources:
          GigabitEthernet0/0, Src IP addr: 10.30.12.1
    Peer LDP Ident: 10.255.3.3:0; Local LDP Ident 10.255.3.2:0
        TCP connection: 10.255.3.3.41290 - 10.255.3.2.646
        State: Oper; Msgs sent/rcvd: 110/109; Downstream
        Up time: 00:52:15
        LDP discovery sources:
          GigabitEthernet0/1, Src IP addr: 10.30.23.2`,
      'show mpls interfaces': `Interface              IP            Tunnel   BGP Static Operational
GigabitEthernet0/0     Yes (ldp)     No       No  No     Yes
GigabitEthernet0/1     Yes (ldp)     No       No  No     Yes`,
      'show mpls forwarding-table': `Local      Outgoing   Prefix           Bytes Label   Outgoing   Next Hop
Label      Label      or Tunnel Id     Switched      interface
200        Pop Label  10.255.3.1/32    3120          Gi0/0      10.30.12.1
201        Pop Label  10.255.3.3/32    3380          Gi0/1      10.30.23.2`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.3.1        1   FULL/BDR        00:00:36    10.30.12.1      GigabitEthernet0/0
10.255.3.3        1   FULL/DR         00:00:34    10.30.23.2      GigabitEthernet0/1`,
    },
    PE2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.100.2.1      YES NVRAM  up                    up
GigabitEthernet0/1     10.30.23.2      YES NVRAM  up                    up
Loopback0              10.255.3.3      YES NVRAM  up                    up
Loopback10             172.21.2.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, O - OSPF
      10.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
O        10.30.12.0/30 [110/2] via 10.30.23.1, 00:52:38, GigabitEthernet0/1
C        10.30.23.0/30 is directly connected, GigabitEthernet0/1
L        10.30.23.2/32 is directly connected, GigabitEthernet0/1
O        10.255.3.1/32 [110/3] via 10.30.23.1, 00:52:38, GigabitEthernet0/1
O        10.255.3.2/32 [110/2] via 10.30.23.1, 00:52:38, GigabitEthernet0/1
C        10.255.3.3/32 is directly connected, Loopback0`,
      'show ip route vrf cust-a': `Routing Table: CUST-A
Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 3 subnets, 2 masks
B        10.100.1.0/30 [200/0] via 10.255.3.1, 00:48:15
C        10.100.2.0/30 is directly connected, GigabitEthernet0/0
L        10.100.2.1/32 is directly connected, GigabitEthernet0/0
B     172.20.1.0/24 [200/0] via 10.255.3.1, 00:48:15
B     172.20.2.0/24 [20/0] via 10.100.2.2, 00:48:12`,
      'show mpls ldp neighbor': `    Peer LDP Ident: 10.255.3.2:0; Local LDP Ident 10.255.3.3:0
        TCP connection: 10.255.3.2.646 - 10.255.3.3.41290
        State: Oper; Msgs sent/rcvd: 109/110; Downstream
        Up time: 00:52:15
        LDP discovery sources:
          GigabitEthernet0/1, Src IP addr: 10.30.23.1
        Addresses bound to peer LDP Ident:
          10.30.12.2      10.30.23.1      10.255.3.2`,
      'show mpls interfaces': `Interface              IP            Tunnel   BGP Static Operational
GigabitEthernet0/1     Yes (ldp)     No       No  No     Yes`,
      'show mpls forwarding-table': `Local      Outgoing   Prefix           Bytes Label   Outgoing   Next Hop
Label      Label      or Tunnel Id     Switched      interface
300        200        10.255.3.1/32    2540          Gi0/1      10.30.23.1
301        No Label   172.20.2.0/24[V] 2040          Gi0/0      10.100.2.2
302        No Label   172.21.2.0/24[V] 0             aggregate/CUST-B`,
      'show bgp vpnv4 unicast all summary': `BGP router identifier 10.255.3.3, local AS number 65000
BGP table version is 8, main routing table version 8
4 network entries using 1088 bytes of memory

Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.3.1      4        65000      61      62        8    0    0 00:48:22        3`,
      'show bgp vpnv4 unicast all': `Route Distinguisher: 65000:100 (default for vrf CUST-A)
 *>i 10.100.1.0/30    10.255.3.1               0    100      0 ?
 *>  10.100.2.0/30    0.0.0.0                  0         32768 ?
 *>i 172.20.1.0/24    10.255.3.1               0    100      0 65001 i
 *>  172.20.2.0/24    10.100.2.2               0             0 65002 i
Route Distinguisher: 65000:200 (default for vrf CUST-B)
 *>i 172.21.1.0/24    10.255.3.1               0    100      0 ?
 *>  172.21.2.0/24    0.0.0.0                  0         32768 ?`,
      'show vrf detail': `VRF CUST-A (VRF Id = 1); default RD 65000:100; default VPNID <not set>
  Interfaces:
    Gi0/0
  Address family ipv4 unicast (Table ID = 0x1):
    Export VPN route-target communities
      RT:65000:100
    Import VPN route-target communities
      RT:65000:100

VRF CUST-B (VRF Id = 2); default RD 65000:200; default VPNID <not set>
  Interfaces:
    Lo10
  Address family ipv4 unicast (Table ID = 0x2):
    Export VPN route-target communities
      RT:65000:200
    Import VPN route-target communities
      RT:65000:200`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.3.2        1   FULL/BDR        00:00:33    10.30.23.1      GigabitEthernet0/1`,
      'ping vrf cust-a 172.20.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 7/9/11 ms`,
      'traceroute vrf cust-a 172.20.1.1': `Type escape sequence to abort.
Tracing the route to 172.20.1.1
  1 10.30.23.1 [MPLS: Labels 200/102 Exp 0] 4 msec 5 msec 5 msec
  2 10.100.1.1 [MPLS: Label 102 Exp 0] 7 msec 8 msec 8 msec
  3 172.20.1.1 9 msec 10 msec 11 msec`,
    },
    CE2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.100.2.2      YES NVRAM  up                    up
Loopback0              172.20.2.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
B        10.100.1.0/30 [20/0] via 10.100.2.1, 00:48:11
C        10.100.2.0/30 is directly connected, GigabitEthernet0/0
L        10.100.2.2/32 is directly connected, GigabitEthernet0/0
B     172.20.1.0/24 [20/0] via 10.100.2.1, 00:48:11
C     172.20.2.0/24 is directly connected, Loopback0
L     172.20.2.1/32 is directly connected, Loopback0`,
      'show ip bgp summary': `BGP router identifier 172.20.2.1, local AS number 65002
Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.100.2.1      4        65000      55      57        4    0    0 00:48:11        2`,
      'ping 172.20.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 8/10/12 ms`,
      'traceroute 172.20.1.1': `Type escape sequence to abort.
Tracing the route to 172.20.1.1
  1 10.100.2.1 2 msec 2 msec 3 msec
  2 10.30.23.1 [MPLS: Labels 200/102 Exp 0] 6 msec 7 msec 7 msec
  3 10.100.1.1 [MPLS: Label 102 Exp 0] 9 msec 9 msec 10 msec
  4 172.20.1.1 10 msec 10 msec 12 msec`,
    },
  },
};
