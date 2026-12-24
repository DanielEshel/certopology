import type { Topic } from '@/types/curriculum';

export const ccnaWirelessFundamentalsTopic: Topic = {
  id: 'ccna-wireless-fundamentals',
  certId: 'ccna-200-301',
  domainId: 'ccna-d1',
  blueprintCode: '1.5',
  title: 'Wireless RF Principles, Channels, SSID & Wi-Fi Standards',
  subtitle: 'RF Propagation, dBm/mW Math, 2.4/5/6 GHz Channels, CSMA/CA, 802.11 MAC Header, Wi-Fi 6 & Security Overview',
  summary:
    'Master Cisco CCNA 200-301 (v1.1 objective 1.11) wireless fundamentals: RF wave physics and attenuation behaviors, dBm/mW power math with the rule of 10s and 3s, 2.4 GHz non-overlapping channels, 5 GHz UNII bands with bonding and DFS, 6 GHz Wi-Fi 6E, BSS/ESS/IBSS topologies, CSMA/CA with RTS/CTS, the IEEE 802.11 MAC frame header, 802.11a/b/g/n/ac/ax evolution, and an overview of WPA2/WPA3 security.',
  difficulty: 'Intermediate',
  estimatedMinutes: 55,
  protocolTags: ['Wireless', 'Fundamentals', 'Security', 'Troubleshooting'],
  rfcReferences: ['IEEE 802.11-2020', 'IEEE 802.11ax', 'RFC 5415', 'RFC 8110'],
  officialDocs: [
    {
      title: 'Channel Deployment Best Practices for 2.4 GHz and 5 GHz Wireless LANs',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/wireless/technology/channel/deployment/guide/Channel.html',
      note: 'Covers non-overlapping 2.4 GHz channel plans, 5 GHz UNII bands, DFS, and channel bonding trade-offs.',
    },
    {
      title: 'Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/17-9/config-guide/b_wl_17_9_cg.html',
      note: 'Authoritative CLI reference for AP radio summaries, channel status, WLAN profiles, and client diagnostics.',
    },
    {
      title: 'Wi-Fi 6 and Wi-Fi 6E (802.11ax) Technical White Paper',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/nb-06-wi-fi-6-white-paper-cte-en.html',
      note: 'Explains OFDMA resource units, DL/UL MU-MIMO, BSS coloring, TWT, and 6 GHz PSC discovery.',
    },
    {
      title: 'RFC 5415 — Control and Provisioning of Wireless Access Points (CAPWAP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5415',
      note: 'Defines split-MAC control and data tunneling between lightweight APs and wireless controllers.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Covers wireless principles: non-overlapping channels, SSID, RF, and encryption (objective 1.11).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Lightweight Access Point (Catalyst 9120 / 9130AX)',
      roleInDomain: 'Terminates IEEE 802.11 RF links with clients, performs real-time radio sensing, and bridges frames into CAPWAP.',
      protocolExchange: 'Transmits beacons, probe responses, and data frames on assigned 2.4/5/6 GHz channels; tunnels client traffic to the WLC via CAPWAP (`UDP 5246/5247`).',
      failureImpact: 'Misconfigured channel width or excessive transmit power degrades neighboring cells through co-channel interference and sticky client behavior.',
    },
    {
      equipmentType: 'Wireless LAN Controller (Catalyst 9800)',
      roleInDomain: 'Centralizes radio resource management (RRM), channel assignment, transmit power control, WLAN/SSID policy, and client roaming.',
      protocolExchange: 'Collects neighbor RF reports over CAPWAP control (`UDP 5246`) and pushes dynamic channel and Tx power updates to managed APs.',
      failureImpact: 'Without healthy RRM or country-code alignment, APs can transmit on non-compliant channels or remain stuck on congested spectrum.',
    },
    {
      equipmentType: 'PoE+ Access Switch (Catalyst 9200 / 9300)',
      roleInDomain: 'Provides IEEE 802.3at/bt PoE power and wired uplink connectivity between lightweight APs and the campus distribution layer.',
      protocolExchange: 'Negotiates power budget via CDP/LLDP and carries AP management and CAPWAP-encapsulated traffic toward the WLC.',
      failureImpact: 'Insufficient PoE budget forces Wi-Fi 6 APs to drop radio chains, disable the 6 GHz radio, or fall back to reduced transmit power.',
    },
    {
      equipmentType: 'Wireless Client Station (Laptop / Smartphone / IoT)',
      roleInDomain: 'Contends for shared half-duplex RF airtime using CSMA/CA, tracks RSSI/SNR, and initiates roaming decisions between BSSIDs.',
      protocolExchange: 'Scans beacon frames or sends probe requests, negotiates PHY capabilities in association frames, and contends with backoff/RTS-CTS.',
      failureImpact: 'Weak client transmit power compared to the AP creates asymmetric links where the client hears beacons clearly but its uplinks drop.',
    },
  ],
  prerequisites: ['ccna-network-architectures', 'ccna-cabling-interfaces-switching'],
  relatedTopicIds: [
    'ccna-cisco-wireless-wlc',
    'ccna-layer2-wireless-security',
    'ccna-vlans-trunking',
    'ccna-network-architectures',
  ],
  sections: [
    {
      id: 'ccna-wireless-fundamentals-s1',
      heading: 'RF Physics, Attenuation & Signal Measurement',
      summary:
        'Understand electromagnetic wave properties, how physical obstacles alter RF energy, and how dBm, mW, RSSI, and SNR quantify link quality.',
      content: [
        'Wireless networking replaces shielded copper or fiber with an unbounded radio frequency (RF) medium shared by every transmitter in range. This part establishes wave fundamentals, explains how walls and furniture attenuate or distort signals, and introduces the logarithmic decibel math used to read wireless telemetry on Cisco access points and controllers.',
      ],
      equipmentDiagram: {
        id: 'ccna-wifi-rf-topology',
        title: 'Enterprise Campus Wireless RF & Split-MAC Path',
        caption: 'Clients share a half-duplex RF cell on a single channel with a lightweight AP, which forwards frames over wired PoE+ switching into CAPWAP toward the Catalyst 9800 WLC.',
        nodes: [
          { id: 'sta', label: 'Wireless Client', role: '802.11ax STA (CSMA/CA)', x: 80, y: 130, tone: 'cyan' },
          { id: 'ap', label: 'Catalyst 9130AX AP', role: 'RF Cell (BSSID / Channel)', x: 250, y: 130, tone: 'blue' },
          { id: 'sw', label: 'Access Switch', role: 'PoE+ / VLAN 100 Mgmt', x: 420, y: 130, tone: 'emerald' },
          { id: 'wlc', label: 'Catalyst 9800 WLC', role: 'CAPWAP / RRM / WLANs', x: 590, y: 60, tone: 'violet' },
          { id: 'aaa', label: 'RADIUS & DHCP', role: '802.1X Auth / IP Pool', x: 590, y: 200, tone: 'amber' },
        ],
        links: [
          { fromId: 'sta', toId: 'ap', label: 'RF Link (2.4/5/6 GHz)', protocol: 'IEEE 802.11', bidirectional: true },
          { fromId: 'ap', toId: 'sw', label: 'Wired Uplink + PoE+', protocol: '802.3at / 802.1Q', bidirectional: true },
          { fromId: 'sw', toId: 'wlc', label: 'CAPWAP Tunnel', protocol: 'UDP 5246/5247', bidirectional: true },
          { fromId: 'wlc', toId: 'aaa', label: 'Auth & Leases', protocol: 'RADIUS / DHCP', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-wireless-fundamentals-s1-l1',
          heading: 'Electromagnetic Waves, Frequency, Wavelength & Phase',
          summary: 'Relate wave frequency, wavelength, amplitude, and phase to indoor range and throughput.',
          content: [
            'Wi-Fi transmitters modulate alternating current onto an antenna to radiate electromagnetic waves that travel near the speed of light. Four properties describe every RF wave: amplitude (signal strength or power), frequency (cycles per second in Hz, GHz for Wi-Fi), wavelength (physical distance of one full cycle), and phase (timing offset between two waves of the same frequency).',
            'Frequency and wavelength are inversely proportional: a `2.4 GHz` wave has a wavelength of roughly `12.5 cm`, whereas a `5 GHz` wave is about `6 cm` and a `6 GHz` wave is about `5 cm`. Because longer waves lose less energy per wall and over free space, `2.4 GHz` provides greater range per milliwatt than `5 GHz` or `6 GHz` at identical transmit power.',
            'Receivers also compare the phase alignment of multiple arriving copies of a signal. In-phase waves add together constructively (increasing amplitude), whereas waves arriving `180` degrees out of phase cancel destructively, causing localized dead spots even close to an access point.',
          ],
          comparisonTable: {
            headers: ['Property', 'Unit', 'Wi-Fi Meaning', 'Practical Impact'],
            rows: [
              ['Frequency', 'GHz (`2.4`, `5`, `6`)', 'Oscillations per second', 'Higher frequency yields more spectrum but shorter reach'],
              ['Wavelength', 'cm (`~12.5`, `~6`, `~5`)', 'Length of one cycle', 'Longer waves attenuate less through typical drywall'],
              ['Amplitude', 'mW / dBm', 'Peak energy of the wave', 'Higher amplitude improves range and SNR margin'],
              ['Phase', 'Degrees (`0°`–`360°`)', 'Relative wave alignment', 'Out-of-phase multipath causes destructive fading'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Plan Coverage for 5 GHz and 6 GHz First',
            body: 'Because `2.4 GHz` waves travel farther than `5 GHz` or `6 GHz` waves, designing AP spacing around `2.4 GHz` leaves coverage holes on the faster bands. Design cell edges for `5 GHz` (or `6 GHz`) and disable or reduce power on redundant `2.4 GHz` radios.',
          },
          keyTakeaways: [
            'Frequency and wavelength are inversely related; `2.4 GHz` propagates farther indoors than `5 GHz` or `6 GHz`.',
            'Amplitude represents transmit or receive power; phase tracks timing alignment between waves.',
            'Constructive phase addition strengthens signals, while `180`-degree out-of-phase arrival cancels signal energy.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s1-l2',
          heading: 'RF Behaviors: Absorption, Reflection, Refraction, Scattering & Diffraction',
          summary: 'Identify how building materials and obstacles attenuate, bend, scatter, or bounce radio waves.',
          content: [
            'Unlike Ethernet frames guided inside copper pairs, indoor RF waves strike drywall, concrete, glass, metal, water, and people. Free-space path loss (FSPL) naturally weakens a wave as it spreads across distance, and physical obstacles introduce five distinct behaviors that alter signal strength and reliability.',
            'When reflected copies of the same transmission travel different path lengths and arrive at slightly different times, the receiver experiences multipath. Legacy `802.11a/b/g` radios struggled with multipath intersymbol interference, whereas modern `802.11n/ac/ax` radios exploit multipath deliberately through multiple-input multiple-output (MIMO) antennas (Part 4).',
          ],
          comparisonTable: {
            headers: ['RF Behavior', 'Mechanism', 'Typical Material', 'Effect on Signal'],
            rows: [
              ['Absorption', 'Energy converts to heat inside material', 'Drywall, brick, concrete, human bodies', 'Reduces amplitude (attenuation) without changing direction'],
              ['Reflection', 'Wave bounces off a smooth surface larger than wavelength', 'Metal doors, steel racks, wire mesh, mirror glass', 'Creates multipath echoes and localized phase cancellation'],
              ['Refraction', 'Wave bends when changing medium density', 'Thick tinted glass, water vapor, thermal air layers', 'Alters beam direction and introduces slight attenuation'],
              ['Scattering', 'Wave splits into many weak angles off rough surfaces', 'Cinder block, chain-link fences, foliage, acoustic tile', 'Disperses energy and lowers usable amplitude'],
              ['Diffraction', 'Wave bends around a sharp edge into a shadow zone', 'Building corners, pillars, hilltop ridges', 'Allows partial coverage behind obstructions with edge loss'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Distinguish Scattering From Diffraction',
            body: 'Exams often pair scattering with rough or uneven surfaces (like foliage or textured brick) that disperse energy in many directions, while diffraction refers specifically to waves bending around a sharp edge or corner into a shadow area behind an obstacle.',
          },
          keyTakeaways: [
            'Absorption turns RF energy into heat; concrete, elevator shafts, and water-dense human bodies absorb heavily.',
            'Reflection off metal surfaces creates multipath—harmful to legacy radios but useful for MIMO systems.',
            'Refraction bends waves through denser media, scattering breaks waves off rough surfaces, and diffraction bends around sharp edges.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s1-l3',
          heading: 'RF Power Math (dBm, mW), Rule of 10s & 3s, RSSI & SNR',
          summary: 'Convert between milliwatts and dBm using mental math and interpret RSSI, noise floor, and SNR targets.',
          content: [
            'RF power spans orders of magnitude—from `100 mW` transmitted by an access point down to `0.0000001 mW` arriving at a distant receiver. Rather than tracking long decimals, wireless engineers use `dBm`, a logarithmic scale referenced to `1 mW` (`0 dBm = 1 mW`). Relative gains or losses from cables, connectors, and antennas are measured in `dB` or `dBi` (isotropic antenna gain).',
            'Four facts govern the Rule of 10s and 3s: adding `3 dB` doubles milliwatts, subtracting `3 dB` halves milliwatts, adding `10 dB` multiplies milliwatts by `10`, and subtracting `10 dB` divides milliwatts by `10`. Effective Isotropic Radiated Power (EIRP) equals transmitter output (`dBm`) minus cable loss (`dB`) plus antenna gain (`dBi`), and must obey local regulatory caps.',
            'Receivers report signal strength as Received Signal Strength Indicator (RSSI), expressed in negative `dBm` on Cisco devices. Signal-to-Noise Ratio (SNR) measures the margin in `dB` between the desired RSSI and the background noise floor (`SNR = RSSI - Noise Floor`). For example, `-65 dBm` RSSI over a `-92 dBm` noise floor gives `27 dB` SNR.',
          ],
          comparisonTable: {
            headers: ['Rule Step', 'Power in dBm', 'Equivalent Power in mW', 'Link Target Example'],
            rows: [
              ['Baseline reference', '`0 dBm`', '`1 mW`', 'Reference point for all `dBm` math'],
              ['`+3 dB` (double)', '`+3 dBm`', '`2 mW`', 'Doubling power gives only `+3 dB` gain'],
              ['`+10 dB` (×10)', '`+10 dBm`', '`10 mW`', 'Common low-power indoor AP radio setting'],
              ['`+13 dB` (`+10 + 3`)', '`+13 dBm`', '`20 mW`', 'Matches typical IoT/client radio output'],
              ['`+20 dB` (`+10 + 10`)', '`+20 dBm`', '`100 mW`', 'Common max indoor `2.4 GHz` EIRP baseline'],
              ['`-3 dB` (half)', '`-3 dBm`', '`0.5 mW`', 'Typical loss across one short jumper/connector'],
            ],
          },
          sequence: [
            {
              label: 'Compute Target Change in dB',
              detail: 'Subtract the starting `dBm` value from the target `dBm` (for example, `0 dBm` to `17 dBm` is `+17 dB`).',
            },
            {
              label: 'Factor Into 10s and 3s',
              detail: 'Express `+17 dB` using multiples of `10` and `3`: `+10 + 10 - 3 = +17 dB` (avoid fractional logarithms).',
            },
            {
              label: 'Apply Multiplication / Division',
              detail: 'Starting from `1 mW`, multiply by `10` (`10 mW`), multiply by `10` (`100 mW`), and divide by `2` to get `50 mW`.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Typical Enterprise RSSI and SNR Design Floors',
            body: 'Cisco enterprise designs target at least `-67 dBm` RSSI and `25 dB` SNR for voice/video workloads, and `-70 dBm` RSSI with `20 dB` SNR for general data. High RSSI alone fails if local microwave or radar noise pushes the noise floor up and collapses SNR.',
          },
          keyTakeaways: [
            '`0 dBm` equals `1 mW`; `+3 dB` doubles power, `-3 dB` halves it, `+10 dB` multiplies by `10`, and `-10 dB` divides by `10`.',
            'EIRP equals Tx power (`dBm`) minus cable loss (`dB`) plus antenna gain (`dBi`).',
            'SNR (`RSSI - Noise Floor`) determines achievable modulation rate; `-67 dBm` / `25 dB` SNR is the standard voice target.',
          ],
        },
      ],
      keyTakeaways: [
        'Lower frequencies (`2.4 GHz`) have longer wavelengths and penetrate indoor barriers better than `5 GHz` or `6 GHz`.',
        'Physical obstacles trigger absorption, reflection, refraction, scattering, and diffraction; metal reflections drive multipath.',
        'Mental RF math uses the Rule of 10s and 3s anchored at `0 dBm = 1 mW`.',
        'Always evaluate RSSI alongside noise floor (SNR) rather than relying on signal bars alone.',
      ],
    },
    {
      id: 'ccna-wireless-fundamentals-s2',
      heading: 'RF Spectrum, Channels & Bonding (2.4, 5 & 6 GHz)',
      summary:
        'Plan non-overlapping channel layouts across 2.4 GHz, 5 GHz UNII bands with DFS and bonding, and 6 GHz Wi-Fi 6E.',
      content: [
        'Wi-Fi operates inside license-exempt RF bands divided into fixed channels. Because adjacent APs on overlapping channels collide and corrupt one another’s airtime, selecting non-overlapping channels and appropriate channel widths is fundamental to campus capacity. This part covers `2.4 GHz`, `5 GHz`, and `6 GHz`.',
      ],
      lessons: [
        {
          id: 'ccna-wireless-fundamentals-s2-l1',
          heading: '2.4 GHz Band & Non-Overlapping Channels (1, 6, 11)',
          summary: 'Explain why 2.4 GHz channels overlap and why enterprise designs standardize on 1, 6, and 11.',
          content: [
            'The `2.4 GHz` Industrial, Scientific, and Medical (ISM) band spans roughly `2.400–2.4835 GHz` in North America (`11` channels allowed by the FCC; `13` in ETSI Europe; `14` in Japan for `802.11b` only). Center frequencies are spaced only `5 MHz` apart, yet each `802.11b` DSSS channel occupies `22 MHz` of spectrum (and OFDM `802.11g/n/ax` occupies `20 MHz`).',
            'Because a `22 MHz` mask is wider than the `5 MHz` channel spacing, neighboring channels overlap heavily. In North America, only channels `1` (`2412 MHz`), `6` (`2437 MHz`), and `11` (`2462 MHz`) have `25 MHz` separation between centers and zero spectral overlap—giving at most three non-overlapping cells.',
            'Assigning an AP to channel `3` or `8` creates adjacent-channel interference (ACI), where stations cannot cleanly decode each other’s preambles and suffer corrupted collisions. By contrast, two APs sharing channel `6` experience co-channel interference (CCI): they politely take turns under CSMA/CA (Part 3), preserving frame integrity while sharing total airtime.',
          ],
          comparisonTable: {
            headers: ['Channel', 'Center Frequency', '22 MHz Spectral Span (approx.)', 'Non-Overlapping Set (FCC)'],
            rows: [
              ['Channel `1`', '`2412 MHz`', '`2401–2423 MHz`', 'Yes (pair with `6` and `11`)'],
              ['Channel `3`', '`2422 MHz`', '`2411–2433 MHz`', 'No (overlaps both `1` and `6`)'],
              ['Channel `6`', '`2437 MHz`', '`2426–2448 MHz`', 'Yes (pair with `1` and `11`)'],
              ['Channel `11`', '`2462 MHz`', '`2451–2473 MHz`', 'Yes (pair with `1` and `6`)'],
              ['Channel `13` (ETSI only)', '`2472 MHz`', '`2461–2483 MHz`', 'ETSI four-channel note: `1, 5, 9, 13` (OFDM `20 MHz`)'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'CCI Is Polite Sharing; ACI Is Uncoordinated Noise',
            body: 'Never introduce intermediate channels like `2`, `4`, or `8` to avoid sharing channel `1`, `6`, or `11`. Overlapping ACI causes colliding transmissions that corrupt frames directly, whereas APs on identical channels (`1`/`6`/`11`) defer cleanly via CSMA/CA.',
          },
          keyTakeaways: [
            'Center frequencies in `2.4 GHz` are spaced `5 MHz` apart while channels consume `20–22 MHz` of width.',
            'Standard non-overlapping `2.4 GHz` channel plan in North America is `1`, `6`, and `11`.',
            'Channel bonding (`40 MHz`) is strongly avoided in `2.4 GHz` because it leaves only one usable non-overlapping channel.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s2-l2',
          heading: '5 GHz UNII Bands, Channel Bonding (20/40/80 MHz) & DFS',
          summary: 'Map the four 5 GHz UNII sub-bands, Dynamic Frequency Selection radar rules, and channel bonding trade-offs.',
          content: [
            'The `5 GHz` spectrum solves `2.4 GHz` crowding by offering up to `25` non-overlapping `20 MHz` channels spaced exactly `20 MHz` apart across four Unlicensed National Information Infrastructure (UNII) sub-bands: UNII-1 (`36–48`), UNII-2 (`52–64`), UNII-2 Extended (`100–144`), and UNII-3 (`149–165`). Regulatory domains differ on whether all `144` or `165` channels are permitted.',
            'UNII-2 and UNII-2 Extended overlap weather and military radar systems, so APs must enforce Dynamic Frequency Selection (DFS) and Transmit Power Control (TPC). Before transmitting on a DFS channel, an AP performs a Channel Availability Check (CAC, typically `60` seconds); if radar pulses appear later, the AP stops transmitting and evacuates to another channel immediately.',
            'Channel bonding (`802.11n/ac/ax`) merges adjacent `20 MHz` channels into `40 MHz`, `80 MHz`, or `160 MHz` channels to double peak PHY throughput per step. However, each doubling halves the number of non-overlapping channels (for example, `12` × `40 MHz` or `6` × `80 MHz` channels in FCC) and raises the noise floor by `+3 dB`, cutting SNR and cell reuse in dense offices.',
          ],
          comparisonTable: {
            headers: ['Sub-Band', 'Frequency Range (FCC)', '20 MHz Channels', 'DFS Required'],
            rows: [
              ['UNII-1', '`5.150–5.250 GHz`', '`36, 40, 44, 48` (`4` ch)', 'No'],
              ['UNII-2A', '`5.250–5.350 GHz`', '`52, 56, 60, 64` (`4` ch)', 'Yes (DFS + TPC)'],
              ['UNII-2C (Extended)', '`5.470–5.725 GHz`', '`100–144` (`12` ch incl. `144`)', 'Yes (DFS + TPC)'],
              ['UNII-3', '`5.725–5.850 GHz`', '`149, 153, 157, 161, 165` (`5` ch)', 'No'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'High-Density Campuses Favor 20 MHz or 40 MHz in 5 GHz',
            body: 'Widening every AP to `80 MHz` reduces the FCC non-overlapping channel pool to just `6` channels (`2` without DFS). In dense lecture halls or offices, `20 MHz` or `40 MHz` channels deliver higher aggregate throughput by minimizing co-channel contention.',
          },
          keyTakeaways: [
            '`5 GHz` provides up to `25` non-overlapping `20 MHz` channels across UNII-1, UNII-2A, UNII-2C (Extended), and UNII-3.',
            'UNII-2 and UNII-2 Extended require DFS radar avoidance and TPC; avoid DFS if real-time clients cannot tolerate channel moves.',
            'Channel bonding doubles peak rate per width step (`20→40→80→160 MHz`) but halves reusable channels and adds `+3 dB` noise.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s2-l3',
          heading: '6 GHz Band & Wi-Fi 6E Overview',
          summary: 'Understand the 6 GHz greenfield spectrum introduced by Wi-Fi 6E, PSC discovery, and WPA3 mandates.',
          content: [
            'Wi-Fi 6E extends `802.11ax` (Part 4) into the `6 GHz` band (`5.925–7.125 GHz`), adding up to `1200 MHz` of contiguous spectrum in regions such as the United States (UNII-5 through UNII-8) and `480 MHz` in Europe (lower `6 GHz`). That yields up to `59` non-overlapping `20 MHz` channels—or `14` × `80 MHz` and `7` × `160 MHz` channels—free from legacy `802.11a/b/g/n/ac` interference.',
            'Scanning all `59` channels actively would drain battery and delay roaming. Instead, Wi-Fi 6E designates every fourth `20 MHz` channel starting at channel `5` (`5, 21, 37, 53, …`) as a Preferred Scanning Channel (PSC) and allows `2.4/5 GHz` AP beacons to advertise co-located `6 GHz` radios through Reduced Neighbor Reports (RNR).',
            'Because no legacy clients exist in `6 GHz`, standards prohibit insecure authentication and encryption entirely: open SSIDs must use Opportunistic Wireless Encryption (OWE), personal and enterprise SSIDs require `WPA3` (Part 4), and Protected Management Frames (PMF) are mandatory.',
          ],
          keyTakeaways: [
            'Wi-Fi 6E opens `6 GHz` (`5.925–7.125 GHz`, up to `59` × `20 MHz` channels in FCC) exclusively to `802.11ax` and newer devices.',
            'Clients discover `6 GHz` APs quickly using Preferred Scanning Channels (PSC) and `2.4/5 GHz` RNR advertisements.',
            '`WPA3`, OWE (for open networks), and Protected Management Frames (PMF) are mandatory in `6 GHz`.',
          ],
        },
      ],
      keyTakeaways: [
        '`2.4 GHz` supports only three non-overlapping `20/22 MHz` channels in North America (`1`, `6`, `11`).',
        '`5 GHz` offers up to `25` non-overlapping `20 MHz` channels; UNII-2 and UNII-2e enforce DFS radar avoidance.',
        'Doubling channel width (`20→40→80 MHz`) trades channel count and `+3 dB` noise floor for higher single-client peak rates.',
        '`6 GHz` (Wi-Fi 6E) excludes legacy clients, uses PSC/RNR discovery, and mandates WPA3/OWE and PMF.',
      ],
    },
    {
      id: 'ccna-wireless-fundamentals-s3',
      heading: 'Wireless Topologies, SSID/BSSID & Channel Access (CSMA/CA)',
      summary:
        'Map BSS, ESS, and IBSS service sets, trace CSMA/CA with RTS/CTS contention, and inspect the IEEE 802.11 MAC header.',
      content: [
        'Unlike full-duplex switched Ethernet links, wireless clients communicate over a shared half-duplex RF cell anchored by a Basic Service Set Identifier (BSSID). This part defines wireless service set topologies, walks through collision-avoidance contention, and dissects every field in the IEEE 802.11 MAC header on the wire.',
      ],
      lessons: [
        {
          id: 'ccna-wireless-fundamentals-s3-l1',
          heading: 'BSS, ESS, IBSS, SSID & BSSID Architecture',
          summary: 'Distinguish IBSS, BSS, and ESS service sets and understand how SSIDs map to per-radio BSSIDs.',
          content: [
            'The fundamental building block of Wi-Fi is the Basic Service Set (BSS): one access point (AP) serving associated wireless stations (STAs) inside a Basic Service Area (BSA) or RF cell. Every BSS is uniquely identified on Layer 2 by its `48`-bit BSSID, which is derived from the AP radio’s MAC address. Multiple WLANs on the same radio receive distinct virtual BSSIDs.',
            'An SSID (Service Set Identifier) is the human-readable network name (`1–32` bytes) advertised inside beacon frames (or hidden when suppressed, though clients still send it in probe/association frames). Combining two or more APs wired into a common Distribution System (DS) with the same SSID—each assigned a unique BSSID and typically non-overlapping channels—creates an Extended Service Set (ESS) that supports seamless Layer 2 roaming with `15–20%` cell overlap.',
            'When two client devices communicate peer-to-peer with no AP or Distribution System present, they form an Independent BSS (IBSS, also called ad-hoc mode). Repeater or wireless mesh topologies interconnect APs over RF links using a Wireless Distribution System (WDS) four-address frame format when Ethernet cabling is unavailable.',
          ],
          comparisonTable: {
            headers: ['Service Set', 'AP Required', 'Identifier', 'Typical Use Case'],
            rows: [
              ['IBSS (Ad-Hoc)', 'No', 'Randomly generated BSSID', 'Temporary direct peer-to-peer file sharing'],
              ['BSS (Infrastructure)', 'Yes (single AP)', 'Single AP radio BSSID + SSID', 'Small office or single-room SOHO network'],
              ['ESS (Enterprise)', 'Yes (`2+` APs)', 'Shared SSID, distinct BSSID per AP/WLAN', 'Multi-AP campus enabling client roaming'],
              ['WDS / Mesh', 'Yes (wireless backhaul)', 'Four-address bridge (`To DS=1`, `From DS=1`)', 'Extending coverage where Ethernet drops lack'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'BSSID vs. SSID During Roaming',
            body: 'When a laptop walks down a corridor on `Corp-WiFi`, its SSID remains `Corp-WiFi` while it reassociates from one AP radio BSSID (for example, `00:11:22:33:44:10`) to the next (`00:11:22:33:44:20`) on a different non-overlapping channel.',
          },
          keyTakeaways: [
            'A BSS contains one AP and its associated stations; its Layer 2 identifier is the `48`-bit BSSID.',
            'An ESS joins multiple BSS cells over a wired Distribution System under a shared SSID for seamless roaming.',
            'IBSS connects stations directly without an AP, while WDS bridges APs wirelessly using four MAC addresses.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s3-l2',
          heading: '802.11 Contention: CSMA/CA, Half-Duplex & RTS/CTS',
          summary: 'Trace how wireless stations avoid collisions over half-duplex RF and solve hidden nodes using RTS/CTS.',
          content: [
            'Ethernet links detect collisions because a station can listen while transmitting (`CSMA/CD`). An `802.11` radio cannot listen and transmit simultaneously on the same frequency because its own transmitter overwhelms its receiver (`100 mW` vs. `-70 dBm`). Wi-Fi therefore operates half-duplex and uses Carrier Sense Multiple Access with Collision Avoidance (`CSMA/CA`).',
            'Before transmitting, every station performs Clear Channel Assessment (CCA) to sense RF energy and Wi-Fi preambles, waits a Distributed Inter-Frame Space (`DIFS`), and counts down a random backoff timer (chosen from a contention window). If another station starts talking first, the timer freezes until the channel is idle again; every unicast data frame then requires a positive `ACK` after a Short Inter-Frame Space (`SIFS`).',
            'When two stations can both reach the AP but sit out of range of each other (the hidden node problem), CCA cannot prevent simultaneous collisions at the AP. Enabling Request to Send / Clear to Send (`RTS/CTS`) solves this via virtual carrier sense: the Duration/ID field updates every listening station’s Network Allocation Vector (`NAV`) countdown timer before data moves.',
          ],
          sequence: [
            {
              label: 'Sense Medium & Backoff',
              detail: 'Sender executes CCA, sees the channel idle for `DIFS`, and counts down its random backoff slot timer to zero.',
            },
            {
              label: 'RTS Reservation (Optional)',
              detail: 'Sender transmits a short `RTS` control frame carrying a `Duration` value covering `CTS`, `DATA`, and `ACK` times.',
            },
            {
              label: 'CTS Broadcast & NAV Update',
              detail: 'AP replies after `SIFS` with `CTS`; hidden nodes that missed `RTS` hear `CTS` and pause transmissions via their `NAV` timer.',
            },
            {
              label: 'Unicast Data & Positive ACK',
              detail: 'Sender transmits the `802.11` data frame; the AP validates its FCS and returns an `ACK` after `SIFS` (or sender doubles contention window and retries).',
            },
          ],
          callout: {
            type: 'architecture',
            title: 'Why Airtime Efficiency Drops With Distance',
            body: 'Because only one station transmits per channel per cell at a time, a distant station stuck at `6 Mbps` occupies the channel far longer than a nearby station at `600 Mbps`, reducing aggregate throughput for everyone sharing that BSSID.',
          },
          keyTakeaways: [
            'Wi-Fi is half-duplex and uses `CSMA/CA` with positive `ACK` frames because radios cannot detect collisions mid-transmit.',
            'Stations combine physical carrier sense (CCA), `DIFS`/random backoff, and virtual carrier sense (`NAV`).',
            '`RTS/CTS` reserves the medium around the AP to mitigate hidden-node collisions at the cost of extra overhead.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s3-l3',
          heading: 'IEEE 802.11 MAC Frame Header Structure',
          summary: 'Inspect every field of the IEEE 802.11 MAC header including Frame Control, Duration, Addresses 1–4, and Sequence Control.',
          content: [
            'An IEEE `802.11` MAC header is significantly larger and more complex than a `14`-byte Ethernet II header because wireless frames must coordinate half-duplex airtime (`Duration/ID`), retransmission tracking (`Sequence Control`), and up to four MAC addresses (`Address 1–4`) distinguishing wireless transmitter/receiver hops from wired Ethernet endpoints.',
            'The `To DS` and `From DS` flags inside `Frame Control` tell receivers how to interpret Addresses `1–4` (summarized in the table below). Note that `Address 1` is always the immediate wireless receiver and `Address 2` is always the immediate wireless transmitter—allowing hardware to quickly filter and generate `ACK` frames.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-80211-mac-header',
              title: 'IEEE 802.11 MAC Frame Header (24–30 Bytes)',
              subtitle: 'Standard MAC header (IEEE 802.11-2020) preceding Frame Body and 4-byte FCS; QoS Control (+2 B) and HT Control (+4 B) appear in QoS/HT/HE data frames',
              encapsulationStack: [
                '802.11 PHY PLCP Preamble & Header',
                '802.11 MAC Header (24–30 B)',
                'Encrypted Payload / LLC-SNAP (0–2304 B)',
                'FCS (4 B)',
              ],
              totalOverheadBytes: '24 bytes base (30 bytes with Address 4; +2 B QoS Control, +4 B HT Control, +4 B FCS trailer)',
              fields: [
                {
                  name: 'Protocol Version',
                  bits: '2 bits',
                  offset: 'Byte 0, bits 0–1',
                  valueExample: '00 (v0)',
                  description: 'Frame Control bits `0–1`: always `0` in current IEEE `802.11` implementations; non-zero frames are discarded.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Type',
                  bits: '2 bits',
                  offset: 'Byte 0, bits 2–3',
                  valueExample: '10 (Data)',
                  description: 'Identifies frame class: `00` Management (beacon, probe, auth, assoc), `01` Control (`RTS`, `CTS`, `ACK`), `10` Data, `11` Extension.',
                  colorTone: 'blue',
                },
                {
                  name: 'Subtype',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '1000 (QoS Data)',
                  description: 'Refines `Type`, e.g. Management `1000` (Beacon), Control `1011`/`1100`/`1101` (`RTS`/`CTS`/`ACK`), Data `0000` (Data) or `1000` (QoS Data).',
                  colorTone: 'blue',
                },
                {
                  name: 'To DS / From DS',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 0–1',
                  valueExample: '10 (STA → AP)',
                  description: 'Bit 0 is `To DS`, bit 1 is `From DS`. Selects the `Address 1–4` mapping (`00` IBSS/Mgmt, `01` AP→STA, `10` STA→AP, `11` WDS bridge).',
                  colorTone: 'violet',
                },
                {
                  name: 'More Frag / Retry',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 2–3',
                  valueExample: '00',
                  description: '`More Frag` (`1` when another fragment follows) and `Retry` (`1` when retransmitting an unacknowledged frame so receivers suppress duplicates).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Pwr Mgmt / More Data',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 4–5',
                  valueExample: '00',
                  description: '`Pwr Mgmt` signals client doze/active mode (`1` triggers AP buffering); `More Data` alerts a sleeping client that buffered frames await retrieval.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protected / Order',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 6–7',
                  valueExample: '10 (Encrypted)',
                  description: '`Protected Frame` (`1` when payload is encrypted via CCMP/GCMP/TKIP); `Order` (`1` indicates strictly ordered class or `+HTC` field presence).',
                  colorTone: 'amber',
                },
                {
                  name: 'Duration / ID',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '0x013A (314 µs)',
                  description: 'Carries microseconds to reserve the channel in neighboring `NAV` timers (`bit 15 = 0`), or Association ID (`AID`) in `PS-Poll` control frames.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Address 1 (RA)',
                  bits: '48 bits',
                  offset: 'Bytes 4–9',
                  valueExample: '00:11:22:33:44:10',
                  description: 'Immediate wireless Receiver Address (RA): the AP BSSID on uplink frames or client MAC on downlink frames.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Address 2 (TA)',
                  bits: '48 bits',
                  offset: 'Bytes 10–15',
                  valueExample: 'AA:BB:CC:11:22:33',
                  description: 'Immediate wireless Transmitter Address (TA): client MAC on uplink or AP BSSID on downlink; target of returning `ACK`.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Address 3',
                  bits: '48 bits',
                  offset: 'Bytes 16–21',
                  valueExample: 'DE:AD:BE:EF:00:01',
                  description: 'End-to-end wired peer MAC: Destination Address (`DA`) when `To DS=1`, Source Address (`SA`) when `From DS=1`, or BSSID in IBSS/Management frames.',
                  colorTone: 'blue',
                },
                {
                  name: 'Sequence Control',
                  bits: '16 bits',
                  offset: 'Bytes 22–23',
                  valueExample: '0x1230 (Seq 291, Frag 0)',
                  description: 'Low `4` bits hold Fragment Number (`0–15`); upper `12` bits hold Sequence Number (`0–4095`) used for duplicate detection and fragment reassembly.',
                  colorTone: 'amber',
                },
                {
                  name: 'Address 4 (Optional)',
                  bits: '48 bits',
                  offset: 'Bytes 24–29',
                  valueExample: 'Only if To DS=1, From DS=1',
                  description: 'Original Source Address (`SA`) present solely in WDS/mesh AP-to-AP frames (`To DS=1`, `From DS=1`), where Addr 1–3 carry RA, TA, and DA.',
                  colorTone: 'rose',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['To DS / From DS', 'Traffic Direction', 'Address 1', 'Address 2', 'Address 3', 'Address 4'],
            rows: [
              ['`0 / 0`', 'IBSS or Management', 'DA (Receiver)', 'SA (Sender)', 'BSSID', 'Omitted'],
              ['`0 / 1`', 'Downlink (AP → STA)', 'DA (Client STA)', 'BSSID (AP Radio)', 'SA (Wired Host)', 'Omitted'],
              ['`1 / 0`', 'Uplink (STA → AP)', 'BSSID (AP Radio)', 'SA (Client STA)', 'DA (Wired Host)', 'Omitted'],
              ['`1 / 1`', 'WDS / Mesh (AP ↔ AP)', 'RA (Next AP)', 'TA (Sending AP)', 'DA (Final Host)', 'SA (Origin Host)'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'Notice Why Ethernet Has Two Addresses and 802.11 Uses Three or Four',
            body: 'When a client sends an IP packet to a default gateway across an AP, the wireless hop needs the AP’s `BSSID` (Addr 1) and the client’s MAC (Addr 2), while the switch behind the AP still needs the gateway’s MAC (Addr 3) after the AP translates `802.11` to `802.3`.',
          },
          keyTakeaways: [
            '`Frame Control` (`2 B`) encodes frame class (`Type`/`Subtype`), `To DS`/`From DS`, retry, power state, and encryption status.',
            '`Duration/ID` (`2 B`) feeds neighboring stations’ `NAV` timer for virtual carrier sensing.',
            'Standard infrastructure frames carry `3` MAC addresses (`24 B` header); WDS/mesh frames add `Address 4` (`30 B` header).',
          ],
        },
      ],
      keyTakeaways: [
        'BSS uses a single AP radio (`BSSID`); ESS ties multiple APs under one `SSID` over a wired Distribution System; IBSS needs no AP.',
        'Half-duplex `802.11` radios rely on `CSMA/CA`, `DIFS`, random backoff, `NAV`, positive `ACK`, and optional `RTS/CTS`.',
        'The `802.11` MAC header carries `Frame Control`, `Duration/ID`, `Address 1–4`, and `Sequence Control` to handle RF hopping and retries.',
      ],
    },
    {
      id: 'ccna-wireless-fundamentals-s4',
      heading: 'IEEE 802.11 Standards & Wi-Fi Security Overview',
      summary:
        'Compare Wi-Fi amendments from 802.11a/b/g through Wi-Fi 6/6E (802.11ax) and review the evolution of wireless encryption.',
      content: [
        'Each IEEE `802.11` amendment increased PHY data rates and spectral efficiency through new modulations, wider channels, and multi-antenna scheduling while keeping backward compatibility across `2.4 GHz` and `5 GHz`. This part compares legacy standards to Wi-Fi 6/6E and introduces the security protocols covered deeply in the Layer 2 and wireless security module.',
      ],
      lessons: [
        {
          id: 'ccna-wireless-fundamentals-s4-l1',
          heading: 'Evolution of 802.11a/b/g/n/ac (Wi-Fi 4 & Wi-Fi 5)',
          summary: 'Contrast legacy DSSS/OFDM amendments with HT (802.11n) and VHT (802.11ac) MIMO generations.',
          content: [
            'Early amendments established the core bands: `802.11b` (`1999`, `2.4 GHz`, DSSS up to `11 Mbps`), `802.11a` (`1999`, `5 GHz`, OFDM up to `54 Mbps`), and `802.11g` (`2003`, `2.4 GHz`, OFDM up to `54 Mbps`, backward-compatible with `802.11b`). When an `802.11b` client joins an `802.11g/n/ax` BSS, protection frames (`CTS-to-self` or `RTS/CTS`) lower airtime efficiency for faster clients.',
            '`802.11n` (Wi-Fi 4, High Throughput) operated in both `2.4` and `5 GHz`, introducing `MIMO` spatial streams (up to `4×4`), `40 MHz` channel bonding, frame aggregation (`A-MPDU`/`A-MSDU`), and peak rates up to `600 Mbps`. `802.11ac` (Wi-Fi 5, Very High Throughput) moved strictly to `5 GHz`, adding `256-QAM`, `80/160 MHz` channels, up to `8` spatial streams, and downlink-only `MU-MIMO` (Wave 2).',
          ],
          comparisonTable: {
            headers: ['Standard (Brand)', 'Band', 'Channel Width', 'Modulation / Key Feature', 'Max PHY Rate (approx.)'],
            rows: [
              ['`802.11b`', '`2.4 GHz`', '`22 MHz`', 'DSSS / CCK', '`11 Mbps`'],
              ['`802.11a`', '`5 GHz`', '`20 MHz`', 'OFDM, `64-QAM`', '`54 Mbps`'],
              ['`802.11g`', '`2.4 GHz`', '`20 MHz`', 'OFDM, backward-compatible with `802.11b`', '`54 Mbps`'],
              ['`802.11n` (Wi-Fi 4)', '`2.4 / 5 GHz`', '`20 / 40 MHz`', 'MIMO (up to `4` streams), frame aggregation', '`600 Mbps`'],
              ['`802.11ac` (Wi-Fi 5)', '`5 GHz` only', '`20 / 40 / 80 / 160 MHz`', '`256-QAM`, DL `MU-MIMO` (Wave 2)', '`~6.9 Gbps` (`8` streams)'],
              ['`802.11ax` (Wi-Fi 6/6E)', '`2.4 / 5 / 6 GHz`', '`20 / 40 / 80 / 160 MHz`', 'OFDMA, DL+UL `MU-MIMO`, `1024-QAM`, TWT', '`~9.6 Gbps` (`8` streams)'],
            ],
          },
          keyTakeaways: [
            '`802.11a` and `802.11ac` operate exclusively in `5 GHz`; `802.11b/g` operate exclusively in `2.4 GHz`.',
            '`802.11n` (Wi-Fi 4) unified `2.4` and `5 GHz` with MIMO and channel bonding; `802.11ac` (Wi-Fi 5) added `256-QAM` and DL `MU-MIMO`.',
            'Actual user TCP throughput is typically `45–60%` of the advertised PHY rate due to half-duplex overhead and retries.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s4-l2',
          heading: 'Wi-Fi 6 / 6E (802.11ax): OFDMA, MU-MIMO, BSS Coloring & TWT',
          summary: 'Understand why 802.11ax optimizes multi-client efficiency rather than merely chasing peak single-client speed.',
          content: [
            'Previous amendments focused on boosting single-client peak speed. `802.11ax` (Wi-Fi 6, High Efficiency) focuses on high-density efficiency where dozens of small IoT, voice, and laptop frames compete simultaneously. Its signature feature is Orthogonal Frequency-Division Multiple Access (OFDMA), which slices a `20/40/80/160 MHz` channel into smaller sub-channel Resource Units (RUs) so one AP serves multiple clients in parallel during a single transmit opportunity.',
            'Wi-Fi 6 also expands `MU-MIMO` to both downlink and uplink (up to `8` spatial streams), lifts peak modulation to `1024-QAM`, and introduces `BSS Coloring`—a `6`-bit identifier inside the PHY header that lets stations distinguish same-channel transmissions from neighboring cells and transmit concurrently when signal levels stay below an interference threshold. Target Wake Time (TWT) schedules deterministic sleep windows to extend IoT and smartphone battery life.',
          ],
          comparisonTable: {
            headers: ['802.11ax Feature', 'How It Works', 'Primary Benefit'],
            rows: [
              ['OFDMA (RUs)', 'Splits one channel into parallel frequency Resource Units', 'Cuts contention overhead for small voice/IoT frames'],
              ['DL & UL `MU-MIMO`', 'Beams spatial streams to/from multiple clients simultaneously', 'Improves dense throughput for multi-antenna devices'],
              ['`1024-QAM`', 'Packs `10` bits per symbol (vs. `8` in `256-QAM`)', '`~25%` higher PHY rate at strong SNR (`>=30 dB`)'],
              ['BSS Coloring', 'Tags PHY header with `6`-bit cell color ID', 'Enables spatial reuse among distant co-channel APs'],
              ['Target Wake Time (TWT)', 'Negotiates scheduled wake/sleep intervals', 'Reduces contention and saves IoT/mobile battery'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Separate 6 GHz From Legacy Wi-Fi 6 Mental Models',
            body: 'Wi-Fi 6 (`802.11ax`) operates in `2.4` and `5 GHz` alongside legacy devices. Wi-Fi 6E uses the same `802.11ax` PHY/MAC features extended into the clean `6 GHz` band (`5.925–7.125 GHz`, Part 2).',
          },
          keyTakeaways: [
            'OFDMA partitions frequency into Resource Units so multiple clients share one frame transmission in parallel.',
            'Unlike `802.11ac` (DL only), `802.11ax` supports bidirectional downlink and uplink `MU-MIMO`.',
            'BSS Coloring improves spatial reuse, `1024-QAM` boosts high-SNR rates, and TWT saves battery on IoT sensors.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s4-l3',
          heading: 'Overview of Wireless Security Protocols (WEP to WPA3)',
          summary: 'Review legacy vs. modern Wi-Fi authentication and encryption standards before deep WLC configuration.',
          content: [
            'Because RF signals travel outside building walls, wireless links require strong authentication and frame encryption. Legacy protocols—WEP (RC4 with static keys and flawed IVs) and original WPA (`TKIP`/RC4)—are cryptographically broken and deprecated. Open networks without encryption expose payloads in plaintext unless replaced by `OWE` (Enhanced Open), which encrypts sessions opportunistically without requiring a password.',
            'Enterprise networks deploy either `WPA2` (`AES-CCMP`) or `WPA3` (`AES-CCMP` / `GCMP-256`) in two modes: Personal (`PSK` for WPA2 or `SAE` Dragonfly handshake for WPA3, blocking offline dictionary attacks) and Enterprise (`IEEE 802.1X` with EAP and a RADIUS server for per-user credentials). Detailed WLC security profiles, ACLs, and `802.1X` flows are covered in the Layer 2 and Wireless Security module.',
          ],
          comparisonTable: {
            headers: ['Standard', 'Personal Auth', 'Enterprise Auth', 'Cipher / Key Integrity', 'Status'],
            rows: [
              ['Open / OWE', 'None (or Diffie-Hellman OWE)', 'N/A', 'None (Open) / `AES-CCMP` (OWE)', 'Use OWE only for guest'],
              ['WEP', 'Open / Shared Key', 'N/A', 'RC4 (`40/104`-bit static)', 'Broken / deprecated'],
              ['WPA', '`PSK`', '`802.1X` / EAP', '`TKIP` (RC4 + MIC)', 'Deprecated'],
              ['`WPA2`', '`PSK` (4-way handshake)', '`802.1X` / EAP + RADIUS', '`AES-CCMP` (`128`-bit)', 'Supported baseline'],
              ['`WPA3`', '`SAE` (Dragonfly)', '`802.1X` / EAP (`192`-bit opt.)', '`AES-CCMP` / `GCMP-256` + PMF', 'Recommended / `6 GHz` req.'],
            ],
          },
          keyTakeaways: [
            'WEP and WPA (`TKIP`) are insecure and must be disabled on modern WLANs.',
            '`WPA2` pairs `AES-CCMP` with `PSK` or `802.1X`; `WPA3` replaces `PSK` with `SAE` and mandates Protected Management Frames (PMF).',
            '`OWE` adds transparent encryption to passwordless guest SSIDs, and is required for open `6 GHz` WLANs.',
          ],
        },
      ],
      keyTakeaways: [
        'Wi-Fi evolved from DSSS/OFDM (`802.11b/a/g`) to MIMO (`802.11n`), `5 GHz` DL `MU-MIMO` (`802.11ac`), and high-efficiency `802.11ax`.',
        'Wi-Fi 6 (`802.11ax`) adds OFDMA RUs, DL/UL `MU-MIMO`, `1024-QAM`, BSS Coloring, and TWT.',
        'Modern WLANs require `WPA2` (`AES-CCMP`) or `WPA3` (`SAE` / `802.1X` + PMF); avoid WEP, TKIP, and unencrypted Open.',
      ],
    },
    {
      id: 'ccna-wireless-fundamentals-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify Catalyst 9800 WLC radio, channel, WLAN, and client state and resolve common RF interference and roaming faults.',
      content: [
        'Wireless failures often look like intermittent packet loss or slow web pages rather than a hard link-down alarm. This final part walks through authentic Cisco IOS-XE Catalyst 9800 verification commands (plus quick Linux wireless client checks) and breaks down five recurring RF and contention failure modes tied to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-wireless-fundamentals-s5-l1',
          heading: 'RF Telemetry & WLC Verification Methodology',
          summary: 'Inspect AP radio status, assigned channels, WLAN profiles, and active clients on Catalyst 9800 controllers.',
          content: [
            'When investigating wireless complaints, start from the controller’s RF summary before blaming Layer 3 routing or DHCP. Five Cisco IOS-XE Catalyst 9800 privileged `EXEC` commands quickly expose radio operational state, active channel and transmit power levels, country/tag alignment, SSID status, and client protocol modes.',
            'On Linux endpoints during field testing, `iw dev wlan0 link` or `iwconfig` complements controller outputs by showing the client’s view of BSSID, center frequency, received RSSI (`dBm`), and negotiated bitrate—letting you spot asymmetric downlink vs. uplink signal problems immediately.',
          ],
          comparisonTable: {
            headers: ['IOS-XE C9800 Command', 'Layer / Plane', 'Key Output Fields', 'Fault Exposed'],
            rows: [
              ['`show ap dot11 24ghz summary`', 'RF (`2.4 GHz`)', 'Oper State, Width, Txpwr, Channel', 'Wrong channel (`3`/`8`), admin down, excessive power'],
              ['`show ap dot11 5ghz channel`', 'RRM (`5 GHz`)', 'Global/Auto, DCA Width, DFS list', 'Locked static channel, missing DFS avoidance, `80 MHz` crowding'],
              ['`show ap config general <ap>`', 'AP Provisioning', 'Country Code, Mode, Site/RF/Policy Tags', 'Wrong regulatory domain, Flex vs. Local mismatch'],
              ['`show wlan summary`', 'WLAN / SSID', 'WLAN ID, Profile, SSID, Status, Security', 'Disabled WLAN, wrong WPA2/WPA3 security policy'],
              ['`show wireless client summary`', 'Client State', 'MAC, AP, State (`Run`), Protocol, Role', 'Clients stuck in `Authenticating` or `IP Learn` vs. `Run`'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Verify Both AP and Client Perspectives',
            body: 'A controller reports client RSSI measured at the AP (uplink quality). Always compare against client-side telemetry (`iw dev` or Wi-Fi analyzer) because AP transmit power frequently exceeds client transmit power by `6–10 dB`.',
          },
          keyTakeaways: [
            'Begin wireless triage with radio/channel summaries (`show ap dot11 …`) and `show wlan summary` before inspecting wired switches.',
            'Check `show wireless client summary` to separate RF/association stalls from DHCP or Layer 3 failures.',
            'Compare controller RSSI against client-side RSSI to expose asymmetric link budgets.',
          ],
        },
        {
          id: 'ccna-wireless-fundamentals-s5-l2',
          heading: 'Isolating Co-Channel Interference, Coverage Holes & Client Sticky Issues',
          summary: 'Follow a structured triage sequence separating PHY RF noise from capacity contention and roaming thresholds.',
          content: [
            'Begin by checking whether one client or every client on an AP sees slow throughput. If all clients degrade together on `2.4 GHz`, check `show ap dot11 24ghz summary` for unauthorized channels, `40 MHz` width, or high channel utilization from non-Wi-Fi sources (microwaves, Bluetooth, analog cameras) or neighbor APs (Part 2).',
            'If throughput collapses during peak occupancy despite `-60 dBm` RSSI, inspect client protocol mix in `show wireless client summary` for legacy `802.11b/g` devices or hidden nodes triggering frequent retries (Parts 3 and 4). If a moving user stays glued to a distant AP despite passing directly under a closer AP, check AP transmit power symmetry and roaming SNR margins (Part 1).',
          ],
          sequence: [
            {
              label: 'Confirm Radio & WLAN Up',
              detail: 'Verify `Oper State` is `Up` in `show ap dot11 24ghz summary` and `Status` is `Enabled` in `show wlan summary`.',
            },
            {
              label: 'Audit Channel Plan & Width',
              detail: 'Confirm `2.4 GHz` uses `1`/`6`/`11` at `20 MHz` and check `5 GHz` channel width and DFS radar events.',
            },
            {
              label: 'Measure RSSI, SNR & Symmetry',
              detail: 'Confirm client and AP both see `-67 dBm` or better with `>=25 dB` SNR for voice (or `>=20 dB` for data).',
            },
            {
              label: 'Inspect Client State & Protocol',
              detail: 'Check `show wireless client summary` for `Run` state and identify legacy `802.11b/g` clients consuming excessive airtime.',
            },
          ],
          keyTakeaways: [
            'High RSSI with poor throughput usually indicates interference (ACI/CCI), non-Wi-Fi noise, hidden nodes, or legacy protection overhead.',
            'Confirm whether an outage affects a single device, a single AP radio, or the entire WLAN across the controller.',
            'Right-sizing AP transmit power encourages healthy roaming and prevents sticky clients.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Adjacent-Channel Interference on 2.4 GHz (Channels 2–5, 7–10)',
          triggerCondition: 'Neighboring or manually configured APs transmit on overlapping `2.4 GHz` channels such as `2`, `3`, `4`, `8`, or `9` (or enable `40 MHz` bonding in `2.4 GHz`).',
          behavior: 'Stations cannot decode overlapping preambles cleanly (see Part 2), causing collisions, frame corruption, elevated retry rates, and stalled throughput even when RSSI reads `-55 dBm`.',
          remediation: 'Restrict all `2.4 GHz` radios to `20 MHz` width on channels `1`, `6`, and `11` (North America) and enable WLC DCA/RRM.',
          relatedProtocol: 'RF Channels (Part 2)',
        },
        {
          title: 'DFS Radar Hit Forces Unexpected 5 GHz Channel Evacuation',
          triggerCondition: 'An AP operating in UNII-2A (`52–64`) or UNII-2 Extended (`100–144`) detects weather, airport, or military radar signatures (or false-positive industrial noise).',
          behavior: 'By regulatory mandate (see Part 2), the AP immediately ceases transmitting and moves to a new channel while performing a `60`-second CAC on any new DFS channel, causing VoIP drops and brief client disconnections.',
          remediation: 'Exclude affected DFS channels from DCA on mission-critical voice zones or rely on non-DFS UNII-1 (`36–48`) and UNII-3 (`149–165`) channels.',
          relatedProtocol: '5 GHz DFS (Part 2)',
        },
        {
          title: 'Hidden Node Collisions Degrading High-Density Throughput',
          triggerCondition: 'Two clients on opposite sides of a large RF cell (or separated by concrete walls) hear the AP clearly but cannot hear each other’s transmissions via CCA.',
          behavior: 'Both stations count down backoff timers to zero and transmit simultaneously toward the AP (see Part 3), causing colliding frames at the AP receiver, missed `ACK`s, and exponential retry backoffs.',
          remediation: 'Reduce cell radius (lower AP power / add APs) and enable `RTS/CTS` threshold tuning so virtual carrier sense (`NAV`) coordinates hidden stations.',
          relatedProtocol: 'CSMA/CA (Part 3)',
        },
        {
          title: 'Asymmetric Transmit Power Causes One-Way Coverage & Sticky Clients',
          triggerCondition: 'AP transmit power is set to maximum (`20–23 dBm`, `100–200 mW`) while handheld client radios transmit at only `10–14 dBm` (`10–25 mW`).',
          behavior: 'Distant clients hear AP beacons clearly (see Part 1) and refuse to roam to a closer AP, yet their low-power uplink frames arrive below the AP’s noise floor and drop silently.',
          remediation: 'Lower AP transmit power via RRM/TPC to match client capabilities (`~11–14 dBm` indoors) and add APs for dense `5/6 GHz` cell coverage.',
          relatedProtocol: 'RF Power / SNR (Part 1)',
        },
        {
          title: 'Legacy 802.11b/g Clients Slowing Down Shared 2.4 GHz Airtime',
          triggerCondition: 'Mandatory data rates leave `1`, `2`, `5.5`, and `11 Mbps` enabled on a `2.4 GHz` SSID used by modern Wi-Fi 6/5 laptops.',
          behavior: 'Every beacon and management frame transmits at the lowest mandatory rate, and associating `802.11b` clients trigger `CTS-to-self` / `RTS/CTS` protection frames (see Part 4), starving modern devices of shared half-duplex airtime.',
          remediation: 'Disable legacy `802.11b` rates (`1–11 Mbps`), set the minimum mandatory rate to `12` or `24 Mbps` where coverage permits, and steer dual-band devices onto `5/6 GHz`.',
          relatedProtocol: '802.11 Standards (Part 4)',
        },
      ],
      keyTakeaways: [
        'Verify `show ap dot11 24ghz summary`, `show ap dot11 5ghz channel`, `show ap config general`, `show wlan summary`, and `show wireless client summary`.',
        'Check for ACI channels, DFS radar moves, hidden-node collisions, asymmetric Tx power, and legacy `802.11b` rate drag.',
        'Always pair controller-side uplink RSSI with client-side telemetry when diagnosing sticky roaming or poor throughput.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-wifi-24ghz-summary',
      title: 'Verify 2.4 GHz AP Radio Summary',
      mode: 'Privileged EXEC',
      syntax: 'show ap dot11 24ghz summary',
      purpose:
        'Display every managed AP’s 2.4 GHz radio administrative/operational state, channel width, transmit power level, assigned channel, and DCA mode.',
      exampleConfig: 'WLC9800# show ap dot11 24ghz summary',
      sampleOutput: `AP Name                Mac Address     Slot  Admin State  Oper State  Width  Txpwr   Channel      Mode
--------------------------------------------------------------------------------------------------------
AP-FL1-WEST            0011.2233.4410  0     Enabled      Up          20     *4/6    (1)*         Local
AP-FL1-EAST            0011.2233.4420  0     Enabled      Up          20     *4/6    (6)*         Local
AP-FL2-LAB             0011.2233.4430  0     Enabled      Up          20     *3/6    (11)*        Local`,
      annotations: [
        {
          token: 'Width 20',
          explanation: 'Confirms standard 20 MHz channel width in 2.4 GHz (avoid 40 MHz bonding).',
        },
        {
          token: '*4/6',
          explanation: 'Asterisk indicates automatic RRM transmit power level 4 out of 6 possible levels (higher number = lower power).',
        },
        {
          token: '(1)* / (6)* / (11)*',
          explanation: 'Non-overlapping channels assigned automatically by Dynamic Channel Assignment (DCA).',
        },
      ],
    },
    {
      id: 'cmd-ccna-wifi-5ghz-channel',
      title: 'Inspect 5 GHz Channel & DCA Policy',
      mode: 'Privileged EXEC',
      syntax: 'show ap dot11 5ghz channel',
      purpose:
        'Verify global 5 GHz Dynamic Channel Assignment (DCA) settings, channel width policy, UNII/DFS channel list, and last auto-RF run.',
      exampleConfig: 'WLC9800# show ap dot11 5ghz channel',
      sampleOutput: `Leader Automatic Channel Assignment
  Channel Assignment Mode                  : AUTO
  Channel Update Interval                  : 600 seconds
  Channel Update Contribution
    Noise                                  : Enable
    Interference                           : Enable
    Load                                   : Disable
  DCA Channel Width                        : 40 MHz
  DCA Minimum Energy Limit                 : -95 dBm
  Channel List
    Allowed Channel List                   : 36,40,44,48,52,56,60,64,149,153,157,161,165
    Unused Channel List                    : 100,104,108,112,116,120,124,128,132,136,140,144`,
      annotations: [
        {
          token: 'Channel Assignment Mode : AUTO',
          explanation: 'Confirms WLC RRM dynamically adjusts 5 GHz channels to reduce CCI and radar interference.',
        },
        {
          token: 'DCA Channel Width : 40 MHz',
          explanation: 'Sets bonded channel width for 5 GHz radios; use 20 or 40 MHz for dense campuses.',
        },
        {
          token: 'Allowed Channel List',
          explanation: 'Lists active UNII-1/2A/3 channels; verify whether DFS channels are included or excluded intentionally.',
        },
      ],
    },
    {
      id: 'cmd-ccna-wifi-ap-config',
      title: 'Inspect Detailed AP Provisioning & Tags',
      mode: 'Privileged EXEC',
      syntax: 'show ap config general <ap-name>',
      purpose:
        'Check one access point’s country code, regulatory domain, IP/MAC addresses, AP mode (Local/FlexConnect), and assigned Catalyst 9800 tags.',
      exampleConfig: 'WLC9800# show ap config general AP-FL1-WEST',
      sampleOutput: `Cisco AP Name                 : AP-FL1-WEST
Cisco AP Identifier           : 0011.2233.4410
Country Code                  : US  - United States
Regulatory Domain Allowed     : 802.11bg:-A  802.11a:-B
AP Mode                       : Local
IP Address                    : 10.10.100.21
Policy Tag Name               : CORP-POLICY-TAG
RF Tag Name                   : HIGH-DENSITY-RF
Site Tag Name                 : HQ-BUILDING-1`,
      annotations: [
        {
          token: 'Country Code : US',
          explanation: 'Determines legal channels and EIRP limits; mismatches block radios or violate regional rules.',
        },
        {
          token: 'AP Mode : Local',
          explanation: 'Central-switching CAPWAP mode (client traffic tunnels to the WLC).',
        },
        {
          token: 'RF Tag Name',
          explanation: 'Links the AP to RF profile thresholds such as minimum data rates and Tx power limits.',
        },
      ],
    },
    {
      id: 'cmd-ccna-wifi-wlan-summary',
      title: 'Verify Configured WLANs & Security Modes',
      mode: 'Privileged EXEC',
      syntax: 'show wlan summary',
      purpose:
        'List all WLAN IDs, profile names, advertised SSIDs, enable/disable status, and active authentication/encryption policies.',
      exampleConfig: 'WLC9800# show wlan summary',
      sampleOutput: `Number of WLANs: 2

ID   Profile Name     SSID             Status  Security
------------------------------------------------------------------------------------
1    CORP-8021X       Corp-WiFi        UP      [WPA2][802.1x][AES],[WPA3][802.1x]
2    GUEST-OPEN       Guest-Portal     UP      [Enhanced Open][OWE]`,
      annotations: [
        {
          token: 'Status : UP',
          explanation: 'Confirms the WLAN is administratively enabled and available for Policy Profile mapping.',
        },
        {
          token: '[WPA2][802.1x][AES]',
          explanation: 'Indicates WPA2-Enterprise with AES-CCMP encryption; pair with WPA3 transition mode for modern clients.',
        },
        {
          token: '[Enhanced Open][OWE]',
          explanation: 'Opportunistic Wireless Encryption protects passwordless guest traffic without pre-shared keys.',
        },
      ],
    },
    {
      id: 'cmd-ccna-wifi-client-summary',
      title: 'Verify Associated Wireless Clients',
      mode: 'Privileged EXEC',
      syntax: 'show wireless client summary',
      purpose:
        'Inspect active client counts, associated APs, WLAN IDs, connection state, PHY protocol (11ax/11ac/11n), and authentication method.',
      exampleConfig: 'WLC9800# show wireless client summary',
      sampleOutput: `Number of Clients: 3

MAC Address    AP Name      Type ID   State             Protocol Method     Role
------------------------------------------------------------------------------------------------
aabb.cc11.2233 AP-FL1-WEST  WLAN 1    Run               11ax(5)  Dot1x      Local
aabb.cc11.2244 AP-FL1-EAST  WLAN 1    Run               11ac     Dot1x      Local
aabb.cc11.2255 AP-FL2-LAB   WLAN 2    IP Learn          11n(2.4) None       Local`,
      annotations: [
        {
          token: 'State : Run',
          explanation: 'Client completed association, authentication, and IP learning and can pass traffic normally.',
        },
        {
          token: 'IP Learn',
          explanation: 'Client associated over RF but still awaits DHCP/IP confirmation; check VLAN trunking or DHCP scope.',
        },
        {
          token: 'Protocol 11ax(5)',
          explanation: 'Shows exact IEEE amendment and band (`5 GHz` Wi-Fi 6 here vs. `11n(2.4)` on `2.4 GHz`).',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-cisco-wireless-wlc',
      targetTitle: 'Cisco Wireless Architectures, CAPWAP & WLC Configuration',
      relationship: 'depends-on',
      explanation:
        'Lightweight APs rely on a Catalyst 9800 WLC and CAPWAP tunnels to automate channel assignment, transmit power, SSID broadcasting, and roaming policy.',
      examScenario:
        'When asked why APs switched channels automatically or how Policy/RF/Site tags map onto radios, RF principles directly govern the WLC RRM configuration.',
    },
    {
      targetTopicId: 'ccna-layer2-wireless-security',
      targetTitle: 'Layer 2 Defenses & WPA2/WPA3 Wireless Security',
      relationship: 'secures',
      explanation:
        'Strong RF encryption (WPA2-AES, WPA3-SAE, OWE, and mandatory PMF on 6 GHz) protects shared airspace against eavesdropping and deauthentication spoofing.',
      examScenario:
        'A 6 GHz Wi-Fi 6E client refuses to associate with a WLAN configured with WPA2-PSK because the 6 GHz standard mandates WPA3 and PMF.',
    },
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs, 802.1Q Trunking, DTP/VTP & Inter-VLAN Routing',
      relationship: 'transports',
      explanation:
        'Each SSID maps to a specific wired VLAN (either locally switched on a trunked FlexConnect AP port or centrally switched at the WLC).',
      examScenario:
        'Clients show Run/Auth complete over RF but stall in IP Learn because the corporate client VLAN is missing from the switch trunk allowed list.',
    },
    {
      targetTopicId: 'ccna-cabling-interfaces-switching',
      targetTitle: 'Cabling, Interfaces & Layer 2 Switching Concepts',
      relationship: 'depends-on',
      explanation:
        'Lightweight APs draw PoE+ / UPOE power and 1/2.5/5 Gbps mGig links over Cat6/Cat6A copper cabling from access switches.',
      examScenario:
        'A newly mounted Wi-Fi 6E AP drops its 6 GHz radio chain because the connected switch port supplies only 802.3af (15.4 W) instead of 802.3at (30 W).',
    },
  ],
  labGuide: {
    title: 'Auditing RF Channels, dBm Math & Catalyst 9800 Wireless Telemetry',
    estimatedMinutes: 25,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-sec-services',
    objectives: [
      'Calculate EIRP and convert dBm to milliwatts using the Rule of 10s and 3s.',
      'Validate non-overlapping 2.4 GHz (1/6/11) and 5 GHz (UNII-1/2/3) channel allocations on a WLC.',
      'Distinguish RF-layer association stalls from IP Learn / VLAN failures using WLC CLI commands.',
    ],
    devices: [
      {
        name: 'WLC1',
        role: 'Catalyst 9800-CL Controller',
        platform: 'Cisco IOS-XE 17.9',
        interfaces: ['Gi1 (10.10.100.10/24 mgmt)'],
      },
      {
        name: 'AP1',
        role: 'Floor 1 West Access Point',
        platform: 'Cisco Catalyst 9130AX',
        interfaces: ['Dot11Radio0 (2.4 GHz ch 1)', 'Dot11Radio1 (5 GHz ch 36)', 'Gi0 (10.10.100.21/24)'],
      },
      {
        name: 'AP2',
        role: 'Floor 1 East Access Point',
        platform: 'Cisco Catalyst 9130AX',
        interfaces: ['Dot11Radio0 (2.4 GHz ch 6)', 'Dot11Radio1 (5 GHz ch 44)', 'Gi0 (10.10.100.22/24)'],
      },
      {
        name: 'SW1',
        role: 'PoE+ Access Switch',
        platform: 'Cisco Catalyst 9300',
        interfaces: ['Gi1/0/1 (AP1)', 'Gi1/0/2 (AP2)', 'Gi1/0/24 (Trunk to WLC)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Audit 2.4 GHz Non-Overlapping Channel Plan',
        instruction:
          'Verify both APs use 20 MHz channel width and non-overlapping channels 1, 6, or 11 without manual intermediate channels.',
        cliHint: 'show ap dot11 24ghz summary',
        verificationCommand: 'show ap dot11 24ghz summary',
        expectedResult:
          'AP1 and AP2 display Oper State Up, Width 20, and distinct channels from the {1, 6, 11} set.',
      },
      {
        stepNumber: 2,
        title: 'Inspect 5 GHz DCA Width & Allowed DFS Channels',
        instruction:
          'Confirm 5 GHz Automatic Channel Assignment is enabled, inspect the channel width, and note whether UNII-2 Extended DFS channels are allowed.',
        cliHint: 'show ap dot11 5ghz channel',
        verificationCommand: 'show ap dot11 5ghz channel',
        expectedResult:
          'Output shows AUTO mode, 20 or 40 MHz DCA width, and lists allowed UNII-1/2A/3 channels clearly.',
      },
      {
        stepNumber: 3,
        title: 'Verify WLAN Security Policy & Country Code',
        instruction:
          'Check that Corp-WiFi enforces WPA2/WPA3 AES security and both APs report the expected regional Country Code.',
        cliHint: 'show wlan summary && show ap config general AP1',
        verificationCommand: 'show wlan summary',
        expectedResult:
          'Corp-WiFi is UP with WPA2/WPA3 802.1X AES and AP1 matches the campus Country Code.',
      },
      {
        stepNumber: 4,
        title: 'Confirm Client State & Band Steering',
        instruction:
          'Inspect connected stations to confirm dual-band clients join on 5 GHz (11ac/11ax) and reach the Run state.',
        cliHint: 'show wireless client summary',
        verificationCommand: 'show wireless client summary',
        expectedResult:
          'Associated wireless clients report Run state rather than stalling in Authenticating or IP Learn.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'Users on Floor 1 report strong signal bars (-55 dBm) on 2.4 GHz but experience severe packet loss and timeouts during meetings.',
        rootCause:
          'AP1 and AP2 were manually set to channels 2 and 4 with 40 MHz bonding, causing heavy adjacent-channel interference (ACI).',
        fix: 'Revert 2.4 GHz DCA width to 20 MHz and restrict channels to 1, 6, and 11 (preferring 5 GHz for conference rooms).',
      },
      {
        symptom:
          'VoIP phones connected to 5 GHz UNII-2 Extended drop calls simultaneously for about 60 seconds every afternoon.',
        rootCause:
          'A nearby weather radar sweep triggered DFS evacuation, forcing APs to vacate channel 120 and run CAC before resuming.',
        fix: 'Remove problematic radar-affected channels from the DCA allowed list and rely on non-DFS UNII-1 and UNII-3 channels for voice zones.',
      },
      {
        symptom:
          'A Wi-Fi 6E laptop connects smoothly to Corp-WiFi on 5 GHz but never detects or associates with the 6 GHz radio.',
        rootCause:
          'The WLAN is configured strictly for WPA2-PSK (or lacks PMF), which is prohibited on 6 GHz.',
        fix: 'Enable WPA3 (SAE or 802.1X with PMF mandatory) on the 6 GHz WLAN policy and verify PSC/RNR advertisement is active.',
      },
    ],
  },
};
