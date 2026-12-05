export type ViewId =
  | 'discover'
  | 'learning'
  | 'live'
  | 'saved'
  | 'certificates'
  | 'share'
  | 'design'
  | 'profile'
  | 'admin';

export type Role = 'learner' | 'instructor' | 'admin';

export interface OrgRole {
  id: string;
  key: string;
  name: string;
  description: string | null;
  builtin: boolean;
  permissionKeys: string[];
}
