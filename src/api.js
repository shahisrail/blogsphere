import { posts as initial, authors, categories } from "./seed";
const demo = import.meta.env.VITE_DEMO_MODE === "true";
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem("bs_" + k)) ?? d;
  } catch {
    return d;
  }
};
const write = (k, v) => localStorage.setItem("bs_" + k, JSON.stringify(v));
export const session = () => read("user", null);
export const setSession = (user, token) => {
  write("user", user);
  if (token) write("token", token);
  else localStorage.removeItem("bs_token");
};
export const isDemo = demo;
const base = import.meta.env.VITE_API_URL || "/api";
export async function api(path, method = "GET", body) {
  if (!demo) {
    const res = await fetch(base + path, {
      method,
      headers: {
        Accept: "application/json",
        ...(body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(read("token", null)
          ? { Authorization: "Bearer " + read("token", null) }
          : {}),
      },
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const messages = {401: "Please sign in to continue.", 403: "You do not have permission to do that.", 404: "The requested item was not found.", 422: "Please check the form fields and try again.", 500: "The server had a problem. Please try again."};
      throw Error(res.status >= 500 ? messages[500] : data.message || messages[res.status] || "Request failed. Please try again.");
    }
    const arrayPaths = ["/posts", "/posts/popular", "/categories", "/tags", "/me/posts", "/me/bookmarks", "/me/collections", "/me/history", "/me/notifications", "/admin/posts", "/admin/users", "/admin/comments", "/admin/reports", "/admin/categories", "/admin/activity"];
    const basePath = path.split('?')[0];
    const paginated = method === 'GET' && new URLSearchParams(path.split('?')[1] || '').has('page') && ["/posts", "/me/posts", "/me/bookmarks", "/admin/posts"].includes(basePath);
    if (paginated && (!Array.isArray(data?.data) || !Number.isInteger(data.total))) throw Error("The server returned invalid pagination data. Please retry.");
    if (method === "GET" && !paginated && (arrayPaths.includes(basePath) || /^\/authors\/\d+\/(followers|following)$/.test(basePath) || /^\/posts\/\d+\/(comments|related)$/.test(basePath)) && !Array.isArray(data)) throw Error("The server returned invalid data. Please retry.");
    if (method === "GET" && /^\/authors\/\d+$/.test(path) && (!data?.user || !Array.isArray(data.posts))) throw Error("The server returned invalid author data. Please retry.");
    return data;
  }
  let posts = read("posts", initial),
    users = read("users", [
      {
        id: 1,
        name: "Israil",
        email: "writer@blogsphere.test",
        role: "user",
        bio: "",
      },
      {
        id: 99,
        name: "Admin",
        email: "admin@blogsphere.test",
        role: "admin",
        bio: "",
      },
      ...authors,
    ]),
    me = session(),
    comments = read("comments", []),
    saved = read("saved", {}),
    reacted = read("reacted", {}),
    follows = read("follows", {}),
    reports = read("reports", []),
    cats = read("categories", categories);
  const auth = () => {
    if (!me) throw Error("Please sign in first.");
  };
  const admin = () => {
    auth();
    if (me.role !== "admin") throw Error("Admin access required.");
  };
  const id = Number(path.match(/\/posts\/(\d+)/)?.[1]);
  let post = posts.find((p) => p.id === id);
  const result = (p) => ({
    ...p,
    bookmarked: !!saved[me?.id]?.includes(p.id),
    reaction: reacted[me?.id]?.[p.id] || null,
  });
  const savePosts = () => write("posts", posts);
  if (path === "/login") {
    let u = users.find((x) => x.email === body.email);
    if (!u || body.password !== (u.password || "password"))
      throw Error("Invalid credentials");
    return { user: u, token: "demo" };
  }
  if (path === "/register") {
    if (users.some((x) => x.email === body.email))
      throw Error("Email already used");
    let u = {
      id: Date.now(),
      name: body.name,
      email: body.email,
      password: body.password,
      role: "user",
      bio: "",
    };
    users.push(u);
    write("users", users);
    return { user: u, token: "demo" };
  }
  if (path === "/logout") return {};
  if (path === "/categories" && method === "GET") return cats;
  if (path === "/posts" && method === "GET")
    return posts.filter((p) => p.status === "published").map(result);
  if (path === "/me/posts") {
    auth();
    return posts.filter((p) => p.user.id === me.id).map(result);
  }
  if (path === "/me/bookmarks") {
    auth();
    return posts
      .filter((p) => saved[me.id]?.includes(p.id) && p.status === "published")
      .map(result);
  }
  if (path === "/me/notifications") {
    auth();
    return comments
      .filter(
        (c) =>
          posts.some((p) => p.id === c.post_id && p.user.id === me.id) &&
          c.user.id !== me.id,
      )
      .map((c) => ({
        id: c.id,
        message: c.user.name + " commented on your story.",
        created_at: c.created_at,
      }));
  }
  if (path === "/me" && method === "PUT") {
    auth();
    let u = users.find((u) => u.id === me.id);
    Object.assign(u, body);
    write("users", users);
    return u;
  }
  if (path.startsWith("/authors/")) {
    let uid = Number(path.split("/")[2]);
    let u = users.find((u) => u.id === uid);
    if (!u) throw Error("Author not found");
    if (method === "POST") {
      auth();
      let a = follows[me.id] || [];
      follows[me.id] = a.includes(uid)
        ? a.filter((i) => i !== uid)
        : [...a, uid];
      write("follows", follows);
    }
    return {
      user: u,
      posts: posts
        .filter((p) => p.user.id === uid && p.status === "published")
        .map(result),
      following: !!follows[me?.id]?.includes(uid),
    };
  }
  if (
    (path === "/posts" && method === "POST") ||
    (post && method === "PUT" && path === "/posts/" + id)
  ) {
    auth();
    if (post && post.user.id !== me.id && me.role !== "admin")
      throw Error("Access denied");
    let values = body instanceof FormData ? Object.fromEntries(body) : body;
    if (values.cover instanceof File && values.cover.size) {
      values.image = await new Promise((r) => {
        let f = new FileReader();
        f.onload = () => r(f.result);
        f.readAsDataURL(values.cover);
      });
    }
    delete values.cover;
    let data = {
      ...values,
      status: values.status === "draft" ? "draft" : "pending",
      reading_time: Math.max(
        1,
        Math.ceil(values.content.split(/\s+/).length / 200),
      ),
    };
    if (post) Object.assign(post, data);
    else {
      post = {
        id: Date.now(),
        user: me,
        created_at: new Date().toISOString(),
        views: 0,
        reactions_count: 0,
        comments_count: 0,
        bookmarks_count: 0,
        image: "/images/desk.jpg",
        ...data,
      };
      posts.unshift(post);
    }
    savePosts();
    return result(post);
  }
  if (post && path === "/posts/" + id && method === "DELETE") {
    auth();
    if (post.user.id !== me.id && me.role !== "admin")
      throw Error("Access denied");
    posts = posts.filter((p) => p.id !== id);
    savePosts();
    return {};
  }
  if (post && path === "/posts/" + id) {
    if (
      post.status !== "published" &&
      post.user.id !== me?.id &&
      me?.role !== "admin"
    )
      throw Error("Post not found");
    return result(post);
  }
  if (post && path.endsWith("/view")) {
    post.views++;
    savePosts();
    return result(post);
  }
  if (post && path.endsWith("/reaction")) {
    auth();
    let r = reacted[me.id] || {};
    if (r[id] === body.type) {
      delete r[id];
      post.reactions_count = Math.max(0, post.reactions_count - 1);
    } else {
      if (!r[id]) post.reactions_count++;
      r[id] = body.type;
    }
    reacted[me.id] = r;
    write("reacted", reacted);
    savePosts();
    return result(post);
  }
  if (post && path.endsWith("/bookmark")) {
    auth();
    let a = saved[me.id] || [];
    if (a.includes(id)) {
      saved[me.id] = a.filter((i) => i !== id);
      post.bookmarks_count = Math.max(0, post.bookmarks_count - 1);
    } else {
      saved[me.id] = [...a, id];
      post.bookmarks_count++;
    }
    write("saved", saved);
    savePosts();
    return result(post);
  }
  if (post && path.endsWith("/comments")) {
    if (method === "POST") {
      auth();
      comments.push({
        id: Date.now(),
        post_id: id,
        user: me,
        body: body.body,
        parent_id: body.parent_id || null,
        created_at: new Date().toISOString(),
      });
      write("comments", comments);
      post.comments_count++;
      savePosts();
    }
    return comments.filter((c) => c.post_id === id);
  }
  if (post && path.endsWith("/report")) {
    auth();
    reports.push({
      id: Date.now(),
      post,
      reason: body.reason,
      user: me,
      status: "open",
    });
    write("reports", reports);
    return {};
  }
  if (path.startsWith("/admin/")) {
    admin();
    const parts = path.split("/");
    const type = parts[2],
      target = Number(parts[3]);
    if (type === "posts") {
      if (method === "PATCH") {
        let p = posts.find((p) => p.id === target);
        Object.assign(p, body);
        savePosts();
        return p;
      }
      return posts;
    }
    if (type === "users") {
      if (method === "PATCH") {
        let u = users.find((u) => u.id === target);
        Object.assign(u, body);
        write("users", users);
        return u;
      }
      return users;
    }
    if (type === "reports") {
      if (method === "PATCH") {
        let r = reports.find((r) => r.id === target);
        r.status = "resolved";
        write("reports", reports);
      }
      return reports;
    }
    if (type === "comments") {
      if (method === "DELETE") {
        comments = comments.filter(
          (c) => c.id !== target && c.parent_id !== target,
        );
        write("comments", comments);
      }
      return comments;
    }
    if (type === "categories") {
      if (method === "POST") {
        cats.push(body.name);
        write("categories", cats);
      }
      if (method === "DELETE") {
        cats = cats.filter((c) => c !== decodeURIComponent(parts[3]));
        write("categories", cats);
      }
      return cats;
    }
  }
  throw Error("Feature unavailable");
}
