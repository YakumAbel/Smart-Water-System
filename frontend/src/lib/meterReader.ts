import { getMeterReaderProfiles } from "@/lib/resources";
import type { AuthUser } from "@/types/auth";
import type { MeterReaderProfile } from "@/types/resources";

export async function getCurrentMeterReaderProfile(
  user: AuthUser | null
): Promise<MeterReaderProfile | null> {
  if (!user) return null;

  const profiles = await getMeterReaderProfiles({
    page_size: 100,
  });

  const matchingProfile =
    profiles.results.find((profile) => profile.user.id === user.id) || null;

  return matchingProfile;
}
