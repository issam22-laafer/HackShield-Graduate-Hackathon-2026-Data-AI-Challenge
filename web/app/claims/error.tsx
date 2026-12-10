'use client';

import { EngineOffline } from '@/features/claims/components/EngineOffline';

export default function ClaimsError({ retry }: { error: unknown; retry: () => void }) {
  return <EngineOffline retry={retry} />;
}
