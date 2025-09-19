import { User, Request, UserRole } from '@/types';
import { subDays, formatISO } from 'date-fns';

export const USERS: User[] = [
  {
    id: 'user-1',
    name: 'Aarav Sharma',
    role: 'CEO NITI',
    avatarUrl: 'https://picsum.photos/seed/1/100/100',
  },
  {
    id: 'user-2',
    name: 'Priya Patel',
    role: 'State Advisor',
    avatarUrl: 'https://picsum.photos/seed/2/100/100',
  },
  {
    id: 'user-3',
    name: 'Rohan Mehta',
    role: 'State YP',
    avatarUrl: 'https://picsum.photos/seed/3/100/100',
  },
  {
    id: 'user-4',
    name: 'Saanvi Gupta',
    role: 'Division HOD',
    avatarUrl: 'https://picsum.photos/seed/4/100/100',
  },
  {
    id: 'user-5',
    name: 'Vihaan Kumar',
    role: 'Division YP',
    avatarUrl: 'https://picsum.photos/seed/5/100/100',
  },
  {
    id: 'user-6',
    name: 'Anika Singh',
    role: 'PMO Viewer',
    avatarUrl: 'https://picsum.photos/seed/6/100/100',
  },
];

export const USER_ROLES: UserRole[] = [
  'CEO NITI',
  'State Advisor',
  'State YP',
  'Division HOD',
  'Division YP',
  'PMO Viewer',
];

export const REQUESTS: Request[] = [
  {
    id: 'REQ-001',
    title: 'Quarterly Education Report Analysis',
    description: 'Please provide a consolidated report on the educational initiatives for Q2 2024.',
    createdBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 10)),
    dueDate: formatISO(subDays(new Date(), -5)),
    status: 'Pending Division YP',
    currentAssigneeId: 'user-5',
    state: 'Maharashtra',
    division: 'Education',
    auditTrail: [
      {
        id: 'aud-1-1',
        timestamp: formatISO(subDays(new Date(), 10)),
        userId: 'user-1',
        action: 'Created Request',
      },
    ],
  },
  {
    id: 'REQ-002',
    title: 'Healthcare Infrastructure Assessment',
    description: 'Detailed report required on the current state of healthcare infrastructure in rural areas.',
    createdBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 8)),
    dueDate: formatISO(subDays(new Date(), -2)),
    status: 'Pending Division HOD',
    currentAssigneeId: 'user-4',
    state: 'Uttar Pradesh',
    division: 'Healthcare',
    submittedData: {
      text: 'Initial data on hospital bed capacity and primary health center staffing has been compiled. File attached with raw numbers.',
      files: ['healthcare_data_v1.pdf'],
    },
    auditTrail: [
      {
        id: 'aud-2-1',
        timestamp: formatISO(subDays(new Date(), 8)),
        userId: 'user-1',
        action: 'Created Request',
      },
      {
        id: 'aud-2-2',
        timestamp: formatISO(subDays(new Date(), 5)),
        userId: 'user-5',
        action: 'Submitted Data',
        notes: 'Initial data compiled.',
      },
    ],
  },
  {
    id: 'REQ-003',
    title: 'Agricultural Yields & Water Usage',
    description: 'Analysis of crop yields vs. water consumption for the last two seasons.',
    createdBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 20)),
    dueDate: formatISO(subDays(new Date(), 10)),
    status: 'Completed',
    currentAssigneeId: 'user-1',
    state: 'Punjab',
    division: 'Agriculture',
    submittedData: {
      text: 'The full report on agricultural yields and water usage is complete and attached.',
      files: ['final_agri_report.pdf', 'yield_vs_water.xlsx'],
    },
    auditTrail: [
      { id: 'aud-3-1', timestamp: formatISO(subDays(new Date(), 20)), userId: 'user-1', action: 'Created Request' },
      { id: 'aud-3-2', timestamp: formatISO(subDays(new Date(), 18)), userId: 'user-5', action: 'Submitted Data' },
      { id: 'aud-3-3', timestamp: formatISO(subDays(new Date(), 16)), userId: 'user-4', action: 'Approved', notes: 'Looks good.' },
      { id: 'aud-3-4', timestamp: formatISO(subDays(new Date(), 14)), userId: 'user-3', action: 'Approved', notes: 'Forwarding to State Advisor.' },
      { id: 'aud-3-5', timestamp: formatISO(subDays(new Date(), 12)), userId: 'user-2', action: 'Approved', notes: 'All clear, sending to CEO.' },
      { id: 'aud-3-6', timestamp: formatISO(subDays(new Date(), 11)), userId: 'user-1', action: 'Reviewed & Completed' },
    ],
  },
  {
    id: 'REQ-004',
    title: 'Renewable Energy Project Status',
    description: 'Update on the progress of solar and wind farm installations in Gujarat.',
    createdBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 3)),
    dueDate: formatISO(subDays(new Date(), -10)),
    status: 'Pending State Advisor',
    currentAssigneeId: 'user-2',
    state: 'Gujarat',
    division: 'Energy',
    submittedData: {
      text: 'Phase 1 of solar panel installation is complete. HOD has approved the report.',
      files: ['solar_phase1.pdf'],
    },
    auditTrail: [
        { id: 'aud-4-1', timestamp: formatISO(subDays(new Date(), 3)), userId: 'user-1', action: 'Created Request' },
        { id: 'aud-4-2', timestamp: formatISO(subDays(new Date(), 2)), userId: 'user-5', action: 'Submitted Data' },
        { id: 'aud-4-3', timestamp: formatISO(subDays(new Date(), 1)), userId: 'user-4', action: 'Approved' },
        { id: 'aud-4-4', timestamp: formatISO(subDays(new Date(), 1)), userId: 'user-3', action: 'Approved' },
    ],
  },
    {
    id: 'REQ-005',
    title: 'Digital Literacy Program Impact',
    description: 'Assess the impact of the digital literacy program in rural Karnataka.',
    createdBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 15)),
    dueDate: formatISO(subDays(new Date(), 5)),
    status: 'Rejected',
    currentAssigneeId: 'user-5',
    state: 'Karnataka',
    division: 'Technology',
    submittedData: {
        text: 'The submitted data lacks key metrics on participant engagement.',
        files: ['digital_literacy_draft.pdf'],
    },
    auditTrail: [
        { id: 'aud-5-1', timestamp: formatISO(subDays(new Date(), 15)), userId: 'user-1', action: 'Created Request' },
        { id: 'aud-5-2', timestamp: formatISO(subDays(new Date(), 12)), userId: 'user-5', action: 'Submitted Data' },
        { id: 'aud-5-3', timestamp: formatISO(subDays(new Date(), 10)), userId: 'user-4', action: 'Rejected', notes: 'Inconsistent data. Please revise and resubmit with correct engagement metrics.' },
    ],
  },
];
