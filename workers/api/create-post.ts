type NewPost = {
  title: string;
  slug: string;
  description: string;
  content: string;
  heroImage: string | null;
  tags: string;
  author: string;
};

export class DuplicatePostError extends Error {
  constructor() {
    super("A post with that slug already exists");
  }
}

export async function createPost(db: D1Database, post: NewPost) {
  const existing = await db
    .prepare(
      `
        SELECT id
        FROM posts
        WHERE slug = ?
      `,
    )
    .bind(post.slug)
    .first();

  if (existing) {
    throw new DuplicatePostError();
  }

  const now = new Date().toISOString();
  const result = await db
    .prepare(
      `
        INSERT INTO posts (
          title,
          slug,
          description,
          content,
          hero_image,
          tags,
          author,
          created_at,
          updated_at,
          draft,
          published,
          featured,
          views
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 0)
      `,
    )
    .bind(
      post.title,
      post.slug,
      post.description,
      post.content,
      post.heroImage,
      post.tags,
      post.author,
      now,
      now,
    )
    .run();

  return result.meta.last_row_id;
}
