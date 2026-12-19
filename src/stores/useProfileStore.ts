import { create } from 'zustand';
import { profileApi } from '@/api/profileApi';
import type { UserProfileDTO, UpdateProfileDTO } from '@/types/profile';
import { parseInterests, serializeInterests } from '@/types/profile';
import { ApiException } from '@/api/client';

interface ProfileState {
  profile: UserProfileDTO | null;
  interestTags: string[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;

  loadProfile: () => Promise<void>;
  saveProfile: (dto: UpdateProfileDTO) => Promise<void>;
  addInterestTag: (tag: string) => void;
  removeInterestTag: (tag: string) => void;
  setInterestTags: (tags: string[]) => void;
  resetProfile: () => void;
  clearError: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  interestTags: [],
  isLoading: false,
  isSaving: false,
  error: null,

  loadProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const profile = await profileApi.getMyProfile();
      const tags = parseInterests(profile.interests);
      set({ profile, interestTags: tags, isLoading: false });
    } catch (err) {
      const message =
        err instanceof ApiException ? err.message : 'Failed to load profile.';
      set({ isLoading: false, error: message });
    }
  },

  saveProfile: async (dto) => {
    set({ isSaving: true, error: null });
    try {
      // Serialize current interest tags into comma string
      const interests = serializeInterests(get().interestTags);
      const updated = await profileApi.updateMyProfile({ ...dto, interests });
      const tags = parseInterests(updated.interests);
      set({ profile: updated, interestTags: tags, isSaving: false });
    } catch (err) {
      const message =
        err instanceof ApiException ? err.message : 'Failed to save profile.';
      set({ isSaving: false, error: message });
      throw err;
    }
  },

  addInterestTag: (tag) => {
    const trimmed = tag.trim().toLowerCase();
    if (!trimmed) return;
    set((state) => {
      if (state.interestTags.includes(trimmed)) return state;
      return { interestTags: [...state.interestTags, trimmed] };
    });
  },

  removeInterestTag: (tag) =>
    set((state) => ({
      interestTags: state.interestTags.filter((t) => t !== tag),
    })),

  setInterestTags: (tags) => set({ interestTags: tags }),

  resetProfile: () =>
    set({
      profile: null,
      interestTags: [],
      isLoading: false,
      isSaving: false,
      error: null,
    }),

  clearError: () => set({ error: null }),
}));
