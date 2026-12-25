import type { GoldenTopology } from '../../../types/troubleshooting-lab';
import { GOLDEN_ASSURANCE_AUTO } from './golden-assurance-auto';
import { GOLDEN_BGP_DUALHOMED } from './golden-bgp-dualhomed';
import { GOLDEN_BRANCH_SERVICES } from './golden-branch-services';
import { GOLDEN_CAMPUS_L2 } from './golden-campus-l2';
import { GOLDEN_DMVPN_SEC } from './golden-dmvpn-sec';
import { GOLDEN_EIGRP_REDIST } from './golden-eigrp-redist';
import { GOLDEN_MPLS_VRF } from './golden-mpls-vrf';
import { GOLDEN_OSPF_ENTERPRISE } from './golden-ospf-enterprise';

export const GOLDEN_TOPOLOGIES: GoldenTopology[] = [
  GOLDEN_CAMPUS_L2,
  GOLDEN_BRANCH_SERVICES,
  GOLDEN_OSPF_ENTERPRISE,
  GOLDEN_EIGRP_REDIST,
  GOLDEN_BGP_DUALHOMED,
  GOLDEN_MPLS_VRF,
  GOLDEN_DMVPN_SEC,
  GOLDEN_ASSURANCE_AUTO,
];

export const GOLDEN_TOPOLOGY_BY_ID: Record<string, GoldenTopology> =
  Object.fromEntries(GOLDEN_TOPOLOGIES.map((topology) => [topology.id, topology]));

export function getGoldenTopologyById(id: string): GoldenTopology | undefined {
  return GOLDEN_TOPOLOGY_BY_ID[id];
}
