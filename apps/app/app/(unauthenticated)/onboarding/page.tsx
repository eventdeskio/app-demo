// apps/app/app/(unauthenticated)/onboarding/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useOrganizationList, useUser } from '@repo/auth/client';
import { useRouter } from 'next/navigation';

export default function OnboardingPage() {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const { createOrganization, setActive, isLoaded, userMemberships } = useOrganizationList();

  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If not signed in, send to sign-in
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace('/sign-in');
    }
  }, [isLoaded, isSignedIn, router]);

  // If user already has a membership, skip onboarding
  const hasMembership = useMemo(
    () => (userMemberships?.data?.length ?? 0) > 0,
    [userMemberships]
  );

  useEffect(() => {
    if (!isLoaded) return;
    if (hasMembership) {
      router.replace('/');
    }
  }, [isLoaded, hasMembership, router]);

  const onApply = async () => {
    if (!isLoaded || loading) return;
    setError(null);

    const name = orgName.trim();
    if (!name) {
      setError('Please enter an organization name.');
      return;
    }

    try {
      setLoading(true);
      const org = await createOrganization({ name });
      await setActive({ organization: org });
      router.replace('/');
    } catch {
      setError('Failed to create organization. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-12">
      <h1 className="text-2xl font-semibold mb-4">Create your organization</h1>
      <p className="mb-6">You need an organization to continue.</p>

      <div className="mb-3">
        <label htmlFor="org-name" className="mb-1 block text-sm font-medium">
          Organization name
        </label>
        <input
          id="org-name"
          type="text"
          value={orgName}
          onChange={(e) => setOrgName(e.target.value)}
          placeholder="e.g. Acme Events"
          disabled={loading || !isLoaded}
          className="w-full rounded border px-3 py-2 disabled:opacity-50"
        />
      </div>

      <button
        onClick={onApply}
        disabled={loading || !isLoaded}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create organization'}
      </button>

      {error ? <p className="mt-4 text-red-600">{error}</p> : null}
    </div>
  );
}
