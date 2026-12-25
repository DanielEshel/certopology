import type { Metadata } from 'next';
import { Gns3ManagerPage } from '@/components/gns3/Gns3ManagerPage';

export const metadata: Metadata = {
  title: 'GNS3 Labs Manager — Certopology',
  description:
    'Manage active local GNS3 labs, resume multi-step lab sessions, stop idle nodes, and bulk-clean orphaned Certopology projects.',
};

export default function Gns3Page() {
  return <Gns3ManagerPage />;
}
