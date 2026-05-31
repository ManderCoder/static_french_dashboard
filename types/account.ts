export interface Account {
  id: string;
  rithmicAccountId: string;
  planCode: string;
  tier: string;
  stage: string;
  displayLabel: string;
  initialBalance: number;
  isActive: boolean;
  provisioningStatus: string;
  lifecycleStatus: string;
  createdAt: string;
}
