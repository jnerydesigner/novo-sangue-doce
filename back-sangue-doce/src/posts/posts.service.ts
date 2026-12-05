import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { type CreatePostDto, createPostSchema } from "./dto/create-post.dto";
import {
  type CreatePostCategoryDto,
  createPostCategorySchema,
} from "./dto/create-post-category.dto";
import { type CreatePostTagDto, createPostTagSchema } from "./dto/create-post-tag.dto";
import { PostEntity } from "./entities/post.entity";
import {
  type PaginatedPosts,
  PostAlreadyExistsError,
  PostRelationNotFoundError,
  PostRepository,
  PostTaxonomyAlreadyExistsError,
} from "./repositories/post.repository";
import type { PublicPost, PublicPostCategory, PublicPostTag } from "./types/posts.type";
import { PostImageContentBlock } from "./types/post-image-content-block.type";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class PostsService {
  constructor(private readonly postRepository: PostRepository) {}

  async create(createPostDto: CreatePostDto): Promise<PublicPost> {
    const payload = this.parseCreatePost(createPostDto);
    const postEntity = PostEntity.create(payload);

    try {
      const post = await this.postRepository.create(postEntity);
      await this.syncPostImageMetadata(post.getId(), payload);

      return post.toPublic();
    } catch (error) {
      if (error instanceof PostAlreadyExistsError) {
        const existingPost = await this.postRepository.findAnyBySlug(payload.slug);

        const existingPostId = existingPost?.getId();

        if (existingPost && existingPostId && existingPost.getStatus() === "DRAFT") {
          const updatedPost = await this.postRepository.update(existingPostId, postEntity);
          await this.syncPostImageMetadata(updatedPost.getId(), payload);

          return updatedPost.toPublic();
        }

        throw new ConflictException("Post slug already exists.");
      }

      if (error instanceof PostRelationNotFoundError) {
        throw new BadRequestException("Post author, category or one of the tags was not found.");
      }

      throw error;
    }
  }

  async update(id: string, updatePostDto: CreatePostDto): Promise<PublicPost> {
    if (!this.isValidUuid(id)) {
      throw new BadRequestException("Invalid post id.");
    }

    const payload = this.parseCreatePost(updatePostDto);
    const postEntity = PostEntity.create(payload);

    try {
      const post = await this.postRepository.update(id, postEntity);
      await this.syncPostImageMetadata(post.getId(), payload);

      return post.toPublic();
    } catch (error) {
      if (error instanceof PostAlreadyExistsError) {
        throw new ConflictException("Post slug already exists.");
      }

      if (error instanceof PostRelationNotFoundError) {
        throw new BadRequestException(
          "Post not found, author, category or one of the tags was not found.",
        );
      }

      throw error;
    }
  }

  async createDraft(id: string): Promise<PublicPost> {
    if (!this.isValidUuid(id)) throw new BadRequestException("Invalid post id.");
    const original = await this.postRepository.findById(id);
    if (!original || original.getStatus() !== "PUBLISHED") {
      throw new BadRequestException("Only published posts can be edited as drafts.");
    }
    return (await this.postRepository.findDraftForPost(id) ?? await this.postRepository.createDraftFromPost(id)).toPublic();
  }

  async publishDraft(id: string): Promise<PublicPost> {
    if (!this.isValidUuid(id)) throw new BadRequestException("Invalid draft id.");
    try {
      return (await this.postRepository.publishDraft(id)).toPublic();
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        throw new ConflictException("Post slug already exists.");
      }
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    if (!this.isValidUuid(id)) {
      throw new BadRequestException("Invalid post id.");
    }

    try {
      await this.postRepository.delete(id);
    } catch (error) {
      if (error instanceof PostRelationNotFoundError) {
        throw new BadRequestException("Post not found.");
      }

      throw error;
    }
  }

  async findAll(params?: { page?: string; limit?: string }): Promise<{
    data: PublicPost[];
    meta: PaginatedPosts["meta"];
  }> {
    const page = this.parsePositiveInteger(params?.page, "page", 1);
    const limit = this.parsePositiveInteger(params?.limit, "limit", 10);

    if (limit > 50) {
      throw new BadRequestException("Limit must be less than or equal to 50.");
    }

    const posts = await this.postRepository.findAll({ page, limit });

    return {
      data: posts.data.map((post) => post.toPublic()),
      meta: posts.meta,
    };
  }

  async findAllAdmin(params?: { page?: string; limit?: string }): Promise<{
    data: PublicPost[];
    meta: PaginatedPosts["meta"];
  }> {
    const page = this.parsePositiveInteger(params?.page, "page", 1);
    const limit = this.parsePositiveInteger(params?.limit, "limit", 25);

    if (limit > 100) {
      throw new BadRequestException("Limit must be less than or equal to 100.");
    }

    const posts = await this.postRepository.findAllAdmin({ page, limit });

    return {
      data: posts.data.map((post) => post.toPublic()),
      meta: posts.meta,
    };
  }

  async findCategories(): Promise<PublicPostCategory[]> {
    return await this.postRepository.findCategories();
  }

  async createCategory(createCategoryDto: CreatePostCategoryDto): Promise<PublicPostCategory> {
    const payload = this.parseCreateCategory(createCategoryDto);

    try {
      return await this.postRepository.createCategory({
        id: "",
        color: payload.color,
        name: payload.name,
        slug: payload.slug,
      });
    } catch (error) {
      if (error instanceof PostTaxonomyAlreadyExistsError) {
        throw new ConflictException("Category slug already exists.");
      }

      throw error;
    }
  }

  async updateCategory(
    id: string,
    updateCategoryDto: CreatePostCategoryDto,
  ): Promise<PublicPostCategory> {
    if (!this.isValidUuid(id)) {
      throw new BadRequestException("Invalid category id.");
    }

    const payload = this.parseCreateCategory(updateCategoryDto);

    try {
      return await this.postRepository.updateCategory(id, {
        id,
        color: payload.color,
        name: payload.name,
        slug: payload.slug,
      });
    } catch (error) {
      if (error instanceof PostTaxonomyAlreadyExistsError) {
        throw new ConflictException("Category slug already exists.");
      }

      if (error instanceof PostRelationNotFoundError) {
        throw new BadRequestException("Category not found.");
      }

      throw error;
    }
  }

  async findTags(): Promise<PublicPostTag[]> {
    return await this.postRepository.findTags();
  }

  async createTag(createTagDto: CreatePostTagDto): Promise<PublicPostTag> {
    const payload = this.parseCreateTag(createTagDto);

    try {
      return await this.postRepository.createTag({
        id: "",
        name: payload.name,
        slug: payload.slug,
      });
    } catch (error) {
      if (error instanceof PostTaxonomyAlreadyExistsError) {
        throw new ConflictException("Tag slug already exists.");
      }

      throw error;
    }
  }

  async updateTag(id: string, updateTagDto: CreatePostTagDto): Promise<PublicPostTag> {
    if (!this.isValidUuid(id)) {
      throw new BadRequestException("Invalid tag id.");
    }

    const payload = this.parseCreateTag(updateTagDto);

    try {
      return await this.postRepository.updateTag(id, {
        id,
        name: payload.name,
        slug: payload.slug,
      });
    } catch (error) {
      if (error instanceof PostTaxonomyAlreadyExistsError) {
        throw new ConflictException("Tag slug already exists.");
      }

      if (error instanceof PostRelationNotFoundError) {
        throw new BadRequestException("Tag not found.");
      }

      throw error;
    }
  }

  async findOne(id: string): Promise<PublicPost> {
    if (!this.isValidUuid(id)) {
      throw new BadRequestException("Invalid post id.");
    }

    const post = await this.postRepository.findById(id);

    if (!post) {
      throw new BadRequestException("Post not found.");
    }

    return post.toPublic();
  }

  async findSlug(slug: string): Promise<PublicPost> {
    const post = await this.postRepository.findBySlug(slug.trim().toLowerCase());

    if (!post) {
      throw new BadRequestException("Post not found.");
    }

    return post.toPublic();
  }

  private parseCreatePost(createPostDto: CreatePostDto): CreatePostDto {
    const result = createPostSchema.safeParse(createPostDto);

    if (!result.success) {
      throw new BadRequestException(result.error.issues.map((issue) => issue.message));
    }

    return result.data;
  }

  private parseCreateCategory(createCategoryDto: CreatePostCategoryDto): CreatePostCategoryDto {
    const result = createPostCategorySchema.safeParse(createCategoryDto);

    if (!result.success) {
      throw new BadRequestException(result.error.issues.map((issue) => issue.message));
    }

    return result.data;
  }

  private parseCreateTag(createTagDto: CreatePostTagDto): CreatePostTagDto {
    const result = createPostTagSchema.safeParse(createTagDto);

    if (!result.success) {
      throw new BadRequestException(result.error.issues.map((issue) => issue.message));
    }

    return result.data;
  }

  private isValidUuid(id: string): boolean {
    return UUID_REGEX.test(id);
  }

  private parsePositiveInteger(
    value: string | undefined,
    fieldName: string,
    defaultValue: number,
  ): number {
    if (value === undefined || value === "") {
      return defaultValue;
    }

    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`${fieldName} must be a positive integer.`);
    }

    return parsed;
  }

  async findPostsByAuthor(authorId: string): Promise<PublicPost[]> {
    if (!this.isValidUuid(authorId)) {
      throw new BadRequestException("Invalid author id.");
    }

    const posts = await this.postRepository.findByAuthorId(authorId);

    return posts.map((post) => post.toPublic());
  }

  private async syncPostImageMetadata(
    postId: string | undefined,
    payload: CreatePostDto,
  ): Promise<void> {
    if (!postId) {
      return;
    }

    const imageBlock = payload.content.find((block): block is PostImageContentBlock => {
      if (!block || typeof block !== "object" || !("type" in block) || !("src" in block)) {
        return false;
      }

      const candidate = block as { type?: unknown; src?: unknown };

      return (
        candidate.type === "image" && typeof candidate.src === "string" && !!candidate.src.trim()
      );
    });

    if (!imageBlock) {
      return;
    }

    await this.postRepository.updatePostImageMetadata(postId, {
      imageUrl: imageBlock.src.trim(),
      imageAlt: this.toNullableTrimmedString(imageBlock.alt),
      imageLegend: this.toNullableTrimmedString(imageBlock.caption),
    });
  }

  private toNullableTrimmedString(value: string | undefined): string | null {
    const trimmed = value?.trim();

    return trimmed ? trimmed : null;
  }
}
