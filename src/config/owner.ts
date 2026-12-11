export interface OwnerConfig {
  ownerName: string;
  grievanceName: string;
  grievanceEmail: string;
  grievanceResponseTime: string;
  securityEmail: string;
  productionDomain: string;
  governingLaw: string;
}

export const REQUIRED_OWNER_FIELDS: ReadonlyArray<keyof OwnerConfig> = [
  'ownerName',
  'grievanceName',
  'grievanceEmail',
  'grievanceResponseTime',
  'securityEmail',
  'productionDomain',
  'governingLaw',
];

// OWNER: fill all fields in OWNER_CONFIG before public launch so production builds
// (VERCEL_ENV=production or CI_STRICT_LEGAL=true) and security.txt generation succeed.
// Parental consent approach (verifiable consent rules before 13 May 2027) and governing
// law/liability wording require legal review — see docs/OWNER_ACTIONS.md.
export const OWNER_CONFIG: OwnerConfig = {
  ownerName: '',
  grievanceName: '',
  grievanceEmail: '',
  grievanceResponseTime: '',
  securityEmail: '',
  productionDomain: '',
  governingLaw: '',
};
