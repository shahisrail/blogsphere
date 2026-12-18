const arrayPaths = ["/posts", "/posts/popular", "/categories", "/tags", "/me/posts", "/me/bookmarks", "/me/collections", "/me/history", "/me/notifications", "/admin/posts", "/admin/users", "/admin/comments", "/admin/reports", "/admin/categories", "/admin/activity"];
const paginatedPaths = ["/posts", "/me/posts", "/me/bookmarks", "/admin/posts"];

export function validateGetResponse(path, data) {
  const [basePath, query = ""] = path.split('?');
  const paginated = new URLSearchParams(query).has('page') && paginatedPaths.includes(basePath);
  if (paginated) {
    if (!Array.isArray(data?.data) || !Number.isInteger(data.total)) throw Error("The server returned invalid pagination data. Please retry.");
    return data;
  }
  if ((arrayPaths.includes(basePath) || /^\/authors\/\d+\/(followers|following)$/.test(basePath) || /^\/posts\/\d+\/(comments|related)$/.test(basePath)) && !Array.isArray(data)) throw Error("The server returned invalid data. Please retry.");
  if (/^\/authors\/\d+$/.test(basePath) && (!data?.user || !Array.isArray(data.posts))) throw Error("The server returned invalid author data. Please retry.");
  return data;
}
