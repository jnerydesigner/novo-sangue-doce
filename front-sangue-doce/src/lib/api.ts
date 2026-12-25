import type { BackendAuth } from "./backend-auth";

const API_URL =
  process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export type DiabetesType = "TYPE_1" | "TYPE_2" | "GESTATIONAL" | "OTHER" | "UNKNOWN";
export type UserRole = "ADMIN" | "USER";

export type User = {
  id: string;
  name: string;
  email: string;
  birthDate?: string;
  diabetesType: DiabetesType;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};
export type PendingInvite = {
  id: string;
  email: string | null;
  expiresAt: string;
  createdAt: string;
};

export type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  birthDate?: string;
  diabetesType?: DiabetesType;
};

export type LoginPayload = {
  email: string;
  password: string;
  rememberMe?: boolean;
};


export type RequestEmailLoginCodePayload = {
  email: string;
};

export type VerifyEmailLoginCodePayload = {
  email: string;
  code: string;
  rememberMe?: boolean;
};

export type UpdateProfilePayload = {
  name: string;
  birthDate?: string | null;
  diabetesType: DiabetesType;
};

export type SetPasswordPayload = {
  password: string;
};

export type UpdateAuthorProfilePayload = {
  bio?: string | null;
  role: string;
  socialMedia?: AuthorSocialMedia[];
};

export type CreateAuthorPayload = {
  name: string;
  slug: string;
  role: string;
  bio?: string | null;
  email?: string;
  socialMedia?: AuthorSocialMedia[];
  userId: string;
};

export type CreatePostCategoryPayload = {
  name: string;
  slug: string;
  color: PostAccentColor;
};

export type CreatePostTagPayload = {
  name: string;
  slug: string;
};

export type AuthProfile = {
  sub: string;
  name: string;
  email: string;
  avatarUrl?: string;
  birthDate?: string;
  diabetesType: string;
  role: UserRole;
  roles: UserRole[];
  passwordSetupRequired: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ReadingContext =
  | "FASTING"
  | "BEFORE_MEAL"
  | "AFTER_MEAL"
  | "BEDTIME"
  | "EXERCISE"
  | "MANUAL"
  | "RANDOM";

export type MeasurementSource = "MANUAL" | "SENSOR" | "IMPORT";

export type MeasurementNoteType =
  | "FASTING_WAKE_UP"
  | "BEFORE_BREAKFAST"
  | "AFTER_BREAKFAST"
  | "MORNING_RANDOM_CHECK"
  | "BEFORE_LUNCH"
  | "AFTER_LUNCH"
  | "AFTERNOON_RANDOM_CHECK"
  | "BEFORE_DINNER"
  | "AFTER_DINNER"
  | "BEFORE_SLEEP"
  | "NIGHT_RANDOM_CHECK"
  | "BEFORE_EXERCISE"
  | "AFTER_EXERCISE"
  | "FEELING_UNWELL"
  | "ROUTINE_CHECK"
  | "DAWN_RANDOM_CHECK";

export type Measurement = {
  id: string;
  userId: string;
  measuredAt: string;
  glucoseValueMgDl: number;
  readingContext: ReadingContext;
  source: MeasurementSource;
  noteType?: MeasurementNoteType;
  noteLabel?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateMeasurementPayload = {
  measuredAt: string;
  glucoseValueMgDl: number;
  readingContext?: ReadingContext;
  source?: MeasurementSource;
  noteType?: MeasurementNoteType;
  timeZone?: string;
};

type AuthenticatedApiParams = {
  credentials: BackendAuth;
};

export type MonthlyMeasurementReportDay = {
  date: string;
  day: number;
  measurements: Measurement[];
  summary: {
    averageGlucoseMgDl: number | null;
    totalMeasurements: number;
  };
};

export type MonthlyMeasurementReport = {
  userId: string;
  userAvatarUrl?: string;
  userName: string;
  year: number;
  month: number;
  period: {
    startDate: string;
    endDate: string;
  };
  excludedContexts: string[];
  summary: {
    averageGlucoseMgDl: number | null;
    daysWithMeasurements: number;
    totalMeasurements: number;
  };
  days: MonthlyMeasurementReportDay[];
};

export type PostAccentColor = "GREEN" | "TOMATO" | "BLUE";
export type PostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type AuthorSocialMedia = {
  name: string;
  slug: string;
  url: string;
  position?: number;
};

export type PostAuthor = {
  id: string;
  name: string;
  slug: string;
  role: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
  socialMedia: AuthorSocialMedia[];
  userId: string;
};

export type PostCategory = {
  id: string;
  name: string;
  slug: string;
  color: PostAccentColor;
};

export type PostTag = {
  id: string;
  name: string;
  slug: string;
};

export type PostContentBlock =
  | {
      type: "paragraph";
      content: string;
    }
  | {
      type: "heading";
      level: 2 | 3;
      content: string;
    }
  | {
      type: "quote";
      content: string;
    }
  | {
      type: "list";
      items: string[];
    }
  | {
      type: "ordered-list";
      items: string[];
    }
  | {
      type: "link";
      label?: string;
      text: string;
      href: string;
    }
  | {
      type: "image";
      src: string;
      alt?: string;
      caption?: string;
    }
  | {
      type: "callout";
      title: string;
      content: string;
    };

export type Post = {
  id: string;
  parentPostId?: string | null;
  version?: number;
  slug: string;
  title: string;
  excerpt: string;
  standfirst?: string | null;
  content: PostContentBlock[];
  status: PostStatus;
  featured: boolean;
  readingMinutes: number;
  coverImageUrl: string;
  coverImageAlt?: string | null;
  coverCaption?: string | null;
  verticalImageUrl?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  authorId: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
  author: PostAuthor;
  category: PostCategory;
  tags: PostTag[];
};

export type CreatePostPayload = {
  slug: string;
  title: string;
  excerpt: string;
  content: PostContentBlock[];
  status: PostStatus;
  featured?: boolean;
  readingMinutes: number;
  coverImageUrl: string;
  coverImageAlt?: string;
  coverCaption?: string;
  verticalImageUrl?: string;
  metaTitle?: string;
  metaDescription?: string;
  publishedAt?: string;
  authorId: string;
  categoryId: string;
  tagIds?: string[];
};

export type RecipeDifficulty = "EASY" | "MEDIUM" | "HARD";

export type RecipeIngredient = {
  quantity: number | null;
  unit: string | null;
  name: string;
  note?: string | null;
};

export type RecipeInstruction = {
  title?: string | null;
  description: string;
};

export type CreateRecipePayload = CreatePostPayload & {
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  servingSize?: string;
  difficulty: RecipeDifficulty;
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  caloriesKcal?: number;
  carbohydratesGrams?: number;
  fiberGrams?: number;
  proteinGrams?: number;
  fatGrams?: number;
  sodiumMg?: number;
};

export type Recipe = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: PostContentBlock[];
  status: PostStatus;
  featured: boolean;
  readingMinutes: number;
  coverImageUrl: string;
  thumbnailImageUrl?: string | null;
  coverImageAlt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  authorId: string;
  categoryId: string;
  author: PostAuthor;
  category: PostCategory;
  tags: PostTag[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  servingSize?: string | null;
  difficulty: RecipeDifficulty;
  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  caloriesKcal?: number | null;
  carbohydratesGrams?: number | null;
  fiberGrams?: number | null;
  proteinGrams?: number | null;
  fatGrams?: number | null;
  sodiumMg?: number | null;
  createdAt: string;
  updatedAt: string;
};

export type RecipeImportPreview = {
  recipe: {
    sourceUrl: string;
    sourceCanonicalUrl?: string | null;
    title: string;
    excerpt: string;
    coverImageSourceUrl?: string | null;
    prepMinutes: number;
    cookMinutes: number;
    servings: number;
    servingSize?: string | null;
    ingredients: Array<RecipeIngredient & { originalText: string }>;
    instructions: RecipeInstruction[];
    nutrition?: {
      caloriesKcal?: number | null;
      carbohydratesGrams?: number | null;
      fiberGrams?: number | null;
      proteinGrams?: number | null;
      fatGrams?: number | null;
      sodiumMg?: number | null;
    } | null;
  };
  confidence: "HIGH" | "MEDIUM" | "LOW";
  warnings: string[];
  fingerprint: string;
  extractor: string;
};

export type DeleteResponse = {
  ok: boolean;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type SocialPublicationStatus =
  | "PENDING"
  | "QUEUED"
  | "PROCESSING"
  | "GENERATING_TEXT"
  | "GENERATING_IMAGE"
  | "CONVERTING_IMAGE"
  | "UPLOADING_IMAGE"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "STANDBY";

export type SocialNetwork = "LINKEDIN" | "INSTAGRAM" | "FACEBOOK";
export type SocialPublicationResult = {
  status: "PUBLISHED";
  externalPostId: string | null;
  mediaUrn: string | null;
  publishedAt: string;
};
export type SocialPublicationGenerationMode =
  | "NEW_PUBLICATION"
  | "REGENERATE_TEXT"
  | "REGENERATE_IMAGE";

export type SocialPublication = {
  id: string;
  postId: string;
  status: SocialPublicationStatus;
  generationMode: SocialPublicationGenerationMode;
  parentPublicationId: string | null;
  imageEditInstruction: string | null;
  articleUrl: string | null;
  generatedContent: string | null;
  generatedHashtags: string[] | null;
  generatedShortTitle: string | null;
  generatedImageUrl: string | null;
  socialNetworks: SocialNetwork[];
  publicationResults: Partial<Record<SocialNetwork, SocialPublicationResult>>;
  scheduledPublishAt: string | null;
  scheduledSocialNetworks: SocialNetwork[];
  scheduledPublishJobId: string | null;
  textModel: string | null;
  imageModel: string | null;
  promptVersion: string | null;
  attemptCount: number;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
};

export type InstitutionalPublication = {
  id: string;
  title: string;
  content: string;
  hashtags: string[];
  imageKey: string;
  imageUrl: string;
  publicationResults: Partial<Record<SocialNetwork, SocialPublicationResult>>;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InstitutionalPublicationPayload = {
  title: string;
  content: string;
  hashtags: string[];
  imageKey: string;
  imageUrl: string;
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const message = await response.text();

    throw new ApiError(response.status, message || `Erro ${response.status} ao chamar a API.`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  auth: {
    requestEmailCode: (payload: RequestEmailLoginCodePayload) =>
      apiFetch<{ ok: true }>("/auth/email-code/request", {
        method: "POST",
        body: payload,
      }),
    profile: (credentials: BackendAuth) =>
      apiFetch<AuthProfile>("/auth/profile", {
        headers: {
          ...credentials,
        },
      }),
    updateProfile: (payload: UpdateProfilePayload, credentials: BackendAuth) =>
      apiFetch<{ access_token?: string; profile: AuthProfile }>("/auth/profile", {
        headers: {
          ...credentials,
        },
        method: "PATCH",
        body: payload,
      }),
    setPassword: (payload: SetPasswordPayload, credentials: BackendAuth) =>
      apiFetch<{ access_token?: string; profile: AuthProfile }>("/auth/password", {
        headers: {
          ...credentials,
        },
        method: "PATCH",
        body: payload,
      }),
  },
  users: {
    create: (payload: CreateUserPayload) =>
      apiFetch<User>("/users", {
        method: "POST",
        body: payload,
      }),
    list: (params: AuthenticatedApiParams) =>
      apiFetch<User[]>("/users", {
        headers: {
          ...params.credentials,
        },
      }),
    get: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<User>(`/users/${id}`, {
        headers: {
          ...params.credentials,
        },
      }),
    getEmail: (email: string, params: AuthenticatedApiParams) =>
      apiFetch<User>(`/users/search?email=${encodeURIComponent(email)}`, {
        headers: {
          ...params.credentials,
        },
      }),
  },
  invites: {
    list: (params: AuthenticatedApiParams) =>
      apiFetch<PendingInvite[]>("/invites", {
        headers: { ...params.credentials },
      }),
    resend: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<PendingInvite>(`/invites/${id}/resend`, {
        method: "POST",
        headers: { ...params.credentials },
      }),
  },
  measurements: {
    create: (payload: CreateMeasurementPayload, params: AuthenticatedApiParams) =>
      apiFetch<Measurement>("/measurements", {
        headers: {
          ...params.credentials,
        },
        method: "POST",
        body: payload,
      }),
    list: (params: AuthenticatedApiParams & { startDate?: string; endDate?: string }) => {
      const searchParams = new URLSearchParams();

      if (params.startDate) {
        searchParams.set("startDate", params.startDate);
      }

      if (params.endDate) {
        searchParams.set("endDate", params.endDate);
      }

      const query = searchParams.toString();

      return apiFetch<Measurement[]>(`/measurements${query ? `?${query}` : ""}`, {
        headers: {
          ...params.credentials,
        },
      });
    },
    get: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<Measurement>(`/measurements/${id}`, {
        headers: {
          ...params.credentials,
        },
      }),
    today: (params: AuthenticatedApiParams & { timeZone?: string }) => {
      const searchParams = new URLSearchParams();

      if (params.timeZone) {
        searchParams.set("timeZone", params.timeZone);
      }

      const query = searchParams.toString();

      return apiFetch<Measurement[]>(`/measurements/today${query ? `?${query}` : ""}`, {
        headers: {
          ...params.credentials,
        },
      });
    },
    monthlyReport: (
      params: AuthenticatedApiParams & {
        endDate?: string;
        month?: number;
        startDate?: string;
        year?: number;
      },
    ) => {
      const searchParams = new URLSearchParams();

      if (params.year) {
        searchParams.set("year", String(params.year));
      }

      if (params.month) {
        searchParams.set("month", String(params.month));
      }

      if (params.startDate) {
        searchParams.set("startDate", params.startDate);
      }

      if (params.endDate) {
        searchParams.set("endDate", params.endDate);
      }

      return apiFetch<MonthlyMeasurementReport>(
        `/measurements/reports/monthly?${searchParams.toString()}`,
        {
          headers: {
            ...params.credentials,
          },
        },
      );
    },
  },
  posts: {
    list: (params: { page?: number; limit?: number } = {}) => {
      const searchParams = new URLSearchParams();

      if (params.page) {
        searchParams.set("page", String(params.page));
      }

      if (params.limit) {
        searchParams.set("limit", String(params.limit));
      }

      const query = searchParams.toString();

      return apiFetch<PaginatedResponse<Post>>(`/posts${query ? `?${query}` : ""}`);
    },
    create: (payload: CreatePostPayload, params: AuthenticatedApiParams) =>
      apiFetch<Post>("/posts", {
        headers: {
          ...params.credentials,
        },
        method: "POST",
        body: payload,
      }),
    adminList: (params: AuthenticatedApiParams & { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();

      if (params.page) {
        searchParams.set("page", String(params.page));
      }

      if (params.limit) {
        searchParams.set("limit", String(params.limit));
      }

      const query = searchParams.toString();

      return apiFetch<PaginatedResponse<Post>>(`/posts/admin${query ? `?${query}` : ""}`, {
        headers: {
          ...params.credentials,
        },
      });
    },
    update: (id: string, payload: CreatePostPayload, params: AuthenticatedApiParams) =>
      apiFetch<Post>(`/posts/${id}`, {
        headers: {
          ...params.credentials,
        },
        method: "PATCH",
        body: payload,
      }),
    createDraft: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<Post>(`/posts/${id}/draft`, {
        headers: { ...params.credentials },
        method: "POST",
      }),
    publishDraft: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<Post>(`/posts/${id}/publish-draft`, {
        headers: { ...params.credentials },
        method: "POST",
      }),
    delete: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<DeleteResponse>(`/posts/${id}`, {
        headers: {
          ...params.credentials,
        },
        method: "DELETE",
      }),
    get: (id: string, params?: AuthenticatedApiParams) =>
      apiFetch<Post>(`/posts/${id}`, {
        headers: params
          ? {
              ...params.credentials,
            }
          : undefined,
      }),
    listByAuthor: (authorId: string) => apiFetch<Post[]>(`/posts/authors/${authorId}`),
    getBySlug: (slug: string) => apiFetch<Post>(`/posts/slug/${slug}`),
    categories: () => apiFetch<PostCategory[]>("/posts/categories"),
    createCategory: (payload: CreatePostCategoryPayload, params: AuthenticatedApiParams) =>
      apiFetch<PostCategory>("/posts/categories", {
        headers: {
          ...params.credentials,
        },
        method: "POST",
        body: payload,
      }),
    updateCategory: (
      id: string,
      payload: CreatePostCategoryPayload,
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<PostCategory>(`/posts/categories/${id}`, {
        headers: {
          ...params.credentials,
        },
        method: "PATCH",
        body: payload,
      }),
    tags: () => apiFetch<PostTag[]>("/posts/tags"),
    createTag: (payload: CreatePostTagPayload, params: AuthenticatedApiParams) =>
      apiFetch<PostTag>("/posts/tags", {
        headers: {
          ...params.credentials,
        },
        method: "POST",
        body: payload,
      }),
    updateTag: (id: string, payload: CreatePostTagPayload, params: AuthenticatedApiParams) =>
      apiFetch<PostTag>(`/posts/tags/${id}`, {
        headers: {
          ...params.credentials,
        },
        method: "PATCH",
        body: payload,
      }),
  },
  recipes: {
    list: (params: { page?: number; limit?: number } = {}) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      const query = searchParams.toString();
      return apiFetch<PaginatedResponse<Recipe>>(`/recipes${query ? `?${query}` : ""}`);
    },
    adminList: (params: AuthenticatedApiParams & { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      const query = searchParams.toString();
      return apiFetch<PaginatedResponse<Recipe>>(`/recipes/admin${query ? `?${query}` : ""}`, {
        headers: { ...params.credentials },
      });
    },
    create: (payload: CreateRecipePayload, params: AuthenticatedApiParams) =>
      apiFetch<Recipe>("/recipes", {
        headers: { ...params.credentials },
        method: "POST",
        body: payload,
      }),
    update: (id: string, payload: CreateRecipePayload, params: AuthenticatedApiParams) =>
      apiFetch<Recipe>(`/recipes/${id}`, {
        headers: { ...params.credentials },
        method: "PATCH",
        body: payload,
      }),
    delete: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<DeleteResponse>(`/recipes/${id}`, {
        headers: { ...params.credentials },
        method: "DELETE",
      }),
    get: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<Recipe>(`/recipes/${id}`, {
        headers: { ...params.credentials },
      }),
    getBySlug: (slug: string) => apiFetch<Recipe>(`/recipes/slug/${slug}`),
    importFromUrl: (url: string, params: AuthenticatedApiParams) =>
      apiFetch<RecipeImportPreview>("/recipes/import", {
        headers: { ...params.credentials },
        method: "POST",
        body: { url },
      }),
    authors: () => apiFetch<PostAuthor[]>("/recipes/authors"),
    categories: () => apiFetch<PostCategory[]>("/recipes/categories"),
    tags: () => apiFetch<PostTag[]>("/recipes/tags"),
  },
  socialPublications: {
    publishLinkedin: (
      payload: { postId?: string; socialPublicationId?: string },
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<{
        postId: string;
        socialPublicationId: string;
        linkedinPostId: string | null;
        linkedinImageUrn: string;
        status: "PUBLISHED";
      }>("/publish/linkedin", {
        headers: { ...params.credentials },
        method: "POST",
        body: payload,
      }),
    publishInstagram: (
      payload: { postId?: string; socialPublicationId?: string },
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<{
        postId: string;
        socialPublicationId: string;
        instagramMediaId: string | null;
        instagramContainerId: string;
        status: "PUBLISHED";
      }>("/publish/instagram", {
        headers: { ...params.credentials },
        method: "POST",
        body: payload,
      }),
    list: (params: AuthenticatedApiParams & { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();

      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));

      const query = searchParams.toString();

      return apiFetch<PaginatedResponse<SocialPublication>>(
        `/social-publications/publications${query ? `?${query}` : ""}`,
        { headers: { ...params.credentials } },
      );
    },
    retry: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<{ id: string; postId: string; status: SocialPublicationStatus; message: string }>(
        `/social-publications/social-publications/${id}/retry`,
        {
          headers: { ...params.credentials },
          method: "POST",
        },
      ),
    generate: (
      payload: {
        postId: string;
        generationMode: SocialPublicationGenerationMode;
        parentPublicationId?: string;
        imageEditInstruction?: string;
      },
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<{ id: string; postId: string; status: SocialPublicationStatus; message: string }>(
        "/social-publications/posts/social-transform",
        {
          headers: { ...params.credentials },
          method: "POST",
          body: payload,
        },
      ),
    update: (
      id: string,
      payload: { description: string; socialNetworks: SocialNetwork[] },
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<SocialPublication>(`/social-publications/social-publications/${id}`, {
        headers: { ...params.credentials },
        method: "PATCH",
        body: payload,
      }),
    schedule: (
      id: string,
      payload: { scheduledPublishAt?: string; socialNetworks: SocialNetwork[] },
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<SocialPublication>(`/social-publications/social-publications/${id}/schedule`, {
        headers: { ...params.credentials },
        method: "POST",
        body: payload,
      }),
  },
  institutionalPublications: {
    list: (params: AuthenticatedApiParams & { page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      const query = searchParams.toString();

      return apiFetch<PaginatedResponse<InstitutionalPublication>>(
        `/institutional-publications${query ? `?${query}` : ""}`,
        { headers: { ...params.credentials } },
      );
    },
    create: (payload: InstitutionalPublicationPayload, params: AuthenticatedApiParams) =>
      apiFetch<InstitutionalPublication>("/institutional-publications", {
        headers: { ...params.credentials },
        method: "POST",
        body: payload,
      }),
    update: (
      id: string,
      payload: InstitutionalPublicationPayload,
      params: AuthenticatedApiParams,
    ) =>
      apiFetch<InstitutionalPublication>(`/institutional-publications/${id}`, {
        headers: { ...params.credentials },
        method: "PATCH",
        body: payload,
      }),
    publishLinkedin: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<InstitutionalPublication>(`/institutional-publications/${id}/publish/linkedin`, {
        headers: { ...params.credentials },
        method: "POST",
      }),
  },
  postBanners: {
    generateRecipe: (recipeId: string, style: "infographic" | "photo", params: AuthenticatedApiParams) =>
      apiFetch<{ jobId: string; recipeId: string; status: "queued" }>(
        `/post-banners/recipes/${recipeId}/generate`,
        { headers: { ...params.credentials }, method: "POST", body: { style } },
      ),
    generate: (postId: string, params: AuthenticatedApiParams) =>
      apiFetch<{ jobId: string; postId: string; status: "queued" }>(
        `/post-banners/posts/${postId}/generate`,
        {
          headers: { ...params.credentials },
          method: "POST",
        },
      ),
    status: (jobId: string, params: AuthenticatedApiParams) =>
      apiFetch<{
        jobId: string;
        status: "queued" | "processing" | "completed" | "failed";
        progress: number;
        result?: { coverImageAlt: string; coverImageUrl: string; postId: string };
        message?: string;
      }>(`/post-banners/jobs/${jobId}`, {
        headers: { ...params.credentials },
      }),
  },
  authors: {
    list: (params: AuthenticatedApiParams) =>
      apiFetch<PostAuthor[]>("/authors", {
        headers: {
          ...params.credentials,
        },
      }),
    create: (payload: CreateAuthorPayload, params: AuthenticatedApiParams) =>
      apiFetch<PostAuthor>("/authors", {
        headers: {
          ...params.credentials,
        },
        method: "POST",
        body: payload,
      }),
    me: (params: AuthenticatedApiParams) =>
      apiFetch<PostAuthor>("/authors/me", {
        headers: {
          ...params.credentials,
        },
      }),
    updateMe: (payload: UpdateAuthorProfilePayload, params: AuthenticatedApiParams) =>
      apiFetch<PostAuthor>("/authors/me", {
        headers: {
          ...params.credentials,
        },
        method: "PATCH",
        body: payload,
      }),
    get: (id: string, params: AuthenticatedApiParams) =>
      apiFetch<PostAuthor>(`/authors/${id}`, {
        headers: {
          ...params.credentials,
        },
      }),
    getBySlug: (slug: string) => apiFetch<PostAuthor>(`/authors/slug/${slug}`),
    searchByEmail: (email: string, params: AuthenticatedApiParams) =>
      apiFetch<PostAuthor>(`/authors/search?email=${encodeURIComponent(email)}`, {
        headers: {
          ...params.credentials,
        },
      }),
  },
};
