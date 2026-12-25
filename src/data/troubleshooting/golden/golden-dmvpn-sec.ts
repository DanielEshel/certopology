import type { GoldenTopology } from '../../../types/troubleshooting-lab';

export const GOLDEN_DMVPN_SEC: GoldenTopology = {
  id: 'golden-dmvpn-sec',
  name: 'DMVPN Phase 3 & Infrastructure Security',
  description:
    'DMVPN Phase 3 hub-and-spoke overlay (Tunnel0, 10.200.0.0/24) protected by IKEv2/IPsec over NBMA underlay (203.0.113.0/24), running EIGRP AS 200 with TACACS+ AAA, CoPP, uRPF, and edge ACLs on HUB1.',
  certTracks: ['ccna-200-301', 'ccnp-enarsi'],
  devices: [
    {
      id: 'HUB1',
      hostname: 'HUB1',
      role: 'DMVPN Hub & Security Edge',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 420,
      y: 95,
      loopbackIp: '10.50.0.1',
      managementIp: '10.50.0.1',
      goldenConfig: `hostname HUB1
!
aaa new-model
aaa authentication login default group tacacs+ local
aaa authorization exec default group tacacs+ local
username admin privilege 15 secret CiscoAdmin123
!
tacacs server TAC1
 address ipv4 10.50.0.50
 key TacacsKey123
!
crypto ikev2 proposal IKEV2-PROP
 encryption aes-cbc-256
 integrity sha256
 group 14
!
crypto ikev2 policy IKEV2-POL
 proposal IKEV2-PROP
!
crypto ikev2 keyring DMVPN-KEYRING
 peer ANY
  address 0.0.0.0 0.0.0.0
  pre-shared-key CiscoDMVPN123
!
crypto ikev2 profile IKEV2-PROF
 match identity remote address 0.0.0.0
 authentication remote pre-share
 authentication local pre-share
 keyring local DMVPN-KEYRING
!
crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac
 mode transport
!
crypto ipsec profile IPSEC-DMVPN
 set transform-set TS-AES256
 set ikev2-profile IKEV2-PROF
!
class-map match-all CM-COPP-ROUTING
 match access-group name ACL-COPP-ROUTING
class-map match-all CM-COPP-MGMT
 match access-group name ACL-COPP-MGMT
!
policy-map COPP-POLICY
 class CM-COPP-ROUTING
  police 128000 conform-action transmit exceed-action drop
 class CM-COPP-MGMT
  police 64000 conform-action transmit exceed-action drop
!
interface Tunnel0
 ip address 10.200.0.1 255.255.255.0
 no ip redirects
 ip mtu 1400
 ip nhrp authentication DMVPNKEY
 ip nhrp map multicast dynamic
 ip nhrp network-id 100
 ip nhrp redirect
 ip tcp adjust-mss 1360
 no ip split-horizon eigrp 200
 tunnel source GigabitEthernet0/0
 tunnel mode gre multipoint
 tunnel key 100
 tunnel protection ipsec profile IPSEC-DMVPN
!
interface GigabitEthernet0/0
 description NBMA Underlay to INET
 ip address 203.0.113.1 255.255.255.0
 ip access-group ACL-EDGE-IN in
 ip verify unicast source reachable-via rx
 no shutdown
!
interface GigabitEthernet0/1
 description Hub Data Center LAN
 ip address 10.50.0.1 255.255.255.0
 no shutdown
!
router eigrp 200
 eigrp router-id 10.50.0.1
 network 10.50.0.0 0.0.0.255
 network 10.200.0.0 0.0.0.255
 passive-interface GigabitEthernet0/1
!
ip access-list extended ACL-EDGE-IN
 permit udp any any eq isakmp
 permit udp any any eq non500-isakmp
 permit esp any any
 permit gre any any
 permit icmp any any
 permit tcp any any eq 22
 deny ip 192.168.0.0 0.0.255.255 any log
 deny ip 172.16.0.0 0.15.255.255 any log
 deny ip any any log
ip access-list extended ACL-COPP-ROUTING
 permit eigrp any any
 permit icmp any any
 permit udp any any eq isakmp
 permit udp any any eq non500-isakmp
 permit esp any any
 permit gre any any
ip access-list extended ACL-COPP-MGMT
 permit tcp any any eq 22
 permit tcp host 10.50.0.50 eq tacacs any
!
control-plane
 service-policy input COPP-POLICY
!
line vty 0 4
 login authentication default
 transport input ssh
!
end`,
    },
    {
      id: 'INET',
      hostname: 'INET',
      role: 'NBMA Underlay Transport Cloud',
      deviceType: 'cloud',
      platform: 'WAN Transport Emulator',
      x: 420,
      y: 210,
      goldenConfig: `hostname INET
!
vlan 203
 name NBMA-UNDERLAY
!
interface GigabitEthernet0/1
 description To HUB1 Gi0/0
 switchport mode access
 switchport access vlan 203
 no shutdown
!
interface GigabitEthernet0/2
 description To SPOKE1 Gi0/0
 switchport mode access
 switchport access vlan 203
 no shutdown
!
interface GigabitEthernet0/3
 description To SPOKE2 Gi0/0
 switchport mode access
 switchport access vlan 203
 no shutdown
!
end`,
    },
    {
      id: 'SPOKE1',
      hostname: 'SPOKE1',
      role: 'DMVPN Spoke 1 Router',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 200,
      y: 325,
      loopbackIp: '10.50.1.1',
      managementIp: '10.50.1.1',
      goldenConfig: `hostname SPOKE1
!
crypto ikev2 proposal IKEV2-PROP
 encryption aes-cbc-256
 integrity sha256
 group 14
!
crypto ikev2 policy IKEV2-POL
 proposal IKEV2-PROP
!
crypto ikev2 keyring DMVPN-KEYRING
 peer ANY
  address 0.0.0.0 0.0.0.0
  pre-shared-key CiscoDMVPN123
!
crypto ikev2 profile IKEV2-PROF
 match identity remote address 0.0.0.0
 authentication remote pre-share
 authentication local pre-share
 keyring local DMVPN-KEYRING
!
crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac
 mode transport
!
crypto ipsec profile IPSEC-DMVPN
 set transform-set TS-AES256
 set ikev2-profile IKEV2-PROF
!
interface Tunnel0
 ip address 10.200.0.2 255.255.255.0
 no ip redirects
 ip mtu 1400
 ip nhrp authentication DMVPNKEY
 ip nhrp network-id 100
 ip nhrp nhs 10.200.0.1 nbma 203.0.113.1 multicast
 ip nhrp shortcut
 ip tcp adjust-mss 1360
 tunnel source GigabitEthernet0/0
 tunnel mode gre multipoint
 tunnel key 100
 tunnel protection ipsec profile IPSEC-DMVPN
!
interface GigabitEthernet0/0
 description NBMA Underlay to INET
 ip address 203.0.113.2 255.255.255.0
 no shutdown
!
interface GigabitEthernet0/1
 description Branch 1 LAN
 ip address 10.50.1.1 255.255.255.0
 no shutdown
!
router eigrp 200
 eigrp router-id 10.50.1.1
 network 10.50.1.0 0.0.0.255
 network 10.200.0.0 0.0.0.255
 passive-interface GigabitEthernet0/1
!
end`,
    },
    {
      id: 'SPOKE2',
      hostname: 'SPOKE2',
      role: 'DMVPN Spoke 2 Router',
      deviceType: 'router',
      platform: 'Cisco IOSv / Catalyst 8000v',
      x: 640,
      y: 325,
      loopbackIp: '10.50.2.1',
      managementIp: '10.50.2.1',
      goldenConfig: `hostname SPOKE2
!
crypto ikev2 proposal IKEV2-PROP
 encryption aes-cbc-256
 integrity sha256
 group 14
!
crypto ikev2 policy IKEV2-POL
 proposal IKEV2-PROP
!
crypto ikev2 keyring DMVPN-KEYRING
 peer ANY
  address 0.0.0.0 0.0.0.0
  pre-shared-key CiscoDMVPN123
!
crypto ikev2 profile IKEV2-PROF
 match identity remote address 0.0.0.0
 authentication remote pre-share
 authentication local pre-share
 keyring local DMVPN-KEYRING
!
crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac
 mode transport
!
crypto ipsec profile IPSEC-DMVPN
 set transform-set TS-AES256
 set ikev2-profile IKEV2-PROF
!
interface Tunnel0
 ip address 10.200.0.3 255.255.255.0
 no ip redirects
 ip mtu 1400
 ip nhrp authentication DMVPNKEY
 ip nhrp network-id 100
 ip nhrp nhs 10.200.0.1 nbma 203.0.113.1 multicast
 ip nhrp shortcut
 ip tcp adjust-mss 1360
 tunnel source GigabitEthernet0/0
 tunnel mode gre multipoint
 tunnel key 100
 tunnel protection ipsec profile IPSEC-DMVPN
!
interface GigabitEthernet0/0
 description NBMA Underlay to INET
 ip address 203.0.113.3 255.255.255.0
 no shutdown
!
interface GigabitEthernet0/1
 description Branch 2 LAN
 ip address 10.50.2.1 255.255.255.0
 no shutdown
!
router eigrp 200
 eigrp router-id 10.50.2.1
 network 10.50.2.0 0.0.0.255
 network 10.200.0.0 0.0.0.255
 passive-interface GigabitEthernet0/1
!
end`,
    },
  ],
  links: [
    {
      id: 'lnk-hub-inet',
      source: 'HUB1',
      target: 'INET',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/1',
      subnet: '203.0.113.0/24',
      label: 'NBMA .1 / IPsec',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-spoke1-inet',
      source: 'SPOKE1',
      target: 'INET',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/2',
      subnet: '203.0.113.0/24',
      label: 'NBMA .2 / IPsec',
      linkType: 'ethernet',
    },
    {
      id: 'lnk-spoke2-inet',
      source: 'SPOKE2',
      target: 'INET',
      sourceIntf: 'GigabitEthernet0/0',
      targetIntf: 'GigabitEthernet0/3',
      subnet: '203.0.113.0/24',
      label: 'NBMA .3 / IPsec',
      linkType: 'ethernet',
    },
  ],
  zones: [
    {
      id: 'zone-hub',
      label: 'HQ Hub & Security',
      sublabel: 'LAN 10.50.0.0/24 | Tunnel .1',
      color: 'violet',
      nodeIds: ['HUB1'],
    },
    {
      id: 'zone-nbma',
      label: 'NBMA Underlay',
      sublabel: '203.0.113.0/24',
      color: 'zinc',
      nodeIds: ['INET'],
      dashed: true,
    },
    {
      id: 'zone-spokes',
      label: 'Branch Spokes (Phase 3)',
      sublabel: '10.50.1.0/24 & 10.50.2.0/24',
      color: 'cyan',
      nodeIds: ['SPOKE1', 'SPOKE2'],
      dashed: true,
    },
  ],
  baselineOutputs: {
    HUB1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.1     YES NVRAM  up                    up
GigabitEthernet0/1     10.50.0.1       YES NVRAM  up                    up
Tunnel0                10.200.0.1      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, D - EIGRP
      10.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
C        10.50.0.0/24 is directly connected, GigabitEthernet0/1
L        10.50.0.1/32 is directly connected, GigabitEthernet0/1
D        10.50.1.0/24 [90/26882560] via 10.200.0.2, 00:44:12, Tunnel0
D        10.50.2.0/24 [90/26882560] via 10.200.0.3, 00:44:10, Tunnel0
C        10.200.0.0/24 is directly connected, Tunnel0
L        10.200.0.1/32 is directly connected, Tunnel0
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/24 is directly connected, GigabitEthernet0/0
L        203.0.113.1/32 is directly connected, GigabitEthernet0/0`,
      'show dmvpn': `Legend: Attrb --> S - Static, D - Dynamic, I - Incomplete
        N - NATed, L - Local, X - No Socket
Type:Hub, NHRP Peers:2,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.2      10.200.0.2    UP 00:44:20     D
     1     203.0.113.3      10.200.0.3    UP 00:44:18     D`,
      'show ip nhrp': `10.200.0.2/32 via 10.200.0.2
   Tunnel0 created 00:44:20, expire 00:04:12
   Type: dynamic, Flags: unique registered used
   NBMA address: 203.0.113.2
10.200.0.3/32 via 10.200.0.3
   Tunnel0 created 00:44:18, expire 00:04:18
   Type: dynamic, Flags: unique registered used
   NBMA address: 203.0.113.3`,
      'show crypto ikev2 sa': ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.1/4500      203.0.113.2/4500      none/none            READY
      Encr: AES-CBC, keysize: 256, PRF: SHA256, Hash: SHA256, DH Grp:14, Auth sign: PSK
2         203.0.113.1/4500      203.0.113.3/4500      none/none            READY
      Encr: AES-CBC, keysize: 256, PRF: SHA256, Hash: SHA256, DH Grp:14, Auth sign: PSK`,
      'show crypto ipsec sa': `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.1
   protected vrf: (none)
   local  ident (addr/mask/prot/port): (203.0.113.1/255.255.255.255/47/0)
   remote ident (addr/mask/prot/port): (203.0.113.2/255.255.255.255/47/0)
     #pkts encaps: 128, #pkts encrypt: 128, #pkts digest: 128
     #pkts decaps: 128, #pkts decrypt: 128, #pkts verify: 128
     #pkts compressed: 0, #pkts decompressed: 0
     status: ACTIVE(ACTIVE)
   remote ident (addr/mask/prot/port): (203.0.113.3/255.255.255.255/47/0)
     #pkts encaps: 114, #pkts encrypt: 114, #pkts digest: 114
     #pkts decaps: 114, #pkts decrypt: 114, #pkts verify: 114
     status: ACTIVE(ACTIVE)`,
      'show ip eigrp neighbors': `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
1   10.200.0.3              Tu0                      12 00:44:10   18   200  0  14
0   10.200.0.2              Tu0                      11 00:44:12   16   200  0  15`,
      'show policy-map control-plane': ` Control Plane
  Service-policy input: COPP-POLICY
    Class-map: CM-COPP-ROUTING (match-all)
      482 packets, 38560 bytes
      police:
          cir 128000 bps, bc 4000 bytes
        conformed 482 packets, 38560 bytes; actions: transmit
        exceeded 0 packets, 0 bytes; actions: drop
    Class-map: CM-COPP-MGMT (match-all)
      96 packets, 8160 bytes
      police:
          cir 64000 bps, bc 2000 bytes
        conformed 96 packets, 8160 bytes; actions: transmit
        exceeded 0 packets, 0 bytes; actions: drop`,
      'show ip interface gigabitethernet0/0': `GigabitEthernet0/0 is up, line protocol is up
  Internet address is 203.0.113.1/24
  MTU is 1500 bytes
  Inbound  access list is ACL-EDGE-IN
  IP verify source reachable-via RX
   0 verification drops
   0 suppressed verification drops`,
      'show access-lists': `Extended IP access list ACL-EDGE-IN
    10 permit udp any any eq isakmp (16 matches)
    20 permit udp any any eq non500-isakmp (24 matches)
    30 permit esp any any (242 matches)
    40 permit gre any any (184 matches)
    50 permit icmp any any (10 matches)
    60 permit tcp any any eq 22 (4 matches)
    70 deny ip 192.168.0.0 0.0.255.255 any log
    80 deny ip 172.16.0.0 0.15.255.255 any log
    90 deny ip any any log
Extended IP access list ACL-COPP-ROUTING
    10 permit eigrp any any (452 matches)
    20 permit icmp any any (30 matches)
Extended IP access list ACL-COPP-MGMT
    10 permit tcp any any eq 22 (96 matches)
    20 permit tcp host 10.50.0.50 eq tacacs any`,
      'show aaa servers': `TACACS+: id 1, priority 1, vrf global
         Host: 10.50.0.50 auth-port 49 acct-port 49
         State: current UP, duration 00:48:00, previous duration 00:00:00
         Authen: request 12, timeouts 0, fail 0, success 12`,
      'ping 10.50.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 12/14/16 ms`,
      'ping 10.50.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 12/13/15 ms`,
      'traceroute 10.50.2.1': `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1 10.200.0.3 12 msec 13 msec 14 msec`,
    },
    SPOKE1: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.2     YES NVRAM  up                    up
GigabitEthernet0/1     10.50.1.1       YES NVRAM  up                    up
Tunnel0                10.200.0.2      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, D - EIGRP
      10.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
D        10.50.0.0/24 [90/26882560] via 10.200.0.1, 00:44:12, Tunnel0
C        10.50.1.0/24 is directly connected, GigabitEthernet0/1
L        10.50.1.1/32 is directly connected, GigabitEthernet0/1
D %      10.50.2.0/24 [90/26885120] via 10.200.0.3, 00:05:14, Tunnel0
C        10.200.0.0/24 is directly connected, Tunnel0
L        10.200.0.2/32 is directly connected, Tunnel0
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/24 is directly connected, GigabitEthernet0/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0`,
      'show dmvpn': `Type:Spoke, NHRP Peers:2,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.1      10.200.0.1    UP 00:44:20     S
     1     203.0.113.3      10.200.0.3    UP 00:05:14    DT2`,
      'show ip nhrp': `10.50.2.0/24 via 10.200.0.3
   Tunnel0 created 00:05:14, expire 00:04:46
   Type: dynamic, Flags: router nhop rib nho
   NBMA address: 203.0.113.3
10.200.0.1/32 via 10.200.0.1
   Tunnel0 created 00:44:20, expire never
   Type: static, Flags: used
   NBMA address: 203.0.113.1`,
      'show crypto ikev2 sa': ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.2/4500      203.0.113.1/4500      none/none            READY
2         203.0.113.2/4500      203.0.113.3/4500      none/none            READY`,
      'show crypto ipsec sa': `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.2
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 128, #pkts decaps: 128
   remote  ident: (203.0.113.3/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 42, #pkts decaps: 42`,
      'show ip eigrp neighbors': `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
0   10.200.0.1              Tu0                      13 00:44:12   16   200  0  18`,
      'ping 10.50.0.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.0.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 12/13/15 ms`,
      'ping 10.50.2.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.2.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 10/11/13 ms`,
      'traceroute 10.50.2.1': `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1 10.200.0.3 10 msec 11 msec 12 msec`,
      'traceroute 10.50.0.1': `Type escape sequence to abort.
Tracing the route to 10.50.0.1
  1 10.200.0.1 12 msec 13 msec 14 msec`,
    },
    SPOKE2: {
      'show ip interface brief': `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     203.0.113.3     YES NVRAM  up                    up
GigabitEthernet0/1     10.50.2.1       YES NVRAM  up                    up
Tunnel0                10.200.0.3      YES NVRAM  up                    up`,
      'show ip route': `Codes: L - local, C - connected, D - EIGRP
      10.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
D        10.50.0.0/24 [90/26882560] via 10.200.0.1, 00:44:10, Tunnel0
D %      10.50.1.0/24 [90/26885120] via 10.200.0.2, 00:05:14, Tunnel0
C        10.50.2.0/24 is directly connected, GigabitEthernet0/1
L        10.50.2.1/32 is directly connected, GigabitEthernet0/1
C        10.200.0.0/24 is directly connected, Tunnel0
L        10.200.0.3/32 is directly connected, Tunnel0
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/24 is directly connected, GigabitEthernet0/0
L        203.0.113.3/32 is directly connected, GigabitEthernet0/0`,
      'show dmvpn': `Type:Spoke, NHRP Peers:2,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.1      10.200.0.1    UP 00:44:18     S
     1     203.0.113.2      10.200.0.2    UP 00:05:14    DT2`,
      'show ip nhrp': `10.50.1.0/24 via 10.200.0.2
   Tunnel0 created 00:05:14, expire 00:04:46
   Type: dynamic, Flags: router nhop rib nho
   NBMA address: 203.0.113.2
10.200.0.1/32 via 10.200.0.1
   Tunnel0 created 00:44:18, expire never
   Type: static, Flags: used
   NBMA address: 203.0.113.1`,
      'show crypto ikev2 sa': ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.3/4500      203.0.113.1/4500      none/none            READY
2         203.0.113.3/4500      203.0.113.2/4500      none/none            READY`,
      'show crypto ipsec sa': `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.3
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 114, #pkts decaps: 114
   remote  ident: (203.0.113.2/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 42, #pkts decaps: 42`,
      'show ip eigrp neighbors': `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
0   10.200.0.1              Tu0                      11 00:44:10   18   200  0  17`,
      'ping 10.50.0.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.0.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 12/14/16 ms`,
      'ping 10.50.1.1': `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.1, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 10/11/13 ms`,
      'traceroute 10.50.0.1': `Type escape sequence to abort.
Tracing the route to 10.50.0.1
  1 10.200.0.1 12 msec 14 msec 15 msec`,
      'traceroute 10.50.1.1': `Type escape sequence to abort.
Tracing the route to 10.50.1.1
  1 10.200.0.2 10 msec 11 msec 12 msec`,
    },
  },
};
