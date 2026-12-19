// ============================================================
// Profile Types
// ============================================================

export interface UserProfileDTO {
  profileId: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  /** Stored as comma-separated string in DB: "gaming,tech,music" */
  interests: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileDTO {
  displayName?: string;
  bio?: string | null;
  avatarUrl?: string | null;
  /** Must be sent as comma-separated string */
  interests?: string | null;
}

/**
 * Parse backend interests string → array of tag strings.
 * Handles two formats:
 *   - JSON array:       '["music","gaming"]' → ["music", "gaming"]
 *   - Comma-separated: 'music,gaming'        → ["music", "gaming"]
 */
export function parseInterests(raw?: string | null): string[] {
  if (!raw || !raw.trim()) return [];
  // Try JSON array first
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    // Fall through to comma-separated
  }
  return raw.split(',').map((t) => t.trim()).filter(Boolean);
}

/** Serialize array of tags -> comma-separated string for backend */
export function serializeInterests(tags: string[]): string {
  return tags.join(',');
}
