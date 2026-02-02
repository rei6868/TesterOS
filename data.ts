import { Folder, Note, Task } from './types';

export const INITIAL_FOLDERS: Folder[] = [
  { id: 'p1', name: 'App Rewrite', type: 'project' },
  { id: 'p2', name: 'Q4 Performance', type: 'project' },
  { id: 'a1', name: 'Automation Standards', type: 'area' },
  { id: 'a2', name: 'Hiring Guidelines', type: 'area' },
  { id: 'r1', name: 'Test Data Scripts', type: 'resource' },
  { id: 'r2', name: 'Environment Configs', type: 'resource' },
  { id: 'z1', name: 'Legacy Docs', type: 'archive' },
];

export const INITIAL_TASKS: Task[] = [
  { id: '1', key: 'NCOP-101', title: 'Login Flow Animation Bug', type: 'bug', points: 2, status: 'pool' },
  { id: '2', key: 'NCOP-124', title: 'User Profile Settings', type: 'story', points: 5, status: 'pool' },
  { id: '3', key: 'NCOP-155', title: 'API Error Handling', type: 'story', points: 3, status: 'pool' },
  { id: '4', key: 'NCOP-192', title: 'Fix CSS Grid on Mobile', type: 'bug', points: 1, status: 'pool' },
  { id: '5', key: 'NCOP-201', title: 'Payment Gateway Integration', type: 'story', points: 8, status: 'pool' },
  { id: '6', key: 'NCOP-204', title: 'Update dependencies', type: 'story', points: 1, status: 'pool' },
  { id: '7', key: 'NCOP-210', title: 'Refactor Auth Provider', type: 'story', points: 5, status: 'assigned', assignedDate: '2023-10-23' },
  { id: '8', key: 'NCOP-211', title: 'Typo in header', type: 'bug', points: 0.5, status: 'assigned', assignedDate: '2023-10-23' },
];

export const INITIAL_NOTES: Note[] = [
  { 
    id: 'n1', 
    folderId: 'a1', 
    title: 'Naming Conventions v2', 
    icon: '📏',
    coverImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
    updatedAt: '2h ago',
    blocks: [
      { id: 'b1', type: 'paragraph', content: 'All test ids should follow the pattern `[page]-[element]-[action]`.' },
      { id: 'b2', type: 'h2', content: 'Examples' },
      { id: 'b3', type: 'bullet', content: 'login-btn-submit' },
      { id: 'b4', type: 'bullet', content: 'dashboard-widget-sales' },
      { id: 'b5', type: 'callout', content: 'See [[n2]] for Cypress specifics.' },
      { id: 'b6', type: 'paragraph', content: 'Refer to ticket NCOP-124 for the latest updates on this standard.' }
    ]
  },
  { 
    id: 'n2', 
    folderId: 'a1', 
    title: 'Cypress Best Practices', 
    icon: '⚡️',
    updatedAt: '1d ago',
    blocks: [
        { id: 'c1', type: 'h1', content: 'Core Rules' },
        { id: 'c2', type: 'check', content: 'Avoid cy.wait(number)', checked: true },
        { id: 'c3', type: 'check', content: 'Use cy.intercept for network calls', checked: true },
        { id: 'c4', type: 'check', content: 'Keep tests isolated', checked: false },
        { id: 'c5', type: 'code', content: 'cy.get("[data-testid=submit]").click()' }
    ]
  },
  { 
    id: 'n3', 
    folderId: 'p1', 
    title: 'Migration Strategy', 
    icon: '🚀',
    updatedAt: '3d ago',
    blocks: [
        { id: 'd1', type: 'h1', content: 'Phase 1: Auth' },
        { id: 'd2', type: 'paragraph', content: 'We will migrate the auth module first.' },
        { id: 'd3', type: 'callout', content: 'Warning: This affects NCOP-210 directly.' }
    ]
  },
];
