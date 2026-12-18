export function postHref(post) {
  return post?.slug ? `/story/${encodeURIComponent(post.slug)}` : `/post/${post.id}`;
}

export function postApiPath({ id, slug }) {
  return slug ? `/posts/by-slug/${encodeURIComponent(slug)}` : `/posts/${id}`;
}
