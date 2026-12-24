# Generic Lesson Authoring Template & Web AI Fetch Interface

Use this guide alongside [`src/lib/lesson-template.ts`](../src/lib/lesson-template.ts), [`src/lib/lesson-validator.ts`](../src/lib/lesson-validator.ts), and [`docs/lesson-authoring-guide.md`](./lesson-authoring-guide.md) when creating new Certopology lessons (manually or via external/web AI models such as Gemini) or when fetching lesson content efficiently from the website.

---

## 1. Web AI Lesson Fetch Interface (For Non-Local AI Models)

Standard HTML pages include navigation, client React bundles, and Tailwind markup that waste context tokens when fetched by web-based AI models (such as web Gemini, ChatGPT, or Claude). Certopology exposes dedicated, CORS-enabled (`Access-Control-Allow-Origin: *`), cacheable plain-text Markdown and JSON endpoints:

| Endpoint | Purpose |
| --- | --- |
| `GET /llms.txt` | Standard `llms.txt` discovery index listing all certifications, topics, counts, direct `.md`/`.txt`/`.json` URLs, and template endpoints. |
| `GET /llms-full.txt` | Full compact curriculum dump in one request (optional `?cert=ccnp-enarsi`, `?format=md\|compact`, `?sections=...`). |
| `GET /api/ai` | Machine-readable API catalog (`?format=json\|md`). |
| `GET /api/ai/lessons` | Searchable, filterable outline catalog (`?cert=`, `?domain=`, `?tag=`, `?q=`, `?include=outline\|summary\|full`, `?format=json\|md\|compact`). |
| `GET /api/ai/lessons/<topicId>.md` | Token-efficient Markdown for a single topic (also supports `.txt` compact digest and `.json`). |
| `GET /api/ai/lessons/<topicId>.md?part=2` | Scope to a single Part (`2`, `s2`, or `<topicId>-s2`) to save 70–85% tokens. |
| `GET /api/ai/lessons/<topicId>.md?lesson=2.1` | Scope to a single Lesson (`2.1`, `s2-l1`, or `<topicId>-s2-l1`). |
| `GET /api/ai/lessons/<topicId>.md?sections=lessons,diagrams` | Project only specific blocks (`overview,lessons,diagrams,cli,interactions,equipment,lab,docs`). |
| `GET /api/ai/template` | Generic lesson template, authoring rules, JSON Schema, and ready-to-paste Gemini prompt (`?format=md\|prompt\|schema\|json`). |
| `POST /api/ai/validate` | Validates a draft topic JSON against all QA rules, auto-generates visual diagrams, and returns normalized JSON + TypeScript module code. |
| `/ai` | Interactive Web UI to build scoped URLs, preview token counts, copy Gemini prompts, validate JSON drafts, and inspect live visual diagrams. |

Every response includes `X-Estimated-Tokens` and `X-Certopology-Format` headers. Text/Markdown endpoints serve `text/plain; charset=utf-8` so both browsers and web AI URL fetchers read them directly without triggering downloads; append `?download=1` (or `&download=1`) to any GET endpoint to download it as a file with a `Content-Disposition: attachment` filename header.

---

## 2. Generic Lesson Authoring Rules (Enforced Automatically)

All rules from [`docs/lesson-authoring-guide.md`](./lesson-authoring-guide.md) are enforced by [`src/lib/lesson-validator.ts`](../src/lib/lesson-validator.ts) (used by `npm run lessons:check`, `POST /api/ai/validate`, and the `/ai` Validator Studio):

- **Hierarchy & IDs:** 4–8 Parts (`<topicId>-s1..sN`), 2–8 focused Lessons per Part (`<partId>-l1..lM`). `createTopicFromTemplate()` assigns sequential IDs automatically when omitted.
- **Part Order:** Part 1 = Overview & fundamentals → Parts 2..N-1 = wire/message mechanisms then features/design → **Final Part = `"Troubleshooting & Failure Modes"`**.
- **Edge Cases:** `edgeCases` (3–8 items) are **only allowed in the final Troubleshooting part** (`troubleshootingPart`).
- **Lesson Anatomy:**
  1. Paragraph 1: what it is and why it exists.
  2. Subsequent paragraphs + optional `sequence`: step-by-step mechanics and Cisco IOS-XE defaults.
  3. `headerDiagrams`: one diagram per message/header/TLV/attribute/LSA covered.
  4. Optional `comparisonTable`, optional single `callout`, optional 2–4 `keyTakeaways`.
- **Prose & TypeScript Style:** Paragraphs ≤ 900 chars (2–5 sentences, ≤ ~110 words), plain technical English, no `!` outside backticks, no ALL-CAPS emphasis outside acronyms, no hype words, no `${`, commands/literals in backticks, single quotes + typographic apostrophe `’` in TypeScript.

---

## 3. Automatic Visual Diagram Creation

`src/lib/lesson-template.ts` automatically builds the exact visual diagram data consumed by `PacketHeaderDiagramCard` and `EquipmentInteractionDiagramCard` (`src/components/subject/ProtocolDiagrams.tsx`):

### Packet Header Diagrams (`definePacketHeaderDiagram`)
Provide `title`, `subtitle`, `encapsulationStack` (L2 → target item last), and `fields` in wire order with `name`, `bits`, `valueExample`, and `description`:
- **`offset` is auto-computed** from preceding field bit widths (`Byte 0`, `Bytes 4–7`, `Byte 22, bit 6`, `Bytes 0–2 (bits 0–19)`, `Bytes N+`).
- **`totalOverheadBytes` is auto-summed** from fixed-width fields (`24 bytes`, `20 bytes fixed + variable`).
- **`colorTone` is auto-assigned** semantically (`blue`, `emerald`, `amber`, `violet`, `cyan`, `rose`, `zinc`).
- **`id` is auto-generated** deterministically if omitted.

### Inter-Equipment Protocol Topology Diagrams (`defineEquipmentDiagram`)
Include one `equipmentDiagram` per topic (Part 1 or design part) with `nodes` (`id`, `label`, `role`) and `links` (`fromId`, `toId`, `label`, `protocol`, `bidirectional`):
- **`x` and `y` coordinates are auto-computed** in collision-safe 0–100 percentage space tuned for the `680×260` SVG canvas (`layout: 'auto' | 'linear' | 'hub-spoke' | 'diamond' | 'dual-tier' | 'ring' | 'grid'`).
- **`tone` is auto-assigned** semantically from device label/role (routers, switches, firewalls, hubs/RRs/servers, core/transit, WAN/clients).
- Explicit `x`, `y`, or `tone` overrides are always respected.

### Interactive Step-Ladder Lab Topologies
For multi-step interactive lab topologies (zones, multi-layer `IPsec ⊃ mGRE` tunnels, cumulative integrations), pair your topic with [`src/lib/topology-template.ts`](../src/lib/topology-template.ts) and [`docs/logical-topology-template.md`](./logical-topology-template.md).

---

## 4. Copy-Paste TypeScript Starter Template

```ts
import { createTopicFromTemplate } from '@/lib/lesson-template';

export const myTopic = createTopicFromTemplate({
  id: 'my-protocol-topic',
  certId: 'ccnp-enarsi',
  domainId: 'enarsi-d1',
  blueprintCode: '1.10',
  title: 'My Protocol Operations',
  subtitle: 'Packet Framing, State Machine, IOS-XE Configuration & Troubleshooting',
  summary: 'Concise overview of the protocol from wire headers through failure modes.',
  difficulty: 'Intermediate',
  estimatedMinutes: 45,
  protocolTags: ['Routing', 'Troubleshooting'],
  rfcReferences: ['RFC 5880'],
  sections: [
    {
      heading: 'Architecture & Wire Framing',
      summary: 'Introduce protocol roles and inspect the mandatory packet header.',
      content: ['One to three sentences stating what this part covers and why.'],
      equipmentDiagram: {
        title: 'Protocol Equipment Interaction',
        caption: 'Automatic collision-free SVG node placement and role coloring.',
        layout: 'auto',
        nodes: [
          { id: 'r1', label: 'Edge-R1', role: 'Primary Speaker' },
          { id: 'sw1', label: 'Core-SW', role: 'L2 Transit' },
          { id: 'r2', label: 'Core-R2', role: 'Peer Speaker' },
        ],
        links: [
          { fromId: 'r1', toId: 'sw1', label: 'Control / Echo', protocol: 'UDP 3784', bidirectional: true },
          { fromId: 'sw1', toId: 'r2', label: 'Single-Hop TTL 255', protocol: 'UDP 3784', bidirectional: true },
        ],
      },
      lessons: [
        {
          heading: 'Protocol Purpose & Transport',
          content: [
            'Paragraph 1 explains what the protocol is and why it exists.',
            'Paragraph 2 explains transport framing and IOS-XE default behavior.',
          ],
          keyTakeaways: ['Concise takeaway 1.', 'Concise takeaway 2.'],
        },
        {
          heading: 'Control Packet Header Layout',
          content: ['Walk through the wire header fields before inspecting state transitions.'],
          headerDiagrams: [
            {
              title: 'Control Header (24 Bytes)',
              subtitle: 'Wire fields in transmission order',
              encapsulationStack: ['Ethernet II', 'IPv4 (Protocol 17)', 'UDP (dst 3784)', 'Control Header'],
              fields: [
                { name: 'Version', bits: '8 bits', valueExample: '1', description: 'Protocol version.' },
                { name: 'Type', bits: '8 bits', valueExample: '1', description: 'Message opcode.' },
                { name: 'Length', bits: '16 bits', valueExample: '24', description: 'Total header length in bytes.' },
              ],
            },
          ],
        },
      ],
      keyTakeaways: ['Part 1 recap 1.', 'Part 1 recap 2.', 'Part 1 recap 3.'],
    },
    // Add Parts 2..N-1 here...
  ],
  troubleshootingPart: {
    summary: 'Isolate and resolve common misconfigurations and forwarding drops.',
    content: ['Verify session state first, then isolate filtering or timer failures.'],
    lessons: [
      {
        heading: 'Verification Workflow',
        content: ['Inspect neighbor state and registered clients with `show` commands.'],
      },
      {
        heading: 'Isolating Control vs. Data-Plane Drops',
        content: ['Distinguish ACL/uRPF drops from control-plane policing drops.'],
      },
    ],
    edgeCases: [
      {
        title: 'Control Packets Dropped by CoPP',
        triggerCondition: 'Restrictive CoPP policy drops protocol packets under burst load.',
        behavior: 'Repeated timeouts tear down adjacent routing protocols (Part 1).',
        remediation: 'Assign protocol UDP/TCP ports to a dedicated high-priority CoPP class.',
        relatedProtocol: 'CoPP',
      },
      // Add 2–7 more edge cases...
    ],
    keyTakeaways: ['Verify registration first.', 'Protect control ports in CoPP.', 'Check uRPF and ACL logs.'],
  },
});
```

---

## 5. Verification Commands

```bash
npm run typecheck
npm run lessons:check
npm run topology:check
npm run build
```
