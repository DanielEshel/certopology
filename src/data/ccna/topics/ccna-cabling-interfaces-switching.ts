import type { Topic } from '@/types/curriculum';

export const ccnaCablingInterfacesSwitchingTopic: Topic = {
  id: 'ccna-cabling-interfaces-switching',
  certId: 'ccna-200-301',
  domainId: 'ccna-d1',
  blueprintCode: '1.2',
  title: 'Physical Media, Cabling, PoE, Interface Diagnostics & Ethernet Switching',
  subtitle:
    'UTP T568A/B, SMF/MMF Fiber, SFP Optics, PoE 802.3af/at/bt, IEEE 802.3 Framing, MAC Structure, CAM Switching & Interface Error Counters',
  summary:
    'Master Layer 1 and Layer 2 campus fundamentals for CCNA 200-301 v1.1: copper UTP pinouts, Auto-MDIX, SMF vs. MMF fiber and SFP optics, shared vs. point-to-point links, PoE 802.3af/at/bt negotiation and budgets, IEEE 802.3 frame and MAC address wire formats, CAM table learning/aging/flooding, and diagnosing collisions, late collisions, runts, giants, CRC, and duplex mismatches.',
  difficulty: 'Foundational',
  estimatedMinutes: 60,
  protocolTags: ['Fundamentals', 'Switching', 'Troubleshooting'],
  rfcReferences: ['RFC 894', 'RFC 1042', 'RFC 3635'],
  officialDocs: [
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Covers Domain 1.3 physical interfaces/cabling, 1.4 interface and cable troubleshooting, and 1.13 switching principles.',
    },
    {
      title: 'Troubleshooting Switch Port and Interface Problems',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html',
      note: 'Authoritative breakdown of runts, giants, CRC errors, collisions, late collisions, and speed/duplex mismatches.',
    },
    {
      title: 'Interface and Hardware Component Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/interface/configuration/xe-17/ir-xe-17-book.html',
      note: 'Documents auto-negotiation, static `speed`/`duplex`, PoE inline power, and `show interfaces` counters.',
    },
    {
      title: 'Power over Ethernet (PoE) Catalyst 9300 Datasheet & Power Budget Guide',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-ser-data-cte-en.html',
      note: 'Details 802.3af/at/bt power supply sizing, Cisco UPOE/UPOE+, and PSE/PD allocation.',
    },
    {
      title: 'RFC 3635 — Definitions of Managed Objects for the Ethernet-like Interface Types',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc3635',
      note: 'Standardizes Ethernet MIB counters such as FCS errors, late collisions, deferred transmissions, and excessive collisions.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'PoE+ / UPOE Access Switch (Catalyst 9200 / 9300)',
      roleInDomain: 'Terminates copper UTP endpoint drops, delivers IEEE `802.3af`/`at`/`bt` DC power, and learns MAC addresses in CAM.',
      protocolExchange: 'Runs Fast Link Pulse (`FLP`) auto-negotiation, PoE resistance/class detection, and CDP/LLDP power TLVs.',
      failureImpact: 'Oversubscribed PoE power supplies deny power to newly booted APs or cameras even when switch ports show `notconnect` or healthy copper.',
    },
    {
      equipmentType: 'Distribution / Core Fiber Switch (Catalyst 9500)',
      roleInDomain: 'Aggregates 10G/25G/40G `SFP+`/`SFP28`/`QSFP` optical trunks across wiring closets and campus buildings.',
      protocolExchange: 'Transmits laser light over `OS2` single-mode or `OM3`/`OM4` multimode fiber using full-duplex point-to-point signaling.',
      failureImpact: 'Mismatched optics (`SR` vs. `LR`) or uncrossed Tx/Rx fiber polarity keeps the interface `down/down` (`notconnect`).',
    },
    {
      equipmentType: 'Powered Devices (Wi-Fi 6E APs, IP Phones, PTZ Cameras)',
      roleInDomain: 'Consume PoE power over twisted-pair copper while bridging user traffic onto access VLANs.',
      protocolExchange: 'Present a 25 kΩ detection signature, advertise power class, and request fine-grained wattage via CDP or LLDP.',
      failureImpact: 'Connecting a `60 W` `802.3bt` AP to a `15.4 W` `802.3af` port forces reduced radio chains, disabled USB ports, or continuous reboot loops.',
    },
    {
      equipmentType: 'Legacy Half-Duplex Endpoints / Misconfigured NICs',
      roleInDomain: 'Servers or older devices pinned manually to fixed `100/full` while the switch uses auto-negotiation.',
      protocolExchange: 'Switch falls back to `100/half` when `FLP` pulses cease, creating asymmetric duplex operation.',
      failureImpact: 'Generates late collisions on the switch side and CRC/input errors on the fixed full-duplex peer, collapsing throughput.',
    },
  ],
  prerequisites: ['ccna-network-architectures'],
  relatedTopicIds: [
    'ccna-network-architectures',
    'ccna-vlans-trunking',
    'ccna-cdp-lldp-etherchannel',
    'ccna-rstp-spanning-tree',
    'ccna-layer2-wireless-security',
  ],
  sections: [
    {
      id: 'ccna-cabling-interfaces-switching-s1',
      heading: 'Copper, Fiber Optics & Shared vs. Point-to-Point Media',
      summary:
        'Select the right copper UTP wiring, T568A/B pinouts, Auto-MDIX behavior, SMF vs. MMF fiber optics, SFP transceivers, and duplex Ethernet standards.',
      content: [
        'Reliable enterprise networking starts at Layer 1 with choosing the right physical medium for distance, bandwidth, electromagnetic interference (EMI) immunity, and power delivery. This part compares twisted-pair copper cabling, single-mode and multimode fiber optics, pluggable transceivers, and shared half-duplex versus point-to-point full-duplex links.',
      ],
      equipmentDiagram: {
        id: 'ccna-phys-media-poe-diagram',
        title: 'Campus Layer 1 Media, Optics & PoE Delivery Topology',
        caption: 'Single-mode fiber connects distant buildings, multimode links IDF closets, and copper UTP delivers Ethernet data plus PoE DC power to endpoints.',
        nodes: [
          { id: 'core', label: 'Core C9500', role: 'SMF LR / MMF SR Aggregation', x: 90, y: 130, tone: 'blue' },
          { id: 'idf1', label: 'Access C9300-A', role: 'PSE (PoE+ / 802.3bt Budget)', x: 280, y: 65, tone: 'emerald' },
          { id: 'idf2', label: 'Access C9300-B', role: 'Remote Building Closet', x: 280, y: 195, tone: 'violet' },
          { id: 'ap', label: 'Wi-Fi 6E AP', role: 'PD (Class 6, ~51 W)', x: 525, y: 50, tone: 'amber' },
          { id: 'phone', label: 'IP Phone + PC', role: 'PD (Class 3, ~12.95 W)', x: 525, y: 130, tone: 'cyan' },
          { id: 'srv', label: 'Edge Server', role: '10GBASE-SR Twinax/MMF', x: 525, y: 210, tone: 'rose' },
        ],
        links: [
          { fromId: 'core', toId: 'idf1', label: 'MMF OM4 (<400 m)', protocol: '10GBASE-SR', bidirectional: true },
          { fromId: 'core', toId: 'idf2', label: 'SMF OS2 (10 km)', protocol: '10GBASE-LR', bidirectional: true },
          { fromId: 'idf1', toId: 'ap', label: 'Cat6A Copper + 4-Pair PoE', protocol: '802.3bt', bidirectional: true },
          { fromId: 'idf1', toId: 'phone', label: 'Cat6 Copper + PoE', protocol: '802.3af', bidirectional: true },
          { fromId: 'idf2', toId: 'srv', label: 'SFP+ Short-Reach Fiber', protocol: '10GBASE-SR', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-cabling-interfaces-switching-s1-l1',
          heading: 'Copper UTP Cabling, T568A/B Pinouts & Auto-MDIX',
          summary: 'Understand twisted-pair interference cancellation, straight-through vs. crossover wiring, Cat categories, and Auto-MDIX.',
          content: [
            'Unshielded Twisted Pair (`UTP`) copper uses four twisted wire pairs terminated in RJ-45 (`8P8C`) connectors with a maximum horizontal channel length of `100` meters (`328` feet). Twisting paired conductors tightly causes external electromagnetic interference (EMI) to induce equal noise on both wires, which the differential receiver cancels out; tighter twist rates allow higher frequencies (`Cat5e`: 1 Gbps, `Cat6`: 10 Gbps up to 55 m, `Cat6a`: 10 Gbps up to 100 m).',
            'Historically, pinout standards `T568A` and `T568B` determined cable function on `10BASE-T` and `100BASE-TX` links (which transmit on pins `1`/`2` and receive on pins `3`/`6` at the PC/router end, while switches swap those pairs internally). A straight-through cable (`T568A`–`T568A` or `T568B`–`T568B`) connects unlike devices (PC/router to switch). A crossover cable (`T568A`–`T568B`, swapping pairs `1`/`2` with `3`/`6`) connects like devices (switch-to-switch, router-to-router, PC-to-PC, or PC-to-router).',
            'Two modern advances make manual crossover cables rare in new installs. First, `1000BASE-T` and faster copper standards use all four pairs simultaneously for bidirectional full-duplex signaling. Second, `Auto-MDIX` (`mdix auto`, enabled by default when auto-negotiation is active on IOS-XE) electronically detects peer transmit/receive pins and flips internally when needed.',
          ],
          comparisonTable: {
            headers: ['Category / Standard', 'Max Speed & Distance', 'Pinout / Cable Type', 'Notes'],
            rows: [
              ['`Cat5e`', '1 Gbps up to 100 m', '4-pair UTP, `T568A` or `T568B`', 'Minimum baseline for Gigabit Ethernet'],
              ['`Cat6`', '1 Gbps (100 m) / 10 Gbps (55 m)', 'Tighter twists + internal spline', 'Reduced crosstalk for access drops'],
              ['`Cat6a`', '10 Gbps up to 100 m', 'Augmented shielding / twists', 'Recommended for Wi-Fi 6E/7 APs & PoE++'],
              ['Straight-Through vs. Crossover', 'Unlike vs. like devices (10/100M)', 'Same ends vs. `T568A`–`T568B`', '`Auto-MDIX` eliminates manual swaps'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Auto-MDIX Requires Auto-Negotiation',
            body: 'On Cisco Catalyst switches, if you hardcode `speed` and `duplex` on both ends (disabling auto-negotiation), `Auto-MDIX` also turns off. A wrong straight-through/crossover cable between legacy 10/100 devices will stay `down/down` until re-enabled or recabled.',
          },
          keyTakeaways: [
            'Copper `UTP` tops out at `100` m; twisting cancels EMI and crosstalk across `Cat5e`, `Cat6`, and `Cat6a`.',
            'Straight-through cables connect unlike devices; crossover cables swap pins `1`/`2` and `3`/`6` to link like devices.',
            '`1000BASE-T` uses all four pairs simultaneously, and `Auto-MDIX` auto-corrects wiring mismatches when auto-negotiation is active.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s1-l2',
          heading: 'Fiber Optics (SMF vs. MMF) & Optical Transceivers',
          summary: 'Contrast single-mode and multimode optical cores, light sources, wavelengths, connectors, and SFP form factors.',
          content: [
            'Fiber-optic cabling transmits light pulses through glass or silica strands, making it completely immune to EMI, lightning, and electrical grounding loops while supporting far greater distances than `UTP`. Every duplex optical link uses separate transmit (`Tx`) and receive (`Rx`) fibers crossed end-to-end so `Tx` on one transceiver feeds `Rx` on the peer.',
            'Multimode Fiber (`MMF`, typically aqua `OM3`/`OM4` jacket) uses a wide `50`-micron core (legacy `OM1`: `62.5` µm) and inexpensive LED or `VCSEL` light sources at `850` nm. Light travels along multiple reflection paths (modes), causing modal dispersion that limits reach to roughly `300`–`550` meters—ideal inside data centers and single-building riser closets. Single-Mode Fiber (`SMF`, yellow `OS2` jacket) uses a narrow `9`-micron core and coherent lasers at `1310`/`1550` nm, carrying a single ray straight down the glass for `10` km to `80`+ km across campuses and WANs.',
            'Rather than soldering fixed ports onto switches, modular Small Form-factor Pluggable transceivers adapt chassis slots to exact media and speed: `SFP` (`1` Gbps), `SFP+` (`10` Gbps), `SFP28` (`25` Gbps), and `QSFP+`/`QSFP28` (`40`/`100` Gbps). Most modern optics use compact `LC` duplex connectors (older gear used `SC` square or `ST` twist-lock connectors). Both ends of a fiber pair must match wavelength and fiber type (`SR`/`SX` for `MMF`, `LR`/`LX` for `SMF`).',
          ],
          comparisonTable: {
            headers: ['Property', 'Multimode Fiber (`MMF`)', 'Single-Mode Fiber (`SMF`)'],
            rows: [
              ['Core Diameter', '50 µm (`OM3`/`OM4`) or 62.5 µm (`OM1`)', '9 µm (`OS2`)'],
              ['Light Source & Wavelength', 'LED / `VCSEL` at `850` nm (or `1300` nm)', 'Laser at `1310` nm or `1550` nm'],
              ['Common Standards', '`1000BASE-SX`, `10GBASE-SR`', '`1000BASE-LX`, `10GBASE-LR`'],
              ['Typical Max Distance', '~300–550 m (modal dispersion limits)', '10 km (`LR`) up to 40–80+ km (`ER`/`ZR`)'],
              ['Jacket Color & Cost', 'Aqua (`OM3`/`OM4`), lower optic cost', 'Yellow (`OS2`), higher laser optic cost'],
            ],
          },
          keyTakeaways: [
            '`MMF` (`50` µm core, `850` nm LED/`VCSEL`, aqua jacket) targets short closet/DC runs; `SMF` (`9` µm, `1310`/`1550` nm laser, yellow) targets long distances.',
            'Fiber is immune to EMI and must cross `Tx` to `Rx` between matching `SR`/`SX` or `LR`/`LX` optics.',
            '`SFP` (`1G`), `SFP+` (`10G`), `SFP28` (`25G`), and `QSFP+` (`40G`) provide modular hot-swappable optical interfaces.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s1-l3',
          heading: 'Shared Media, Point-to-Point Links & Ethernet Standards',
          summary: 'Contrast legacy shared hubs running CSMA/CD with dedicated full-duplex switch links and standard Ethernet naming.',
          content: [
            'Early Ethernet relied on coaxial buses or Layer 1 repeaters (hubs), which created a single shared collision domain operating in half-duplex mode. Because only one host could transmit cleanly at a time, hosts ran Carrier Sense Multiple Access with Collision Detection (`CSMA/CD`): listen before sending, detect voltage overlap collisions, transmit a jam signal, and wait a random exponential backoff timer before retrying.',
            'Modern Ethernet switches turn every physical port into an isolated, dedicated point-to-point link using separate transmit and receive paths (or simultaneous four-pair echo cancellation on `1000BASE-T`). With no contention for the wire, full-duplex operation sends and receives concurrently, eliminates normal collisions completely, disables `CSMA/CD`, and doubles aggregate link capacity (e.g., 1 Gbps Tx + 1 Gbps Rx simultaneously).',
            'IEEE Ethernet naming encodes speed, signaling (`BASE` = baseband digital), and media/reach code: `100BASE-TX` (`100` Mbps copper, 100 m), `1000BASE-T` (`1` Gbps copper, 100 m), `1000BASE-SX` (`1` Gbps `MMF`, 550 m on `OM2`/`OM3`), `1000BASE-LX` (`1` Gbps `SMF`, 5–10 km), `10GBASE-SR` (`10` Gbps `MMF`, 300 m `OM3` / 400 m `OM4`), and `10GBASE-LR` (`10` Gbps `SMF`, 10 km).',
          ],
          keyTakeaways: [
            'Shared hubs force half-duplex `CSMA/CD` and place all hosts in one collision domain.',
            'Point-to-point switch links operate in full duplex with simultaneous Tx/Rx and zero normal collisions.',
            'Memorize core IEEE names: `-T`/`-TX` (copper), `-SX`/`-SR` (`MMF` short reach), `-LX`/`-LR` (`SMF` long reach).',
          ],
        },
      ],
      keyTakeaways: [
        'Choose `UTP` (`Cat5e`/`6`/`6a`) up to `100` m indoors, `MMF` (`OM3`/`OM4`) inside buildings, and `SMF` (`OS2`) across long campus/WAN links.',
        '`Auto-MDIX` swaps pins automatically only when auto-negotiation remains enabled on the port.',
        'Dedicated point-to-point switched links enable full duplex, removing `CSMA/CD` contention and doubling usable link throughput.',
      ],
    },
    {
      id: 'ccna-cabling-interfaces-switching-s2',
      heading: 'Power over Ethernet (PoE) Standards & Budgeting',
      summary:
        'Differentiate IEEE 802.3af, 802.3at, and 802.3bt wattage levels, trace PSE-to-PD detection and negotiation, and size switch power budgets.',
      content: [
        'Power over Ethernet (`PoE`) sends safe 44–57 V DC phantom power alongside Ethernet data over standard twisted-pair copper without harming non-PoE laptops. This part details the four IEEE wattage classes and explains how Catalyst switches detect, classify, negotiate, and budget power per port and per chassis.',
      ],
      lessons: [
        {
          id: 'ccna-cabling-interfaces-switching-s2-l1',
          heading: 'PoE Classification: 802.3af, 802.3at & 802.3bt',
          summary: 'Compare maximum power sourced at the switch port versus power guaranteed at the Powered Device after cable loss.',
          content: [
            'Copper wire resistance dissipates part of the DC voltage over a `100`-meter cable run, so every IEEE PoE standard defines two distinct numbers: maximum power delivered at the switch port (`PSE` output) and guaranteed power available at the remote device (`PD` input). Memorizing both values prevents under-provisioning high-power Wi-Fi 6E APs and pan-tilt-zoom cameras.',
            'Original `802.3af` (PoE, Type 1) uses two pairs to deliver up to `15.4` W at the `PSE` (`12.95` W at the `PD`). `802.3at` (PoE+, Type 2) raises two-pair power to `30` W at the `PSE` (`25.5` W at the `PD`). Modern `802.3bt` (`PoE++` / 4-pair PoE) drives current over all four twisted pairs simultaneously: Type 3 delivers `60` W (`51` W at the `PD`, matching Cisco `UPOE`), and Type 4 delivers `90` W at the `PSE` (`71.3` W at the `PD`, aligned with Cisco `UPOE+`).',
          ],
          comparisonTable: {
            headers: ['Standard', 'Common Name', 'Pairs Used', 'Max at PSE (Switch)', 'Max at PD (100 m)', 'Typical Devices'],
            rows: [
              ['`802.3af` (Type 1)', 'PoE', '2 pairs', '15.4 W', '12.95 W', 'Basic IP phones, single-radio APs'],
              ['`802.3at` (Type 2)', 'PoE+', '2 pairs', '30.0 W', '25.5 W', 'Dual-radio APs, video phones, fixed cameras'],
              ['`802.3bt` (Type 3)', 'PoE++ / `UPOE`', '4 pairs', '60.0 W', '51.0 W', 'Wi-Fi 6/6E APs, PTZ cameras, thin clients'],
              ['`802.3bt` (Type 4)', 'PoE++ / `UPOE+`', '4 pairs', '90.0 W', '71.3 W', 'LED lighting, monitors, multi-radio APs'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'Why 100 m Cat6a Matters for 802.3bt',
            body: 'Higher DC current causes conductor heating inside bundled cables. Using heavier-gauge `Cat6a` (`23 AWG`) reduces resistive loss and heat buildup compared with older `Cat5e` (`24 AWG`) bundles carrying `60`–`90` W across all four pairs.',
          },
          keyTakeaways: [
            '`802.3af` = `15.4 W`/`12.95 W`; `802.3at` = `30 W`/`25.5 W`; `802.3bt` Type 3 = `60 W`/`51 W`; Type 4 = `90 W`/`71.3 W`.',
            'Four-pair `802.3bt` doubles usable power by spreading DC current across all eight copper conductors.',
            'Always design AP power budgets against `PSE` allocation on the switch, not only `PD` consumption.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s2-l2',
          heading: 'PoE Detection, Negotiation & Switch Power Budgets',
          summary: 'Trace how Catalyst switches safely apply power only to valid PDs and track chassis wattage with show power inline.',
          content: [
            'A switch never applies full `48`–`54` V DC blindly to an RJ-45 jack. First, the `PSE` sends a harmless low-voltage probe looking for a `25 kΩ` resistance signature on a valid `PD`. Non-PoE laptops lack this signature and receive data only. Next, hardware classification measures current draw across discrete voltage steps to assign IEEE Classes `0`–`8` (with Class `0` reserving the full Type 1 `15.4` W ceiling when a device lacks explicit class resistors).',
            'Once powered, `PD`s such as Cisco phones and Catalyst APs exchange `CDP` (Cisco proprietary) or `LLDP-MED` (open standard) Type-Length-Value (`TLV`) messages with the switch to negotiate precise watt-by-watt allocation—such as `18.2` W instead of reserving an entire `30` W PoE+ block. Saving unused reserved watts stretches a finite chassis power supply across far more endpoints.',
            'Every PoE switch has a finite total budget defined by its power supply minus switch ASIC/fan overhead (for example, a 715 W PSU might yield ~`435` W usable PoE). Under `power inline auto` (default), if a new `PD` exceeds remaining chassis budget, the switch denies power cleanly and logs `I_MAX`/budget warnings while keeping previously powered ports running.',
          ],
          sequence: [
            {
              label: '1. Detection (25 kΩ Signature)',
              detail: 'The switch pulses low voltage and verifies a valid `25 kΩ` signature before energizing the port—protecting non-PoE NICs.',
            },
            {
              label: '2. Hardware Classification',
              detail: 'The `PSE` classifies the device (Classes `0`–`8`) to determine initial power allocation (`af`/`at`/`bt`).',
            },
            {
              label: '3. Power-On & Soft Start',
              detail: 'DC voltage ramps up smoothly to ~`48`–`54` V on two pairs (`af`/`at`) or four pairs (`bt`).',
            },
            {
              label: '4. CDP / LLDP Fine Negotiation',
              detail: 'The booted `PD` negotiates exact wattage needs over `CDP`/`LLDP` TLVs, freeing excess reserved watts back to the switch pool.',
            },
          ],
          keyTakeaways: [
            'Safe `25 kΩ` detection guarantees non-PoE endpoints never receive damaging DC power.',
            '`CDP` and `LLDP` negotiation trim over-reserved class wattage back to exact device draw.',
            'Verify remaining chassis watts, per-port class, and denied ports with `show power inline`.',
          ],
        },
      ],
      keyTakeaways: [
        'IEEE PoE standards scale from `802.3af` (`15.4 W` PSE) and `802.3at` (`30 W`) to four-pair `802.3bt` (`60 W` / `90 W`).',
        'Switches run `25 kΩ` detection, hardware classification, and `CDP`/`LLDP` negotiation before committing chassis wattage.',
        'Monitor power supply limits closely with `show power inline` to prevent AP starvation during campus upgrades.',
      ],
    },
    {
      id: 'ccna-cabling-interfaces-switching-s3',
      heading: 'IEEE 802.3 Framing & Ethernet Switching Logic',
      summary:
        'Decode the IEEE 802.3 wire frame including Preamble/SFD, dissect 48-bit MAC address bits (OUI, I/G, U/L), and trace CAM table learning and forwarding.',
      content: [
        'Every switch decision at Layer 2 operates directly on the framing bits arriving on the wire. This part inspects the complete IEEE 802.3 physical-plus-MAC frame layout, examines individual control bits inside a 48-bit MAC address, and steps through dynamic CAM table learning, aging, flooding, and filtering.',
      ],
      lessons: [
        {
          id: 'ccna-cabling-interfaces-switching-s3-l1',
          heading: 'IEEE 802.3 Frame Format, Preamble/SFD & FCS',
          summary: 'Trace every byte on the wire from Preamble synchronization through the trailing CRC-32 FCS and interframe gap.',
          content: [
            'Before a receiving NIC can interpret a Destination MAC address, its physical receiver clock must synchronize to incoming signal transitions. The IEEE 802.3 standard prepends an `8`-byte Layer 1 preamble sequence ahead of the MAC frame: `7` bytes of alternating `10101010` (`0xAA`) called the Preamble, followed by `1` byte of `10101011` (`0xAB`) called the Start Frame Delimiter (`SFD`). The final double `11` bits mark the exact start of Byte 0 of Destination MAC.',
            'Immediately after the `SFD`, bytes `12`–`13` distinguish Ethernet II from original IEEE 802.3 framing. If the 16-bit value is `<= 1500` (`0x05DC`), receivers treat it as an IEEE 802.3 Length field counting payload bytes (usually accompanied by an `802.2` LLC header). If the value is `>= 1536` (`0x0600`), receivers interpret it as an Ethernet II EtherType (`0x0800` IPv4, `0x0806` ARP, `0x86DD` IPv6).',
            'At the tail sits the `4`-byte `FCS` (`CRC-32`). Including the `8`-byte Preamble/`SFD`, total framing overhead on the wire is `26` bytes (`8 + 14 + 4`), though frame-size counters (`64`–`1518` bytes untagged, `1522` bytes with 802.1Q tag) exclude the Preamble/`SFD`. Between consecutive frames, transmitters also enforce a silent `96`-bit (`12`-byte) Interframe Gap (`IFG`).',
          ],
          headerDiagrams: [
            {
              id: 'ccna-phys-ieee8023-frame',
              title: 'IEEE 802.3 Frame + Layer 1 Preamble/SFD & FCS',
              subtitle: 'Full wire layout showing the 8-byte Layer 1 sync prefix, 14-byte MAC header, variable payload, and 4-byte CRC-32 trailer',
              encapsulationStack: [
                'Physical Layer Bits (7B Preamble + 1B SFD)',
                'IEEE 802.3 MAC Frame (14B Header + Payload + 4B FCS)',
              ],
              totalOverheadBytes: '26 bytes on the wire (8B Preamble/SFD + 14B header + 4B FCS)',
              fields: [
                {
                  name: 'Preamble',
                  bits: '56 bits',
                  offset: 'Wire Bytes 0–6',
                  valueExample: '0xAA x 7',
                  description: 'Seven bytes of alternating `10101010` letting the receiver clock lock onto incoming copper/optical signal timing.',
                  colorTone: 'zinc',
                },
                {
                  name: 'SFD (Start Frame Delimiter)',
                  bits: '8 bits',
                  offset: 'Wire Byte 7',
                  valueExample: '0xAB (10101011)',
                  description: 'Marks end of Preamble; the trailing `11` signals that Destination MAC begins on the very next bit.',
                  colorTone: 'amber',
                },
                {
                  name: 'Destination MAC',
                  bits: '48 bits',
                  offset: 'Frame Bytes 0–5',
                  valueExample: '00:1A:2B:3C:4D:5E',
                  description: 'Target Layer 2 address inspected by switches for CAM lookup, flooding, or filtering.',
                  colorTone: 'blue',
                },
                {
                  name: 'Source MAC',
                  bits: '48 bits',
                  offset: 'Frame Bytes 6–11',
                  valueExample: '00:50:56:AA:11:22',
                  description: 'Originating Layer 2 address learned dynamically into the switch CAM table with ingress port and VLAN.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Length / Type',
                  bits: '16 bits',
                  offset: 'Frame Bytes 12–13',
                  valueExample: '0x05DC (Len) / 0x0800 (Type)',
                  description: 'Values `<= 1500` indicate IEEE 802.3 byte length; values `>= 1536` (`0x0600`) indicate Ethernet II EtherType.',
                  colorTone: 'violet',
                },
                {
                  name: 'Payload (LLC / Data + Pad)',
                  bits: '368–12000 bits',
                  offset: 'Frame Bytes 14–1513',
                  valueExample: '46–1500 bytes',
                  description: 'Carries L3 data (or `802.2` LLC + SNAP headers in 802.3 mode). Zero-padded up to `46` bytes minimum payload.',
                  colorTone: 'zinc',
                },
                {
                  name: 'FCS (CRC-32)',
                  bits: '32 bits',
                  offset: 'Trailing 4 bytes',
                  valueExample: '0x9F2E1D4C',
                  description: 'CRC-32 checksum over Destination MAC through Payload (excludes Preamble/`SFD`). Mismatch increments CRC/input errors.',
                  colorTone: 'rose',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Preamble (`7` B `0xAA`) and `SFD` (`1` B `0xAB`) synchronize clocks at Layer 1 and are excluded from the `64`–`1518` B frame size count.',
            'Byte `12`–`13` `<= 1500` signifies IEEE 802.3 Length; `>= 1536` (`0x0600`) signifies Ethernet II EtherType.',
            'A `96`-bit (`12`-byte) Interframe Gap separates consecutive frames on the wire.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s3-l2',
          heading: 'Ethernet MAC Address Structure, OUI & I/G and U/L Bits',
          summary: 'Dissect 48-bit MAC addresses into OUI, NIC-specific bytes, Individual/Group (I/G), and Universal/Local (U/L) flags.',
          content: [
            'An Ethernet MAC address is a `48`-bit (`6`-byte) flat hardware identifier written as `12` hexadecimal digits (e.g., `00:50:56:AA:11:22`, `0050.56aa.1122` in Cisco CLI, or `00-50-56-AA-11-22`). The upper `24` bits (Bytes `0`–`2`) form the Organizationally Unique Identifier (`OUI`), assigned by IEEE to each vendor, while the lower `24` bits (Bytes `3`–`5`) are assigned uniquely by that manufacturer to each NIC or switch port.',
            'Inside the very first byte (Byte `0`, transmitted least-significant-bit first in IEEE 802 canonical order), the two lowest bits carry special protocol flags. Bit `0` (`0x01`, the least significant bit) is the Individual/Group (`I/G`) bit: `0` marks a unicast address, and `1` marks a multicast or broadcast group address (such as IPv4 multicast `01:00:5E:...`, IPv6 multicast `33:33:...`, or broadcast `FF:FF:FF:FF:FF:FF`).',
            'Bit `1` (`0x02`, the second-least-significant bit of Byte `0`) is the Universal/Local (`U/L`) bit: `0` indicates a globally unique burned-in address (`BIA`) issued by the vendor, while `1` indicates a locally administered address overridden by software, virtualization, or a static interface command (`mac-address`). Recognizing `I/G` and `U/L` clarifies Wireshark captures and randomized Wi-Fi client MACs immediately.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-phys-mac-structure',
              title: '48-Bit Ethernet MAC Address Structure (IEEE 802)',
              subtitle: 'First byte encodes I/G (unicast vs. group) and U/L (burned-in vs. locally administered) inside the 24-bit vendor OUI',
              encapsulationStack: [
                'Ethernet II / IEEE 802.3 Header',
                '48-Bit MAC Address (6 Bytes, Canonical Order)',
              ],
              totalOverheadBytes: '6 bytes per address (12 bytes total for Dst + Src MAC pair)',
              fields: [
                {
                  name: 'I/G Bit (Individual/Group)',
                  bits: '1 bit',
                  offset: 'Byte 0, LSB bit 0 (0x01)',
                  valueExample: '0 (unicast) / 1 (group)',
                  description: '`0` = unicast single interface; `1` = multicast (`01:00:5E...`) or broadcast (`FF:FF:FF:FF:FF:FF`). First bit transmitted on wire.',
                  colorTone: 'rose',
                },
                {
                  name: 'U/L Bit (Universal/Local)',
                  bits: '1 bit',
                  offset: 'Byte 0, bit 1 (0x02)',
                  valueExample: '0 (global) / 1 (local)',
                  description: '`0` = globally unique burned-in `OUI`; `1` = locally administered (static CLI override, VM, or private randomized Wi-Fi MAC).',
                  colorTone: 'amber',
                },
                {
                  name: 'OUI (Remaining Vendor Bits)',
                  bits: '22 bits',
                  offset: 'Byte 0 bits 2–7 + Bytes 1–2',
                  valueExample: '00:50:56 (VMware)',
                  description: 'Combined with `I/G` and `U/L`, forms the 24-bit IEEE-assigned Organizationally Unique Identifier identifying the NIC manufacturer.',
                  colorTone: 'blue',
                },
                {
                  name: 'NIC-Specific Identifier',
                  bits: '24 bits',
                  offset: 'Bytes 3–5',
                  valueExample: 'AA:11:22',
                  description: 'Unique 24-bit device value assigned by the vendor (or hypervisor/admin if `U/L=1`), yielding `16,777,216` addresses per `OUI`.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          keyTakeaways: [
            'A 48-bit MAC splits into a 24-bit IEEE `OUI` (vendor) and a 24-bit NIC-specific suffix.',
            'In Byte `0`: `0x01` (`I/G` bit) flags multicast/broadcast when `1`; `0x02` (`U/L` bit) flags locally administered MACs when `1`.',
            'Odd second hex digits in Byte `0` (e.g., `01:`, `33:`, `FF:`) immediately identify multicast/broadcast destination MACs.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s3-l3',
          heading: 'MAC Learning, Aging, Flooding, Filtering & CAM Table',
          summary: 'Step through how Layer 2 switches build CAM entries on ingress and decide whether to forward, flood, or filter frames.',
          content: [
            'Switches populate their MAC address table—stored in fast Content Addressable Memory (`CAM`) hardware—entirely by inspecting the Source MAC address of arriving frames. Every time a valid frame enters a switch port, the switch records `{VLAN, Source MAC, Ingress Port}` and resets that entry’s aging timer (Cisco IOS-XE default: `300` seconds / `5` minutes). If an endpoint moves to another port, the switch immediately updates the table to the new ingress port.',
            'Next, the switch inspects the Destination MAC within the same VLAN to pick one of three actions. First, if the destination is a known unicast MAC mapped to a different port, the switch forwards the frame out only that single egress port. Second, if the destination is a known unicast MAC mapped to the same ingress port (for instance, traffic reflected off a legacy hub), the switch filters (drops) the frame. Third, if the destination is unknown unicast, broadcast (`FF:FF:FF:FF:FF:FF`), or un-snooped multicast, the switch floods it out every other active port in that VLAN except the ingress port.',
            'Because `CAM` hardware holds a finite number of MAC entries (typically thousands to tens of thousands depending on switch SKU), the `300`-second aging timer silently purges stale idle hosts to keep table space free. Note that switches never learn from Destination MAC addresses and never flood frames back out the ingress port where they entered.',
          ],
          sequence: [
            {
              label: '1. Validate FCS & Ingress VLAN',
              detail: 'Drop any frame failing CRC-32 `FCS` check immediately; associate surviving frames with the ingress port’s VLAN.',
            },
            {
              label: '2. Learn Source MAC (CAM Update)',
              detail: 'Record or refresh `{VLAN, Source MAC, Ingress Port}` in the `CAM` table and reset the `300`-second aging timer.',
            },
            {
              label: '3. Lookup Destination MAC',
              detail: 'Search `CAM` strictly within the frame’s VLAN (VLANs maintain separate logical address mappings).',
            },
            {
              label: '4. Forward, Flood, or Filter',
              detail: 'Known on different port: forward unicast only. Known on same port: filter/drop. Unknown unicast, broadcast, or multicast: flood out all other ports in that VLAN.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Dynamic MAC Aging vs. ARP Timeout Mismatch',
            body: 'Switches default to a `300`-second (5-minute) `CAM` aging timer while routers default to a `14400`-second (4-hour) ARP timeout. On silent one-way devices, the MAC ages out first, turning return packets into harmless unknown unicast floods until the host transmits again (see Part 5).',
          },
          keyTakeaways: [
            'Switches learn from Source MAC only, reset a `300`-second default aging timer on IOS-XE, and decide egress using Destination MAC.',
            'Known unicast on another port forwards directly; same-port destination filters; broadcast/multicast/unknown unicast floods within the VLAN.',
            'Switches never forward a frame back out the same ingress port where it arrived.',
          ],
        },
      ],
      keyTakeaways: [
        'Wire overhead totals `26` bytes (`8` B Preamble/`SFD` + `14` B header + `4` B `FCS`); Byte `12`–`13` separates 802.3 Length from Ethernet II Type.',
        'Byte `0` of a 48-bit MAC encodes `I/G` (`0x01`) and `U/L` (`0x02`) inside the vendor `OUI`.',
        'Switches populate `CAM` from Source MACs and forward, filter, or flood solely within the ingress VLAN.',
      ],
    },
    {
      id: 'ccna-cabling-interfaces-switching-s4',
      heading: 'Interface Status, Duplex Negotiation & Error Counters',
      summary:
        'Decode interface up/down state pairs, auto-negotiation fallback rules, Layer 1/2 input errors (runts, giants, CRC), and output collision counters.',
      content: [
        'Reading `show interfaces` accurately is one of the highest-value CCNA troubleshooting skills because every counter maps directly to a distinct physical or duplex fault. This part explains status codes, auto-negotiation fallback behavior, input error thresholds, and collision/output counters.',
      ],
      lessons: [
        {
          id: 'ccna-cabling-interfaces-switching-s4-l1',
          heading: 'Interface Status Codes, Speed & Duplex Auto-Negotiation',
          summary: 'Interpret up/down pairs alongside err-disabled, and predict what happens when auto-negotiation faces hardcoded ports.',
          content: [
            'Every IOS-XE interface reports a two-word state pair: Status (Layer 1 physical) and Line Protocol (Layer 2 data link). In `show interfaces status`, Catalyst switches condense common results into labels such as `connected` (`up/up`), `notconnect` (`down/down`—cable unplugged, wrong optic, or dead peer), `disabled` (`administratively down/down` from `shutdown`), and `err-disabled` (shut automatically by a protection feature such as port security or BPDU Guard).',
            'Under IEEE `802.3u`/`ab` auto-negotiation, copper ports exchange Fast Link Pulses (`FLP`) to agree on the highest common speed and duplex (preferring full duplex over half duplex). If one side uses `auto` and the other side is hardcoded to `100/full`, the `auto` switch hears no `FLP` pulses. Through parallel detection, it senses the electrical speed (`100` Mbps) accurately, but must fall back to half duplex—immediately triggering a duplex mismatch.',
          ],
          comparisonTable: {
            headers: ['`show interfaces` State', '`show interfaces status`', 'Typical Cause'],
            rows: [
              ['`up / up`', '`connected`', 'Healthy Layer 1 link and Layer 2 framing'],
              ['`down / down`', '`notconnect`', 'Missing/bad cable, swapped fiber polarity, wrong optic, peer shut'],
              ['`administratively down / down`', '`disabled`', 'Explicit `shutdown` command applied locally'],
              ['`down / down (err-disabled)`', '`err-disabled`', 'Security/STP violation (e.g., port security, BPDU Guard, UDLD)'],
              ['`up / down`', 'N/A (serial/tunnel)', 'Layer 1 signal present but Layer 2 keepalive/encapsulation mismatch'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Auto + Hardcoded 100/Full Always Creates Half/Full Mismatch',
            body: 'Never hardcode speed/duplex on only one side of a copper link. Either leave both sides set to `auto` (Cisco best practice, required for `1000BASE-T` and `Auto-MDIX`), or explicitly hardcode identical speed and duplex on both ends.',
          },
          keyTakeaways: [
            '`notconnect` signals Layer 1 physical trouble; `disabled` signals `shutdown`; `err-disabled` signals a protection trip.',
            'Auto-negotiation paired with hardcoded `100/full` detects `100` Mbps correctly via parallel detection but falls back to `half` duplex.',
            'Keep both ends on `auto` so speed, duplex, and `Auto-MDIX` align cleanly.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s4-l2',
          heading: 'Input Errors: Runts, Giants, CRC & Frame Errors',
          summary: 'Map incoming error counters in show interfaces to exact byte sizes, cable attenuation, and framing faults.',
          content: [
            'Input errors aggregate defective frames arriving into the interface (excluding Preamble/`SFD` from byte counts). A runt is a received frame shorter than the `64`-byte minimum Ethernet size (often caused by collisions or faulty NICs). A giant is a frame larger than the `1518`-byte untagged maximum (or `1522` bytes with an 802.1Q VLAN tag), usually indicating jumbo frames hitting a standard `1500`-byte MTU port.',
            'A CRC (Cyclic Redundancy Check) error means the frame’s trailing `4`-byte `FCS` did not match the recomputed hash—pointing to EMI noise, bad copper crimps, dirty fiber ends, over-length cabling (>100 m), failing optics, or duplex mismatches chopping frames mid-transmission. Frame errors indicate frames ending with a non-integer number of bytes (alignment error), commonly seen alongside CRCs and collisions on degraded half-duplex links.',
          ],
          comparisonTable: {
            headers: ['Input Counter', 'Exact Trigger Threshold', 'Most Common Root Cause'],
            rows: [
              ['`runts`', 'Frame `< 64` bytes (with/without bad CRC)', 'Duplex mismatch, collisions, bad NIC'],
              ['`giants`', 'Frame `> 1518` B (`> 1522` B 802.1Q)', 'Jumbo frame MTU mismatch across switches/servers'],
              ['`CRC`', 'Computed `CRC-32` != trailing `FCS`', 'Bad cable/EMI, dirty fiber, >100 m run, duplex mismatch'],
              ['`frame`', 'Non-integer octet length + CRC error', 'Severe physical noise or collision fragment'],
            ],
          },
          keyTakeaways: [
            'Runts are `< 64` bytes; untagged giants are `> 1518` bytes (`> 1522` bytes with 802.1Q tags).',
            'Rising `CRC` errors indicate dirty optics, copper EMI/damage, over-length runs, or a duplex mismatch.',
            'Check `baby giants` (`1519`–`1600` B) on links adding `802.1Q` or double-tagged tunneling headers without raising MTU.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s4-l3',
          heading: 'Output Errors, Collisions, Late Collisions & Queues',
          summary: 'Distinguish normal half-duplex collisions from late collisions, output drops, and interface utilization issues.',
          content: [
            'Output counters describe frames leaving out of the interface. On a true half-duplex shared link, occasional collisions occurring inside the first `64` bytes (`512`-bit slot time) are normal `CSMA/CD` arbitration events that resolve automatically via random backoff. By contrast, a late collision occurs after the first `64` bytes have already been transmitted.',
            'A late collision almost never happens on a healthy full-duplex link; on the CCNA exam, incrementing `late collisions` on the half-duplex side (coupled with rising `CRC` and `runts` on the full-duplex side) is the classic signature of a duplex mismatch (or a half-duplex cable exceeding maximum propagation distance). Meanwhile, output drops mean healthy transmit links are congested and tail-dropping queued packets under burst load.',
          ],
          keyTakeaways: [
            'Normal collisions happen inside the first `64` bytes (`512`-bit slot time); late collisions occur after byte `64`.',
            'Rising `late collisions` on one end plus `CRC`/`runts` on the peer strongly diagnose a duplex mismatch.',
            'Output drops reflect egress bandwidth congestion or burst queueing rather than bad cabling.',
          ],
        },
      ],
      keyTakeaways: [
        'Mismatching `auto` against hardcoded `100/full` triggers half-duplex fallback and collapses throughput.',
        'Input counters isolate `< 64` B runts, `> 1518` B giants, and `CRC` corruption caused by cable, optic, or EMI faults.',
        'Late collisions (past `64` bytes) distinguish duplex mismatches and over-length cables from normal `CSMA/CD` or congestion drops.',
      ],
    },
    {
      id: 'ccna-cabling-interfaces-switching-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Follow a repeatable physical-to-CAM isolation workflow and diagnose five high-frequency cabling, PoE, MTU, and switching failure modes.',
      content: [
        'When users report slow links, flapping APs, or dead ports, checking status codes and error deltas systematically locates the fault in seconds rather than swapping cables blindly. This part provides an inspection workflow and connects five recurring failure modes back to Parts 1 through 4.',
      ],
      lessons: [
        {
          id: 'ccna-cabling-interfaces-switching-s5-l1',
          heading: 'Systematic Physical & Data-Link Isolation Workflow',
          summary: 'Chain show interfaces status, show power inline, show interfaces, and show mac address-table to isolate faults fast.',
          content: [
            'Start with `show interfaces status` to check link state, VLAN, duplex, speed, and transceiver type (`SFP-10G-SR` vs. `notconnect`). If an AP or phone fails to boot, run `show power inline` to check whether the port is denied due to chassis budget exhaustion or fault detection. Next, run `show interfaces <int>` on both ends of the link to compare speed/duplex settings and inspect `CRC`, `runts`, `giants`, and `late collisions`.',
            'Once Layer 1 is clean and counters stop incrementing, verify Layer 2 switching with `show mac address-table interface <int>`. Confirm that the endpoint’s Source MAC is learned inside the expected VLAN and appears on the right uplink trunk without flapping rapidly between two ports (which would indicate a Layer 2 loop or duplicate MAC).',
          ],
          keyTakeaways: [
            'Always compare `show interfaces` counters on both ends of a troubled link—symptoms differ across duplex mismatch sides.',
            'Use `show power inline` immediately when copper links show `notconnect` on powered APs or IP phones.',
            'Verify learned Source MACs and VLAN IDs with `show mac address-table` once Layer 1 is stable.',
          ],
        },
        {
          id: 'ccna-cabling-interfaces-switching-s5-l2',
          heading: 'Clearing Counters & Baseline Verification',
          summary: 'Use clear counters and timed re-checks to separate historical errors from active physical degradation.',
          content: [
            'Interface error counters accumulate across months of uptime, so an old `CRC` count left over from a past cable move can mislead troubleshooting. Run `clear counters <int>` (non-disruptive in Privileged EXEC), wait `60` seconds under normal traffic, and repeat `show interfaces <int>`. Zero new increments confirm a historical artifact; steadily climbing counters prove an active Layer 1 or duplex defect.',
            'When diagnosing fiber optics, pair counter checks with `show interfaces transceiver detail` (DOM optical power levels) and inspect ferrules for dust—dirty optical connectors are the leading cause of intermittent `CRC` bursts on `10GBASE-SR`/`LR` links.',
          ],
          keyTakeaways: [
            'Always clear interface counters and re-check delta rates before replacing cabling or optics.',
            'Remember `clear counters` resets CLI display counters only and never affects SNMP historical counters.',
            'Inspect optical power levels (`DOM`) and clean fiber ferrules whenever `CRC` errors climb sporadically.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Half/Full Duplex Mismatch Triggers Late Collisions & CRCs',
          triggerCondition: 'One end of a `100BASE-TX` copper link is hardcoded to `100/full` while the switch side remains set to `auto` (see Parts 1 & 4).',
          behavior: 'Parallel detection forces the `auto` switch port to `100/half`. The switch logs `late collisions` whenever the peer transmits past byte `64`, while the hardcoded full-duplex peer logs `CRC` and `runts`, dropping throughput to a trickle.',
          remediation: 'Configure both sides identically—preferably `speed auto` and `duplex auto`—then clear counters and verify zero new errors.',
          relatedProtocol: '802.3u Auto-Negotiation (Part 4)',
        },
        {
          title: 'Fiber Polarity Swap or SMF/MMF Transceiver Mismatch',
          triggerCondition: 'Tx/Rx optical strands are not crossed between peers, or a `10GBASE-SR` (`850` nm `MMF`) optic connects to a `10GBASE-LR` (`1310` nm `SMF`) optic (see Part 1).',
          behavior: 'Interface stays permanently `down/down` (`notconnect`) with zero received light or massive `CRC` errors if wavelength/core diameter mismatches cause attenuation and modal noise.',
          remediation: 'Verify matching optic PIDs (`show inventory`) and fiber types (`OM3`/`OM4` vs. `OS2`), clean ferrules, and swap the `Tx`/`Rx` polarity tab on one `LC` connector.',
          relatedProtocol: 'Optical Media / SFP (Part 1)',
        },
        {
          title: 'PoE Power Budget Exhaustion Denies New APs or Phones',
          triggerCondition: 'Adding high-draw `802.3bt` Wi-Fi 6E APs pushes total requested switch watts past the installed power supply capacity (see Part 2).',
          behavior: 'Existing ports remain powered while new `PD` ports stay `off`/`power-denied` in `show power inline`, leaving APs dead and switch ports reading `notconnect`.',
          remediation: 'Enable `CDP`/`LLDP` fine negotiation so over-reserved class watts are freed, install a higher-wattage or secondary PSU, or apply `power inline static` limits where supported.',
          relatedProtocol: 'IEEE 802.3af/at/bt PoE (Part 2)',
        },
        {
          title: 'Giant Frame Drops from Jumbo MTU Mismatch',
          triggerCondition: 'A storage server or core trunk sends `9000`-byte jumbo frames (or double-tagged frames `> 1522` B) into an access switch configured for default `1500`-byte MTU (see Parts 3 & 4).',
          behavior: 'Small pings (`64`–`1500` B) succeed completely, while large file transfers stall and `show interfaces` increments `giants` and `input errors`.',
          remediation: 'Align `system mtu` (and L3 interface `ip mtu`) uniformly across every hop carrying jumbo or extra-tagged traffic.',
          relatedProtocol: 'IEEE 802.3 MTU / FCS (Parts 3 & 4)',
        },
        {
          title: 'Unnecessary Flooding from CAM Exhaustion or Short Aging',
          triggerCondition: 'An attack floods randomized Source MACs to fill switch `CAM`, or a `300`-second `CAM` aging timer expires silently before a router’s `4`-hour ARP timer (see Part 3).',
          behavior: 'New legitimate MACs cannot be learned (or aged-out unicast hosts disappear), forcing the switch to flood frames like a hub across every port in the VLAN and elevating CPU/bandwidth load.',
          remediation: 'Deploy port security / dynamic ARP controls against MAC flooding, and understand that asymmetric one-way silent devices generate occasional unknown unicast flooding until they speak.',
          relatedProtocol: 'CAM Table Switching (Part 3)',
        },
      ],
      keyTakeaways: [
        'Use `show interfaces status`, `show interfaces`, `show power inline`, and `show mac address-table` together to isolate L1/L2 faults cleanly.',
        'Clear counters before testing changes so stale historical CRCs do not obscure healthy links.',
        'Duplex mismatches, mismatched optics, exhausted PoE budgets, jumbo MTU mismatches, and `CAM` aging explain most campus access tickets.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-phys-show-interfaces',
      title: 'Inspect Speed, Duplex & Detailed Error Counters',
      mode: 'Privileged EXEC',
      syntax: 'show interfaces <interface>',
      purpose:
        'Examine Layer 1/2 status, hardware BIA MAC, negotiated speed/duplex, input errors (runts, giants, CRC, frame), and output errors (collisions, late collisions).',
      exampleConfig: 'SW1# show interfaces GigabitEthernet1/0/12',
      sampleOutput: `GigabitEthernet1/0/12 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 001a.2b3c.4d5e (bia 001a.2b3c.4d5e)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
     124588 packets input, 18940122 bytes, 0 no buffer
     142 runts, 0 giants, 0 throttles
     318 input errors, 289 CRC, 29 frame, 0 overrun, 0 ignored
     98410 packets output, 0 underruns, 0 output errors
     412 collisions, 0 interface resets
     198 late collisions, 0 deferred`,
      annotations: [
        { token: 'Half-duplex, 100Mb/s', explanation: 'Warning sign on modern switch links—commonly indicates auto-negotiation facing hardcoded `100/full`.' },
        { token: '142 runts', explanation: 'Frames shorter than `64` bytes (minimum IEEE 802.3 size).' },
        { token: '289 CRC', explanation: 'Frames arriving with invalid trailing `4`-byte `FCS` checksum.' },
        { token: '198 late collisions', explanation: 'Collisions occurring after byte `64`; textbook duplex mismatch indicator.' },
      ],
    },
    {
      id: 'cmd-ccna-phys-show-int-status',
      title: 'Summarize Switch Port State, VLAN, Duplex & Media Type',
      mode: 'Privileged EXEC',
      syntax: 'show interfaces status',
      purpose:
        'Scan every switch port at a glance for `connected`/`notconnect`/`err-disabled` status, VLAN assignment, `a-full`/`half` duplex, speed, and optic type.',
      exampleConfig: 'SW1# show interfaces status',
      sampleOutput: `Port      Name               Status       Vlan       Duplex  Speed Type
Gi1/0/1   AP-Floor2-East     connected    20         a-full a-1000 10/100/1000BaseTX
Gi1/0/12  Legacy-Srv         connected    10         half    100   10/100/1000BaseTX
Gi1/0/18                     notconnect   1          auto   auto   10/100/1000BaseTX
Gi1/0/20  Lab-Port           err-disabled 10         auto   auto   10/100/1000BaseTX
Te1/1/1   Uplink-CORE1       connected    trunk      full   10G    SFP-10GBase-SR`,
      annotations: [
        { token: 'a-full a-1000', explanation: 'Leading `a-` denotes auto-negotiated full duplex and `1000` Mbps.' },
        { token: 'err-disabled', explanation: 'Port disabled automatically by a guard feature (inspect `show interfaces status err-disabled`).' },
        { token: 'SFP-10GBase-SR', explanation: 'Confirms a 10G multimode short-reach transceiver is installed in `Te1/1/1`.' },
      ],
    },
    {
      id: 'cmd-ccna-phys-show-mac-table',
      title: 'Inspect Dynamic & Static CAM Table Entries',
      mode: 'Privileged EXEC',
      syntax: 'show mac address-table [dynamic | vlan <id> | interface <int>]',
      purpose:
        'Verify which Source MAC addresses have been learned per VLAN and egress port, or diagnose missing/flapping endpoints.',
      exampleConfig: 'SW1# show mac address-table dynamic',
      sampleOutput: `          Mac Address Table
-------------------------------------------
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  10    0050.56aa.1122    DYNAMIC     Gi1/0/12
  20    a49b.cd11.2233    DYNAMIC     Gi1/0/1
  10    001c.0e87.7800    DYNAMIC     Te1/1/1
Total Mac Addresses for this criterion: 3`,
      annotations: [
        { token: 'Vlan 10', explanation: 'Each VLAN tracks MAC ownership independently.' },
        { token: 'DYNAMIC', explanation: 'Learned from ingress Source MAC with default `300`-second aging timer.' },
        { token: 'Te1/1/1', explanation: 'MAC reachable out the uplink trunk toward CORE1 and the default gateway.' },
      ],
    },
    {
      id: 'cmd-ccna-phys-show-power-inline',
      title: 'Audit PoE Chassis Budget & Per-Port Delivery',
      mode: 'Privileged EXEC',
      syntax: 'show power inline [<interface>]',
      purpose:
        'Check total available vs. used chassis PoE watts, IEEE class detected per port, actual wattage allocated, and powered/denied device types.',
      exampleConfig: 'SW1# show power inline',
      sampleOutput: `Available:435.0(w)  Used:68.4(w)  Remaining:366.6(w)

Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Gi1/0/1   auto   on         53.0    AIR-C9136I-B        6     90.0
Gi1/0/2   auto   on         15.4    IP Phone 8841       3     15.4
Gi1/0/3   auto   off        0.0     n/a                 n/a   30.0`,
      annotations: [
        { token: 'Available:435.0(w)', explanation: 'Total PoE wattage budget supplied by chassis PSUs after switch overhead.' },
        { token: '53.0 / Class 6', explanation: 'Four-pair `802.3bt` Type 3/4 Wi-Fi 6E AP actively drawing `53.0` W (max port limit `90.0` W).' },
        { token: 'auto / on', explanation: 'Port enabled for PoE detection and currently supplying DC power.' },
      ],
    },
    {
      id: 'cmd-ccna-phys-speed-duplex',
      title: 'Configure Speed, Duplex & Auto-MDIX',
      mode: 'Interface Config',
      syntax: 'speed {10 | 100 | 1000 | auto} / duplex {auto | full | half} / mdix auto',
      purpose:
        'Restore clean auto-negotiation on copper links or deliberately match hardcoded legacy peer settings on both ends.',
      exampleConfig: `SW1(config)# interface GigabitEthernet1/0/12
SW1(config-if)# description Legacy-Srv
SW1(config-if)# speed auto
SW1(config-if)# duplex auto
SW1(config-if)# mdix auto
SW1(config-if)# end`,
      sampleOutput: `SW1# show interfaces status | include Gi1/0/12
Gi1/0/12  Legacy-Srv         connected    10         a-full a-1000 10/100/1000BaseTX`,
      annotations: [
        { token: 'speed auto / duplex auto', explanation: 'Cisco best practice restoring `FLP` negotiation so both ends agree cleanly.' },
        { token: 'mdix auto', explanation: 'Enables automatic crossover compensation (active only when speed/duplex use `auto`).' },
        { token: 'a-full a-1000', explanation: 'Confirms healthy negotiated full-duplex Gigabit link after peer matches `auto`.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-network-architectures',
      targetTitle: 'Network Devices, Topologies, Models & TCP/UDP',
      relationship: 'transports',
      explanation:
        'Physical copper/fiber media, PoE power, and IEEE 802.3 framing provide the Layer 1–2 substrate that transports Ethernet II, ARP, IP, and TCP/UDP segments.',
      examScenario:
        'Before troubleshooting ARP timeouts or slow TCP transfers, verify `up/up` physical status, zero climbing `CRC`/`late collisions`, and PoE power state.',
    },
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs, 802.1Q Trunking & Inter-VLAN Routing',
      relationship: 'interacts-with',
      explanation:
        'Adding a `4`-byte `802.1Q` tag shifts the untagged `1518`-byte frame ceiling to `1522` bytes and partitions `CAM` table learning independently per VLAN.',
      examScenario:
        'A switch receiving `1522`-byte tagged frames on a legacy untagged-only interface logs baby giant errors unless `802.1Q` tagging is configured properly.',
    },
    {
      targetTopicId: 'ccna-cdp-lldp-etherchannel',
      targetTitle: 'CDP, LLDP & EtherChannel (LACP/PAgP)',
      relationship: 'depends-on',
      explanation:
        '`CDP` and `LLDP` fine-tune `PoE` wattage allocation per port, while EtherChannel bundles require identical speed, duplex, and media matching across all member links.',
      examScenario:
        'A PoE AP loses high-power radio chains if `LLDP` is disabled on a third-party switch, and an EtherChannel member stays suspended if speed/duplex mismatches.',
    },
    {
      targetTopicId: 'ccna-rstp-spanning-tree',
      targetTitle: 'Spanning Tree Protocol (PVST+ / RSTP)',
      relationship: 'secures',
      explanation:
        'Because switches flood unknown unicast and broadcast frames endlessly in redundant topologies, `RSTP` blocks alternate Layer 2 paths to prevent broadcast storms and `CAM` flapping.',
      examScenario:
        'If a switch learns the same Source MAC oscillating between two access ports, suspect a bypassed loop alongside missing `RSTP` or BPDU Guard.',
    },
  ],
  labGuide: {
    title: 'Validating Cabling, PoE Budgets, CAM Switching & Duplex Error Recovery',
    estimatedMinutes: 30,
    difficulty: 'Foundational',
    topologyPresetId: 'ccna-access-switching',
    objectives: [
      'Inspect interface media types, negotiated speed/duplex, and PoE wattage allocations.',
      'Trace MAC learning, aging, flooding, and unicast forwarding inside the switch CAM table.',
      'Induce and remediate a half/full duplex mismatch by diagnosing late collisions, runts, and CRC counters.',
    ],
    devices: [
      {
        name: 'CORE-SW1',
        role: 'Distribution Fiber Switch',
        platform: 'Cisco IOS-XE Catalyst 9500',
        interfaces: ['Te1/1/1 (10GBASE-SR to ACCESS-SW1)'],
      },
      {
        name: 'ACCESS-SW1',
        role: 'PoE+ Access Switch',
        platform: 'Cisco IOS-XE Catalyst 9300-48P',
        interfaces: ['Gi1/0/1 (AP1)', 'Gi1/0/12 (PC1)', 'Gi1/0/13 (PC2)', 'Te1/1/1 (uplink)'],
      },
      {
        name: 'PC1 / PC2',
        role: 'Test Endpoints',
        platform: 'Linux Clients',
        interfaces: ['eth0 (10.10.10.11/24, 10.10.10.12/24)'],
      },
      {
        name: 'AP1',
        role: 'Lightweight Access Point (PD)',
        platform: 'Cisco Catalyst 9136I',
        interfaces: ['mGig0 (802.3bt PoE)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Baseline Status, Optics & PoE Budget',
        instruction:
          'Verify link status, transceiver type on `Te1/1/1`, and PoE power allocation for AP1 on `Gi1/0/1`.',
        cliHint: 'show interfaces status / show power inline',
        verificationCommand: 'show power inline',
        expectedResult:
          'Available vs. Used watts display cleanly, AP1 shows `on` with Class `6`, and `Te1/1/1` reports `SFP-10GBase-SR`.',
      },
      {
        stepNumber: 2,
        title: 'Verify CAM Table Learning & Unicast Filtering',
        instruction:
          'Clear dynamic MAC entries on ACCESS-SW1, ping PC2 from PC1, and confirm both Source MACs populate the CAM table.',
        cliHint: 'clear mac address-table dynamic',
        verificationCommand: 'show mac address-table dynamic',
        expectedResult:
          'Both PC1 (`Gi1/0/12`) and PC2 (`Gi1/0/13`) appear as `DYNAMIC` entries in VLAN `10`; subsequent unicast pings forward directly with zero flooding.',
      },
      {
        stepNumber: 3,
        title: 'Reproduce & Diagnose Duplex Mismatch',
        instruction:
          'Set `speed 100` and `duplex half` on ACCESS-SW1 `Gi1/0/12` while PC1 stays hardcoded `100/full`, clear counters, and push a large file transfer.',
        cliHint: 'clear counters Gi1/0/12',
        verificationCommand: 'show interfaces GigabitEthernet1/0/12',
        expectedResult:
          'Throughput drops sharply while ACCESS-SW1 logs climbing `late collisions` and PC1 reports rising `CRC`/`frame` errors.',
      },
      {
        stepNumber: 4,
        title: 'Restore Auto-Negotiation & Confirm Clean Delta',
        instruction:
          'Return both ACCESS-SW1 `Gi1/0/12` and PC1 to auto-negotiation, clear counters, repeat the transfer, and verify counters.',
        cliHint: 'speed auto / duplex auto / mdix auto',
        verificationCommand: 'show interfaces status | include Gi1/0/12',
        expectedResult:
          '`Gi1/0/12` shows `a-full a-1000` with zero new `CRC`, `runts`, or `late collisions` after 60 seconds.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'Fiber trunk `Te1/1/1` between CORE-SW1 and ACCESS-SW1 shows `notconnect` (`down/down`) right after patch installation.',
        rootCause: '`Tx`/`Rx` optical fibers are straight-through instead of crossed, or one side installed an `LR` optic facing an `SR` optic.',
        fix: 'Confirm matching optics via `show inventory`, clean connectors, and flip `Tx`/`Rx` polarity on one `LC` patch tab.',
      },
      {
        symptom: 'Three newly installed Wi-Fi 6E APs fail to power on while older IP phones continue working normally.',
        rootCause: 'Total chassis PoE wattage budget is exhausted, placing new ports into `power-denied` state.',
        fix: 'Enable `CDP`/`LLDP` fine negotiation to reclaim reserved watts, or upgrade/add a redundant PoE power supply.',
      },
      {
        symptom: 'Small pings pass to a backup server, yet multi-megabyte backups stall and `giants` increment on the access switch.',
        rootCause: 'The server sends `9000`-byte jumbo frames into a switch still capped at `1500`-byte MTU (`1518` B untagged).',
        fix: 'Increase `system mtu` consistently across every switch hop in the path, or revert the server NIC to `1500` MTU.',
      },
    ],
  },
};
