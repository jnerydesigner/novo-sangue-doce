import { PostEntity } from "@app/posts/entities/post.entity";
import {
  type PaginatedPosts,
  PostAlreadyExistsError,
  type PostImageRecord,
  type PostPaginationParams,
  PostRelationNotFoundError,
  type PostRepository,
  PostTaxonomyAlreadyExistsError,
  type UpdatePostImageMetadata,
} from "@app/posts/repositories/post.repository";
import type {
  PersistedPostEntityProps,
  PublicPostCategory,
  PublicPostTag,
} from "@app/posts/types/posts.type";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma.service";
import { randomUUID } from "node:crypto";

const postInclude = {
  author: {
    include: {
      socialMedia: {
        orderBy: [{ position: "asc" as const }, { name: "asc" as const }],
      },
      user: {
        select: {
          avatarUrl: true,
        },
      },
    },
  },
  category: true,
  tags: {
    include: {
      tag: true,
    },
  },
} satisfies Prisma.PostInclude;

type PostRecord = Prisma.PostGetPayload<{ include: typeof postInclude }>;

@Injectable()
export class PrismaPostsRepository implements PostRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(post: PostEntity): Promise<PostEntity> {
    const payload = post.toPersistence();
    const tagIds = post.getTagIds();

    try {
      const createdPost = await this.prisma.post.create({
        data: {
          ...payload,
          content: payload.content as Prisma.InputJsonValue,
        },
      });

      if (tagIds.length > 0) {
        await this.prisma.postTagRelation.createMany({
          data: tagIds.map((tagId) => ({
            postId: createdPost.id,
            tagId,
          })),
          skipDuplicates: true,
        });
      }

      const postWithRelations = await this.findById(createdPost.id);

      if (!postWithRelations) {
        throw new PostRelationNotFoundError();
      }

      return postWithRelations;
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new PostAlreadyExistsError();
      }

      if (this.isForeignKeyError(error) || this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async update(id: string, post: PostEntity): Promise<PostEntity> {
    const payload = post.toPersistence();
    const tagIds = post.getTagIds();

    try {
      const postWithRelations = await this.prisma.$transaction(async (tx) => {
        const current = await tx.post.findUnique({ where: { id } });
        if (!current) throw new PostRelationNotFoundError();

        await tx.post.update({
          where: { id },
          data: {
            ...payload,
            ...(current.parentPostId
              ? {
                  slug: current.slug,
                  publishedAt: null,
                }
              : {}),
            content: payload.content as Prisma.InputJsonValue,
          },
        });

        await tx.postTagRelation.deleteMany({
          where: { postId: id },
        });

        if (tagIds.length > 0) {
          await tx.postTagRelation.createMany({
            data: tagIds.map((tagId) => ({
              postId: id,
              tagId,
            })),
            skipDuplicates: true,
          });
        }

        return tx.post.findUnique({
          where: { id },
          include: postInclude,
        });
      });

      if (!postWithRelations) {
        throw new PostRelationNotFoundError();
      }

      return this.toEntity(postWithRelations);
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new PostAlreadyExistsError();
      }

      if (this.isForeignKeyError(error) || this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.post.delete({
        where: { id },
      });
    } catch (error) {
      if (this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async findAll(params: PostPaginationParams): Promise<PaginatedPosts> {
    const skip = (params.page - 1) * params.limit;
    const [posts, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        include: postInclude,
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        where: { status: "PUBLISHED", parentPostId: null },
        skip,
        take: params.limit,
      }),
      this.prisma.post.count({ where: { status: "PUBLISHED", parentPostId: null } }),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / params.limit));

    return {
      data: posts.map((post) => this.toEntity(post)),
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages,
        hasNextPage: params.page < totalPages,
        hasPreviousPage: params.page > 1,
      },
    };
  }

  async findAllAdmin(params: PostPaginationParams): Promise<PaginatedPosts> {
    const skip = (params.page - 1) * params.limit;
    const [posts, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        include: postInclude,
        orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
        skip,
        take: params.limit,
        where: { parentPostId: null },
      }),
      this.prisma.post.count({ where: { parentPostId: null } }),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / params.limit));

    return {
      data: posts.map((post) => this.toEntity(post)),
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages,
        hasNextPage: params.page < totalPages,
        hasPreviousPage: params.page > 1,
      },
    };
  }

  async findCategories(): Promise<PublicPostCategory[]> {
    return this.prisma.postCategory.findMany({
      orderBy: { name: "asc" },
    });
  }

  async createCategory(category: PublicPostCategory): Promise<PublicPostCategory> {
    try {
      return await this.prisma.postCategory.create({
        data: {
          color: category.color,
          name: category.name,
          slug: category.slug,
        },
      });
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new PostTaxonomyAlreadyExistsError();
      }

      throw error;
    }
  }

  async createTag(tag: PublicPostTag): Promise<PublicPostTag> {
    try {
      return await this.prisma.postTag.create({
        data: {
          name: tag.name,
          slug: tag.slug,
        },
      });
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new PostTaxonomyAlreadyExistsError();
      }

      throw error;
    }
  }

  async updateCategory(id: string, category: PublicPostCategory): Promise<PublicPostCategory> {
    try {
      return await this.prisma.postCategory.update({
        data: {
          color: category.color,
          name: category.name,
          slug: category.slug,
        },
        where: { id },
      });
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new PostTaxonomyAlreadyExistsError();
      }

      if (this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async updateTag(id: string, tag: PublicPostTag): Promise<PublicPostTag> {
    try {
      return await this.prisma.postTag.update({
        data: {
          name: tag.name,
          slug: tag.slug,
        },
        where: { id },
      });
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new PostTaxonomyAlreadyExistsError();
      }

      if (this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async findTags(): Promise<PublicPostTag[]> {
    return this.prisma.postTag.findMany({
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string): Promise<PostEntity | null> {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: postInclude,
    });

    return post ? this.toEntity(post) : null;
  }

  async findBySlug(slug: string): Promise<PostEntity | null> {
    const post = await this.prisma.post.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: postInclude,
    });

    return post ? this.toEntity(post) : null;
  }

  async findAnyBySlug(slug: string): Promise<PostEntity | null> {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: postInclude,
    });

    return post ? this.toEntity(post) : null;
  }

  async findDraftForPost(postId: string): Promise<PostEntity | null> {
    const draft = await this.prisma.post.findFirst({
      where: { parentPostId: postId, status: "DRAFT" },
      orderBy: { version: "desc" },
      include: postInclude,
    });

    return draft ? this.toEntity(draft) : null;
  }

  async createDraftFromPost(postId: string): Promise<PostEntity> {
    const draft = await this.prisma.$transaction(async (tx) => {
      const original = await tx.post.findUnique({
        where: { id: postId },
        include: { tags: true },
      });

      if (!original) throw new PostRelationNotFoundError();

      const existing = await tx.post.findFirst({
        where: { parentPostId: postId, status: "DRAFT" },
        include: postInclude,
      });
      if (existing) {
        if (existing.slug.includes("--draft-")) {
          return tx.post.update({
            where: { id: existing.id },
            data: { slug: existing.slug.replace("--draft-", "-draft-") },
            include: postInclude,
          });
        }
        return existing;
      }

      const created = await tx.post.create({
        data: {
          slug: `${original.slug}-draft-${randomUUID()}`,
          title: original.title,
          excerpt: original.excerpt,
          standfirst: original.standfirst,
          content: original.content as Prisma.InputJsonValue,
          status: "DRAFT",
          featured: original.featured,
          readingMinutes: original.readingMinutes,
          coverImageUrl: original.coverImageUrl,
          coverImageAlt: original.coverImageAlt,
          coverCaption: original.coverCaption,
          verticalImageUrl: original.verticalImageUrl,
          metaTitle: original.metaTitle,
          metaDescription: original.metaDescription,
          publishedAt: null,
          authorId: original.authorId,
          categoryId: original.categoryId,
          parentPostId: original.id,
          version: original.version + 1,
          tags: { create: original.tags.map((tag) => ({ tagId: tag.tagId })) },
        },
        include: postInclude,
      });

      return created;
    });

    return this.toEntity(draft);
  }

  async publishDraft(draftId: string): Promise<PostEntity> {
    const published = await this.prisma.$transaction(async (tx) => {
      const draft = await tx.post.findUnique({ where: { id: draftId } });
      if (!draft?.parentPostId) throw new PostRelationNotFoundError();

      const current = await tx.post.findUnique({ where: { id: draft.parentPostId } });
      if (!current) throw new PostRelationNotFoundError();
      const slug = draft.title === current.title ? current.slug : draft.title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      if (!slug) throw new PostRelationNotFoundError();

      const original = await tx.post.update({
        where: { id: draft.parentPostId },
        data: {
          title: draft.title,
          slug,
          excerpt: draft.excerpt,
          standfirst: draft.standfirst,
          content: draft.content as Prisma.InputJsonValue,
          featured: draft.featured,
          readingMinutes: draft.readingMinutes,
          coverImageUrl: draft.coverImageUrl,
          coverImageAlt: draft.coverImageAlt,
          coverCaption: draft.coverCaption,
          verticalImageUrl: draft.verticalImageUrl,
          categoryId: draft.categoryId,
          version: { increment: 1 },
          status: "PUBLISHED",
        },
      });

      await tx.postTagRelation.deleteMany({ where: { postId: original.id } });
      const draftTags = await tx.postTagRelation.findMany({ where: { postId: draft.id } });
      if (draftTags.length) {
        await tx.postTagRelation.createMany({
          data: draftTags.map((tag) => ({ postId: original.id, tagId: tag.tagId })),
          skipDuplicates: true,
        });
      }
      await tx.post.delete({ where: { id: draft.id } });
      return tx.post.findUnique({ where: { id: original.id }, include: postInclude });
    });

    if (!published) throw new PostRelationNotFoundError();
    return this.toEntity(published);
  }

  async deleteDraft(draftId: string): Promise<void> {
    await this.prisma.post.delete({ where: { id: draftId } });
  }

  async findByAuthorId(authorId: string): Promise<PostEntity[]> {
    const posts = await this.prisma.post.findMany({
      where: { authorId, status: "PUBLISHED" },
      include: postInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });

    return posts.map((post) => this.toEntity(post));
  }

  async updatePostCoverImage(
    postId: string,
    imageUrl: string,
    imageAlt?: string,
  ): Promise<PostEntity> {
    try {
      const post = await this.prisma.post.update({
        where: {
          id: postId,
        },
        data: {
          coverImageUrl: imageUrl,
          ...(imageAlt !== undefined ? { coverImageAlt: imageAlt } : {}),
        },
        include: postInclude,
      });

      return this.toEntity(post);
    } catch (error) {
      if (this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async findPostImageByPostId(postId: string): Promise<PostImageRecord | null> {
    return this.prisma.postImages.findUnique({
      where: {
        postId,
      },
    });
  }

  async upsertPostImage(postId: string, imageUrl: string): Promise<PostImageRecord> {
    try {
      return await this.prisma.postImages.upsert({
        where: {
          postId,
        },
        create: {
          postId,
          imageUrl,
        },
        update: {
          imageUrl,
        },
      });
    } catch (error) {
      if (this.isForeignKeyError(error) || this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  async updatePostImageMetadata(
    postId: string,
    metadata: UpdatePostImageMetadata,
  ): Promise<PostImageRecord | null> {
    try {
      return await this.prisma.postImages.upsert({
        where: {
          postId,
        },
        create: {
          postId,
          imageUrl: metadata.imageUrl,
          imageAlt: metadata.imageAlt,
          imageLegend: metadata.imageLegend,
        },
        update: {
          imageUrl: metadata.imageUrl,
          imageAlt: metadata.imageAlt,
          imageLegend: metadata.imageLegend,
        },
      });
    } catch (error) {
      if (this.isForeignKeyError(error) || this.isRecordNotFoundError(error)) {
        throw new PostRelationNotFoundError();
      }

      throw error;
    }
  }

  private toEntity(post: PostRecord): PostEntity {
    const props: PersistedPostEntityProps = {
      ...post,
      author: {
        id: post.author.id,
        name: post.author.name,
        slug: post.author.slug,
        role: post.author.role,
        bio: post.author.bio ?? undefined,
        avatarUrl: post.author.user.avatarUrl ?? undefined,
        email: post.author.email ?? undefined,
        socialMedia: post.author.socialMedia.map((item) => ({
          name: item.name,
          slug: item.slug,
          url: item.url,
          position: item.position,
        })),
      },
      category: post.category,
      tags: post.tags.map(({ tag }) => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
      })),
    };

    return PostEntity.fromPersistence(props);
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
  }

  private isForeignKeyError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003";
  }

  private isRecordNotFoundError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
  }
}
