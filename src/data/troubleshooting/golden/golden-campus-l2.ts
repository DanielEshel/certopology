import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_CAMPUS_L2: GoldenTopology = {
  id: 'golden-campus-l2',
  name: 'Campus Layer 2 / Collapsed Core with WLC',
  description:
    'Dual distribution switches (DSW1/DSW2) with LACP EtherChannels, Rapid-PVST+, HSRP, Layer 2 access security (Port-Security, DHCP Snooping, DAI, IPv6 FHS), PoE AP uplink, 9800-CL WLC, and routed edge router R1.',
  certTracks: ['ccna-200-301', 'ccnp-enarsi'],
  devices: [
    {
      id: 'R1',
      hostname: 'R1',
      role: 'Campus Edge Router',
      deviceType: 'router',
      platform: 'Cisco ISR 4331',
      x: 420,
      y: 80,
      loopbackIp: '10.255.10.1',
      managementIp: '10.10.0.1',
      goldenConfig: `hostname R1
!
ipv6 unicast-routing
!
interface Loopback0
 ip address 10.255.10.1 255.255.255.255
 ipv6 address 2001:db8:255::1/128
!
interface GigabitEthernet0/0
 description Uplink to DSW1 Gi1/0/24
 ip address 10.10.0.1 255.255.255.252
 ipv6 address 2001:db8:10:0::1/64
 negotiation auto
 no shutdown
!
router ospf 1
 router-id 10.255.10.1
 network 10.10.0.0 0.0.0.3 area 0
 network 10.255.10.1 0.0.0.0 area 0
 default-information originate
!
ip route 0.0.0.0 0.0.0.0 Null0
ipv6 route 2001:db8:10::/48 2001:db8:10:0::2
!
line vty 0 4
 transport input ssh
!
end`,
    },
    {
      id: 'DSW1',
      hostname: 'DSW1',
      role: 'Primary Distribution Switch',
      deviceType: 'l3-switch',
      platform: 'Cisco Catalyst 3650',
      x: 260,
      y: 190,
      loopbackIp: '10.255.10.11',
      managementIp: '10.10.99.2',
      goldenConfig: `hostname DSW1
!
ip routing
ipv6 unicast-routing
spanning-tree mode rapid-pvst
spanning-tree vlan 10,20,99 root primary
spanning-tree vlan 30 root secondary
!
vlan 10
 name DATA
vlan 20
 name VOICE
vlan 30
 name WLAN
vlan 99
 name MGMT
!
interface Loopback0
 ip address 10.255.10.11 255.255.255.255
 ipv6 address 2001:db8:255::11/128
!
interface Port-channel1
 description LACP Trunk to DSW2
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport mode trunk
!
interface Port-channel2
 description LACP Trunk to ASW1
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport mode trunk
!
interface GigabitEthernet1/0/1
 channel-group 1 mode active
 no shutdown
!
interface GigabitEthernet1/0/2
 channel-group 1 mode active
 no shutdown
!
interface GigabitEthernet1/0/3
 channel-group 2 mode active
 no shutdown
!
interface GigabitEthernet1/0/4
 channel-group 2 mode active
 no shutdown
!
interface GigabitEthernet1/0/24
 description Routed Uplink to R1 Gi0/0
 no switchport
 ip address 10.10.0.2 255.255.255.252
 ipv6 address 2001:db8:10:0::2/64
 no shutdown
!
interface Vlan10
 description DATA SVI
 ip address 10.10.10.2 255.255.255.0
 ipv6 address 2001:db8:10:10::2/64
 standby 10 ip 10.10.10.1
 standby 10 priority 110
 standby 10 preempt
!
interface Vlan20
 description VOICE SVI
 ip address 10.10.20.2 255.255.255.0
 ipv6 address 2001:db8:10:20::2/64
 standby 20 ip 10.10.20.1
 standby 20 priority 110
 standby 20 preempt
!
interface Vlan30
 description WLAN SVI
 ip address 10.10.30.2 255.255.255.0
 ipv6 address 2001:db8:10:30::2/64
 standby 30 ip 10.10.30.1
 standby 30 priority 100
 standby 30 preempt
!
interface Vlan99
 description MGMT SVI
 ip address 10.10.99.2 255.255.255.0
 ipv6 address 2001:db8:10:99::2/64
 standby 99 ip 10.10.99.1
 standby 99 priority 110
 standby 99 preempt
!
router ospf 1
 router-id 10.255.10.11
 passive-interface default
 no passive-interface GigabitEthernet1/0/24
 no passive-interface Vlan99
 network 10.10.0.0 0.0.0.3 area 0
 network 10.10.10.0 0.0.0.255 area 0
 network 10.10.20.0 0.0.0.255 area 0
 network 10.10.30.0 0.0.0.255 area 0
 network 10.10.99.0 0.0.0.255 area 0
 network 10.255.10.11 0.0.0.0 area 0
!
ipv6 route ::/0 2001:db8:10:0::1
!
end`,
    },
    {
      id: 'DSW2',
      hostname: 'DSW2',
      role: 'Secondary Distribution Switch',
      deviceType: 'l3-switch',
      platform: 'Cisco Catalyst 3650',
      x: 580,
      y: 190,
      loopbackIp: '10.255.10.12',
      managementIp: '10.10.99.3',
      goldenConfig: `hostname DSW2
!
ip routing
ipv6 unicast-routing
spanning-tree mode rapid-pvst
spanning-tree vlan 30 root primary
spanning-tree vlan 10,20,99 root secondary
!
vlan 10
 name DATA
vlan 20
 name VOICE
vlan 30
 name WLAN
vlan 99
 name MGMT
!
interface Loopback0
 ip address 10.255.10.12 255.255.255.255
 ipv6 address 2001:db8:255::12/128
!
interface Port-channel1
 description LACP Trunk to DSW1
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport mode trunk
!
interface GigabitEthernet1/0/1
 channel-group 1 mode active
 no shutdown
!
interface GigabitEthernet1/0/2
 channel-group 1 mode active
 no shutdown
!
interface GigabitEthernet1/0/3
 description Redundant Trunk to ASW1 Gi0/3
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport mode trunk
 no shutdown
!
interface GigabitEthernet1/0/10
 description Trunk to WLC1 Gi1
 switchport trunk native vlan 99
 switchport trunk allowed vlan 30,99
 switchport mode trunk
 no shutdown
!
interface Vlan10
 description DATA SVI
 ip address 10.10.10.3 255.255.255.0
 ipv6 address 2001:db8:10:10::3/64
 standby 10 ip 10.10.10.1
 standby 10 priority 100
 standby 10 preempt
!
interface Vlan20
 description VOICE SVI
 ip address 10.10.20.3 255.255.255.0
 ipv6 address 2001:db8:10:20::3/64
 standby 20 ip 10.10.20.1
 standby 20 priority 100
 standby 20 preempt
!
interface Vlan30
 description WLAN SVI
 ip address 10.10.30.3 255.255.255.0
 ipv6 address 2001:db8:10:30::3/64
 standby 30 ip 10.10.30.1
 standby 30 priority 110
 standby 30 preempt
!
interface Vlan99
 description MGMT SVI
 ip address 10.10.99.3 255.255.255.0
 ipv6 address 2001:db8:10:99::3/64
 standby 99 ip 10.10.99.1
 standby 99 priority 100
 standby 99 preempt
!
router ospf 1
 router-id 10.255.10.12
 passive-interface default
 no passive-interface Vlan99
 network 10.10.10.0 0.0.0.255 area 0
 network 10.10.20.0 0.0.0.255 area 0
 network 10.10.30.0 0.0.0.255 area 0
 network 10.10.99.0 0.0.0.255 area 0
 network 10.255.10.12 0.0.0.0 area 0
!
ipv6 route ::/0 2001:db8:10:99::2
!
end`,
    },
    {
      id: 'ASW1',
      hostname: 'ASW1',
      role: 'Access Layer Switch',
      deviceType: 'l2-switch',
      platform: 'Cisco Catalyst 2960-X',
      x: 260,
      y: 320,
      managementIp: '10.10.99.10',
      goldenConfig: `hostname ASW1
!
spanning-tree mode rapid-pvst
ip dhcp snooping vlan 10,20,30
no ip dhcp snooping information option
ip dhcp snooping
ip arp inspection vlan 10,20,30
!
ipv6 nd raguard policy HOST-RA-GUARD
 device-role host
!
ipv6 dhcp guard policy HOST-DHCP6-GUARD
 device-role client
!
vlan 10
 name DATA
vlan 20
 name VOICE
vlan 30
 name WLAN
vlan 99
 name MGMT
!
interface Port-channel2
 description LACP Trunk to DSW1
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport mode trunk
 ip dhcp snooping trust
 ip arp inspection trust
!
interface GigabitEthernet0/1
 channel-group 2 mode active
 no shutdown
!
interface GigabitEthernet0/2
 channel-group 2 mode active
 no shutdown
!
interface GigabitEthernet0/3
 description Redundant Trunk to DSW2 Gi1/0/3
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport mode trunk
 ip dhcp snooping trust
 ip arp inspection trust
 no shutdown
!
interface FastEthernet0/1
 description Workstation + IP Phone Access Port
 switchport access vlan 10
 switchport mode access
 switchport voice vlan 20
 switchport port-security maximum 2
 switchport port-security violation restrict
 switchport port-security mac-address sticky
 switchport port-security
 spanning-tree portfast
 spanning-tree bpduguard enable
 ipv6 nd raguard attach-policy HOST-RA-GUARD
 ipv6 dhcp guard attach-policy HOST-DHCP6-GUARD
 no shutdown
!
interface FastEthernet0/2
 description PoE Uplink to AP1 (FlexConnect/Local)
 switchport trunk native vlan 99
 switchport trunk allowed vlan 30,99
 switchport mode trunk
 spanning-tree portfast trunk
 power inline auto
 no shutdown
!
interface Vlan99
 description MGMT SVI
 ip address 10.10.99.10 255.255.255.0
 no shutdown
!
ip default-gateway 10.10.99.1
!
end`,
    },
    {
      id: 'WLC1',
      hostname: 'WLC1',
      role: 'Wireless LAN Controller',
      deviceType: 'wlc',
      platform: 'Cisco Catalyst 9800-CL',
      x: 580,
      y: 320,
      managementIp: '10.10.99.20',
      goldenConfig: `hostname WLC1
!
vlan 30
 name WLAN
vlan 99
 name MGMT
!
interface GigabitEthernet1
 description Trunk to DSW2 Gi1/0/10
 switchport trunk native vlan 99
 switchport trunk allowed vlan 30,99
 switchport mode trunk
 no shutdown
!
interface Vlan99
 description Wireless Management Interface
 ip address 10.10.99.20 255.255.255.0
 no shutdown
!
ip route 0.0.0.0 0.0.0.0 10.10.99.1
!
wireless management interface Vlan99
wireless country US
!
wlan CORP-WIFI 1 CORP-WIFI
 no security wpa akm dot1x
 security wpa akm psk
 security wpa psk set-key ascii 0 CorpWpa2!Key
 no shutdown
!
wireless profile policy CORP-POLICY
 vlan 30
 no shutdown
!
wireless tag policy CORP-TAG
 wlan CORP-WIFI policy CORP-POLICY
!
ap 0011.2233.4401
 description AP1-Floor1
 policy-tag CORP-TAG
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-r1-dsw1',
      source: 'R1',
      target: 'DSW1',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet1/0/24',
      subnet: '10.10.0.0/30',
      label: 'Routed /30',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-dsw1-dsw2-po1',
      source: 'DSW1',
      target: 'DSW2',
      sourceIntf: 'Port-channel1',
      targetIntf: 'Port-channel1',
      label: 'LACP Po1 (10,20,30,99)',
      linkType: 'port-channel',
    },
    {
      id: 'lnk-dsw1-asw1-po2',
      source: 'DSW1',
      target: 'ASW1',
      sourceIntf: 'Port-channel2',
      targetIntf: 'Port-channel2',
      label: 'LACP Po2 (10,20,30,99)',
      linkType: 'port-channel',
    },
    {
      id: 'lnk-dsw2-asw1',
      source: 'DSW2',
      target: 'ASW1',
      sourceIntf: 'GigabitEthernet1/0/3',
      targetIntf: 'GigabitEthernet0/3',
      label: 'Trunk (10,20,30,99)',
      linkType: 'trunk',
    },
    {
      id: 'lnk-dsw2-wlc1',
      source: 'DSW2',
      target: 'WLC1',
      sourceIntf: 'GigabitEthernet1/0/10',
      targetIntf: 'GigabitEthernet1',
      label: 'Trunk (30,99)',
      linkType: 'trunk',
    },
  ],
  zones: [
    {
      id: 'zone-edge',
      label: 'Campus Edge',
      color: 'blue',
      nodeIds: ['R1'],
    },
    {
      id: 'zone-dist',
      label: 'Distribution / Core',
      sublabel: 'HSRP & Rapid-PVST+',
      color: 'emerald',
      nodeIds: ['DSW1', 'DSW2'],
    },
    {
      id: 'zone-access',
      label: 'Access & Wireless',
      sublabel: 'VLAN 10/20/30/99',
      color: 'cyan',
      nodeIds: ['ASW1', 'WLC1'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    R1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.10.0.1       YES NVRAM  up                    up
GigabitEthernet0/1     unassigned      YES unset  administratively down down
Loopback0              10.255.10.1     YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, S - static, O - OSPF, IA - OSPF inter area
Gateway of last resort is 0.0.0.0 to network 0.0.0.0

S*    0.0.0.0/0 is directly connected, Null0
      10.0.0.0/8 is variably subnetted, 7 subnets, 3 masks
C        10.10.0.0/30 is directly connected, GigabitEthernet0/0
L        10.10.0.1/32 is directly connected, GigabitEthernet0/0
O        10.10.10.0/24 [110/2] via 10.10.0.2, 01:14:22, GigabitEthernet0/0
O        10.10.20.0/24 [110/2] via 10.10.0.2, 01:14:22, GigabitEthernet0/0
O        10.10.30.0/24 [110/2] via 10.10.0.2, 01:14:22, GigabitEthernet0/0
O        10.10.99.0/24 [110/2] via 10.10.0.2, 01:14:22, GigabitEthernet0/0
C        10.255.10.1/32 is directly connected, Loopback0
O        10.255.10.11/32 [110/2] via 10.10.0.2, 01:14:22, GigabitEthernet0/0
O        10.255.10.12/32 [110/3] via 10.10.0.2, 01:14:15, GigabitEthernet0/0`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.10.11      1   FULL/BDR        00:00:34    10.10.0.2       GigabitEthernet0/0`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 0/0           164              R S I WS-C3650  Gig 1/0/24`,
      'show lldp neighbors': `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi0/0          120        B,R             Gi1/0/24`,
      'show ipv6 interface brief': `GigabitEthernet0/0     [up/up]
    FE80::10:0:1
    2001:DB8:10:0::1
Loopback0              [up/up]
    FE80::255:1
    2001:DB8:255::1`,
      'show ipv6 route': `IPv6 Routing Table - default - 5 entries
C   2001:DB8:10:0::/64 [0/0]
     via GigabitEthernet0/0, directly connected
L   2001:DB8:10:0::1/128 [0/0]
     via GigabitEthernet0/0, receive
S   2001:DB8:10::/48 [1/0]
     via 2001:DB8:10:0::2
L   2001:DB8:255::1/128 [0/0]
     via Loopback0, receive`,
      'ping 10.10.10.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.10.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.30.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.30.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 10.10.99.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
      'ping 10.10.99.20': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.20, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`,
      'traceroute 10.10.10.1': `Type escape sequence to abort.
Tracing the route to 10.10.10.1
  1 10.10.0.2 1 msec 1 msec 1 msec`,
    },
    DSW1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet1/0/1   unassigned      YES unset  up                    up
GigabitEthernet1/0/2   unassigned      YES unset  up                    up
GigabitEthernet1/0/3   unassigned      YES unset  up                    up
GigabitEthernet1/0/4   unassigned      YES unset  up                    up
GigabitEthernet1/0/24  10.10.0.2       YES NVRAM  up                    up
Port-channel1          unassigned      YES unset  up                    up
Port-channel2          unassigned      YES unset  up                    up
Loopback0              10.255.10.11    YES NVRAM  up                    up
Vlan10                 10.10.10.2      YES NVRAM  up                    up
Vlan20                 10.10.20.2      YES NVRAM  up                    up
Vlan30                 10.10.30.2      YES NVRAM  up                    up
Vlan99                 10.10.99.2      YES NVRAM  up                    up`,
      'show ip route': `Gateway of last resort is 10.10.0.1 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.10.0.1, 01:14:22, GigabitEthernet1/0/24
C     10.10.0.0/30 is directly connected, GigabitEthernet1/0/24
C     10.10.10.0/24 is directly connected, Vlan10
C     10.10.20.0/24 is directly connected, Vlan20
C     10.10.30.0/24 is directly connected, Vlan30
C     10.10.99.0/24 is directly connected, Vlan99
O     10.255.10.1/32 [110/2] via 10.10.0.1, 01:14:22, GigabitEthernet1/0/24
C     10.255.10.11/32 is directly connected, Loopback0
O     10.255.10.12/32 [110/2] via 10.10.99.3, 01:14:15, Vlan99`,
      'show vlan brief': `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active
10   DATA                             active
20   VOICE                            active
30   WLAN                             active
99   MGMT                             active`,
      'show interfaces trunk': `Port        Mode             Encapsulation  Status        Native vlan
Po1         on               802.1q         trunking      99
Po2         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Po1         10,20,30,99
Po2         10,20,30,99

Port        Vlans allowed and active in management domain
Po1         10,20,30,99
Po2         10,20,30,99

Port        Vlans in spanning tree forwarding state and not pruned
Po1         10,20,30,99
Po2         10,20,30,99`,
      'show etherchannel summary': `Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi1/0/1(P)  Gi1/0/2(P)
2      Po2(SU)         LACP      Gi1/0/3(P)  Gi1/0/4(P)`,
      'show spanning-tree': `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             This bridge is the root
  Bridge ID  Priority    24586  (priority 24576 sys-id-ext 10)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po1                 Desg FWD 3         128.65   P2p
Po2                 Desg FWD 3         128.66   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             Cost        3
             Port        65 (Port-channel1)
  Bridge ID  Priority    28702  (priority 28672 sys-id-ext 30)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po1                 Root FWD 3         128.65   P2p
Po2                 Desg FWD 3         128.66   P2p`,
      'show standby brief': `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   110 P Active  local           10.10.10.3      10.10.10.1
Vl20        20   110 P Active  local           10.10.20.3      10.10.20.1
Vl30        30   100 P Standby 10.10.30.3      local           10.10.30.1
Vl99        99   110 P Active  local           10.10.99.3      10.10.99.1`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.10.1       1   FULL/DR         00:00:36    10.10.0.1       GigabitEthernet1/0/24
10.255.10.12      1   FULL/BDR        00:00:32    10.10.99.3      Vlan99`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
R1               Gig 1/0/24        158              R B   ISR4331   Gig 0/0
DSW2             Gig 1/0/1         162              R S I WS-C3650  Gig 1/0/1
DSW2             Gig 1/0/2         162              R S I WS-C3650  Gig 1/0/2
ASW1             Gig 1/0/3         155              S I   WS-C2960X Gig 0/1
ASW1             Gig 1/0/4         155              S I   WS-C2960X Gig 0/2`,
      'show lldp neighbors': `Device ID           Local Intf     Hold-time  Capability      Port ID
R1                  Gi1/0/24       120        R               Gi0/0
DSW2                Gi1/0/1        120        B,R             Gi1/0/1
ASW1                Gi1/0/3        120        B               Gi0/1`,
      'show ipv6 interface brief': `GigabitEthernet1/0/24  [up/up]
    FE80::10:0:2
    2001:DB8:10:0::2
Vlan10                 [up/up]
    FE80::10:10:2
    2001:DB8:10:10::2
Vlan20                 [up/up]
    FE80::10:20:2
    2001:DB8:10:20::2
Vlan30                 [up/up]
    FE80::10:30:2
    2001:DB8:10:30::2
Vlan99                 [up/up]
    FE80::10:99:2
    2001:DB8:10:99::2`,
      'ping 10.10.0.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.0.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.99.10': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.10, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.99.20': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.20, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/2 ms`,
      'traceroute 10.255.10.1': `Type escape sequence to abort.
Tracing the route to 10.255.10.1
  1 10.10.0.1 1 msec 1 msec 1 msec`,
    },
    DSW2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet1/0/1   unassigned      YES unset  up                    up
GigabitEthernet1/0/2   unassigned      YES unset  up                    up
GigabitEthernet1/0/3   unassigned      YES unset  up                    up
GigabitEthernet1/0/10  unassigned      YES unset  up                    up
Port-channel1          unassigned      YES unset  up                    up
Loopback0              10.255.10.12    YES NVRAM  up                    up
Vlan10                 10.10.10.3      YES NVRAM  up                    up
Vlan20                 10.10.20.3      YES NVRAM  up                    up
Vlan30                 10.10.30.3      YES NVRAM  up                    up
Vlan99                 10.10.99.3      YES NVRAM  up                    up`,
      'show ip route': `Gateway of last resort is 10.10.99.2 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.10.99.2, 01:14:15, Vlan99
O     10.10.0.0/30 [110/2] via 10.10.99.2, 01:14:15, Vlan99
C     10.10.10.0/24 is directly connected, Vlan10
C     10.10.20.0/24 is directly connected, Vlan20
C     10.10.30.0/24 is directly connected, Vlan30
C     10.10.99.0/24 is directly connected, Vlan99
O     10.255.10.1/32 [110/3] via 10.10.99.2, 01:14:15, Vlan99
O     10.255.10.11/32 [110/2] via 10.10.99.2, 01:14:15, Vlan99
C     10.255.10.12/32 is directly connected, Loopback0`,
      'show vlan brief': `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active
10   DATA                             active
20   VOICE                            active
30   WLAN                             active
99   MGMT                             active`,
      'show interfaces trunk': `Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/3     on               802.1q         trunking      99
Gi1/0/10    on               802.1q         trunking      99
Po1         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/3     10,20,30,99
Gi1/0/10    30,99
Po1         10,20,30,99`,
      'show etherchannel summary': `Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi1/0/1(P)  Gi1/0/2(P)`,
      'show spanning-tree': `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             Cost        3
             Port        65 (Port-channel1)
  Bridge ID  Priority    28682  (priority 28672 sys-id-ext 10)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Desg FWD 4         128.3    P2p
Po1                 Root FWD 3         128.65   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             This bridge is the root
  Bridge ID  Priority    24606  (priority 24576 sys-id-ext 30)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Desg FWD 4         128.3    P2p
Gi1/0/10            Desg FWD 4         128.10   P2p
Po1                 Desg FWD 3         128.65   P2p`,
      'show standby brief': `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   100 P Standby 10.10.10.2      local           10.10.10.1
Vl20        20   100 P Standby 10.10.20.2      local           10.10.20.1
Vl30        30   110 P Active  local           10.10.30.2      10.10.30.1
Vl99        99   100 P Standby 10.10.99.2      local           10.10.99.1`,
      'show ip ospf neighbor': `Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.10.11      1   FULL/DR         00:00:34    10.10.99.2      Vlan99`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 1/0/1         160              R S I WS-C3650  Gig 1/0/1
DSW1             Gig 1/0/2         160              R S I WS-C3650  Gig 1/0/2
ASW1             Gig 1/0/3         154              S I   WS-C2960X Gig 0/3
WLC1             Gig 1/0/10        148              R H   C9800-CL  Gig 1`,
      'show lldp neighbors': `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi1/0/1        120        B,R             Gi1/0/1
ASW1                Gi1/0/3        120        B               Gi0/3
WLC1                Gi1/0/10       120        B,W             Gi1`,
      'show ipv6 interface brief': `Vlan10                 [up/up]
    FE80::10:10:3
    2001:DB8:10:10::3
Vlan20                 [up/up]
    FE80::10:20:3
    2001:DB8:10:20::3
Vlan30                 [up/up]
    FE80::10:30:3
    2001:DB8:10:30::3
Vlan99                 [up/up]
    FE80::10:99:3
    2001:DB8:10:99::3`,
      'ping 10.10.99.2': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.99.20': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.20, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
    },
    ASW1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/1        unassigned      YES unset  up                    up
FastEthernet0/2        unassigned      YES unset  up                    up
GigabitEthernet0/1     unassigned      YES unset  up                    up
GigabitEthernet0/2     unassigned      YES unset  up                    up
GigabitEthernet0/3     unassigned      YES unset  up                    up
Port-channel2          unassigned      YES unset  up                    up
Vlan99                 10.10.99.10     YES NVRAM  up                    up`,
      'show vlan brief': `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active
10   DATA                             active    Fa0/1
20   VOICE                            active    Fa0/1
30   WLAN                             active
99   MGMT                             active`,
      'show interfaces trunk': `Port        Mode             Encapsulation  Status        Native vlan
Fa0/2       on               802.1q         trunking      99
Gi0/3       on               802.1q         trunking      99
Po2         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Fa0/2       30,99
Gi0/3       10,20,30,99
Po2         10,20,30,99

Port        Vlans in spanning tree forwarding state and not pruned
Fa0/2       30,99
Gi0/3       30
Po2         10,20,99`,
      'show etherchannel summary': `Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
2      Po2(SU)         LACP      Gi0/1(P)    Gi0/2(P)`,
      'show spanning-tree': `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             Cost        3
             Port        66 (Port-channel2)
  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/1               Desg FWD 19        128.1    P2p Edge
Gi0/3               Altn BLK 4         128.27   P2p
Po2                 Root FWD 3         128.66   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             Cost        4
             Port        27 (GigabitEthernet0/3)
  Bridge ID  Priority    32798  (priority 32768 sys-id-ext 30)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/2               Desg FWD 19        128.2    P2p Edge
Gi0/3               Root FWD 4         128.27   P2p
Po2                 Altn BLK 3         128.66   P2p`,
      'show port-security interface fastethernet0/1': `Port Security              : Enabled
Port Status                : Secure-up
Violation Mode             : Restrict
Aging Time                 : 0 mins
Aging Type                 : Absolute
SecureStatic Address Aging : Disabled
Maximum MAC Addresses      : 2
Total MAC Addresses        : 2
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 2
Last Source Address:Vlan   : 00aa.bbcc.1001:10
Security Violation Count   : 0`,
      'show ip dhcp snooping': `Switch DHCP snooping is enabled
DHCP snooping is configured on following VLANs:
10,20,30
Insertion of option 82 is disabled
Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------
Port-channel2              yes        yes             unlimited
GigabitEthernet0/3         yes        yes             unlimited
FastEthernet0/1            no         no              unlimited`,
      'show ip arp inspection': `Source Mac Validation      : Disabled
Destination Mac Validation : Disabled
IP Address Validation      : Disabled

 Vlan     Configuration    Operation   ACL Match          Static ACL
 ----     -------------    ---------   ---------          ----------
   10     Enabled          Active
   20     Enabled          Active
   30     Enabled          Active

Interface               Trust State     Rate (pps)    Burst Interval
---------------         -----------     ----------    --------------
Port-channel2           Trusted         None          N/A
GigabitEthernet0/3      Trusted         None          N/A
FastEthernet0/1         Untrusted       15            1`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 0/1           155              R S I WS-C3650  Gig 1/0/3
DSW1             Gig 0/2           155              R S I WS-C3650  Gig 1/0/4
DSW2             Gig 0/3           152              R S I WS-C3650  Gig 1/0/3
AP1              Fas 0/2           149              T     AIR-AP280 Gig 0`,
      'show lldp neighbors': `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi0/1          120        B,R             Gi1/0/3
DSW2                Gi0/3          120        B,R             Gi1/0/3
AP1                 Fa0/2          120        B,W             Gi0`,
      'show power inline': `Available:370.0(w)  Used:15.4(w)  Remaining:354.6(w)

Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Fa0/1     auto   off        0.0     n/a                 n/a   30.0
Fa0/2     auto   on         15.4    AIR-AP2802I         4     30.0`,
      'show interfaces gigabitethernet0/1': `GigabitEthernet0/1 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 0011.2233.4401 (bia 0011.2233.4401)
  Description: LACP Member to DSW1 Gi1/0/3
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,
     reliability 255/255, txload 1/255, rxload 1/255
  Full-duplex, 1000Mb/s, media type is 10/100/1000BaseTX
  input flow-control is off, output flow-control is unsupported
     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 0 interface resets`,
      'show ipv6 nd raguard': `Target               Policy               Feature        Target range
FastEthernet0/1      HOST-RA-GUARD        RA guard       vlan all`,
      'show ipv6 dhcp guard': `Target               Policy               Feature        Target range
FastEthernet0/1      HOST-DHCP6-GUARD     DHCP guard     vlan all`,
      'ping 10.10.99.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.99.2': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
    },
    WLC1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet1       unassigned      YES unset  up                    up
Vlan99                 10.10.99.20     YES NVRAM  up                    up`,
      'show interfaces trunk': `Port        Mode             Encapsulation  Status        Native vlan
Gi1         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1         30,99

Port        Vlans allowed and active in management domain
Gi1         30,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi1         30,99`,
      'show ip route': `Gateway of last resort is 10.10.99.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.10.99.1
C     10.10.99.0/24 is directly connected, Vlan99`,
      'show ap summary': `Number of APs: 1

AP Name             Slots AP Model      Ethernet MAC   Radio MAC      Location   Country IP Address       State
-------------------------------------------------------------------------------------------------------------------
AP1                 2     AIR-AP2802I   0011.2233.4401 0011.2233.4410 Floor1     US      10.10.99.50      Registered`,
      'show wlan summary': `Number of WLANs: 1

ID   Profile Name                     SSID                             Status Security
----------------------------------------------------------------------------------------------------
1    CORP-WIFI                        CORP-WIFI                        UP     [WPA2][PSK][AES]`,
      'show cdp neighbors': `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW2             Gig 1             146              R S I WS-C3650  Gig 1/0/10`,
      'show lldp neighbors': `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW2                Gi1            120        B,R             Gi1/0/10`,
      'ping 10.10.99.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.99.2': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
      'ping 10.10.30.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.30.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`,
    },
  },
};
