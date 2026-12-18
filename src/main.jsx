import React, { useState, useEffect, useRef, createContext, useContext } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate,
  useParams,
  Navigate,
} from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  Feather,
  Bookmark,
  Heart,
  MessageCircle,
  Eye,
  Clock,
  Plus,
  LayoutDashboard,
  FileText,
  Users,
  Flag,
  Tag,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
  PenLine,
  Check,
  Trash2,
  ImagePlus,
  TrendingUp,
  BookOpen,
  Mail,
  Send,
} from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api, session, setSession, isDemo } from "./api";
import "./style.css";
import Markdown from "react-markdown";
import DOMPurify from "dompurify";
import RichEditor from "./RichEditor";
import { postHref, postApiPath } from "./urls";
const C = createContext();
const useApp = () => useContext(C);
function usePublicReveal(trigger) {
  const root = useRef(null);
  useEffect(() => {
    const elements = root.current?.querySelectorAll('.public-reveal') || [];
    if (!('IntersectionObserver' in window)) { elements.forEach(el => el.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px 40px 0px' });
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [trigger]);
  return root;
}
const date = (s) =>
  new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const img = (p) => p?.image || "/images/desk.jpg";
const Avatar = ({ user }) => (
  <span className="avatar">
    {user?.avatar ? <img src={user.avatar} alt="" /> : user?.name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("") || "?"}
  </span>
);
const Logo = () => {
  const { siteSettings } = useApp();
  return <Link className="logo" to="/">{siteSettings?.logo ? <img className="brand-logo" src={siteSettings.logo} alt={siteSettings.name}/> : <><span className="logo-icon"><Feather size={20}/></span> Blog<span>Sphere</span><b>.</b></>}</Link>;
};
function useLoad(path) {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  const request = useRef(0);
  const load = () => {
    const current = ++request.current;
    setError("");
    setData(null);
    if (!path) return;
    api(path)
      .then(value => { if (request.current === current) setData(value); })
      .catch(e => { if (request.current === current) setError(e.message); });
  };
  useEffect(load, [path]);
  return { data, error, reload: load, setData };
}
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="empty"><h2>Something went wrong</h2><button className="btn primary" onClick={() => { this.setState({ failed: false }); location.reload(); }}>Retry</button></div> : this.props.children; }
}
function App() {
  const { data: siteSettings } = useLoad('/site-settings');
  useEffect(() => { if (!siteSettings) return; document.title = siteSettings.name + ' — ' + siteSettings.description; const icon = document.querySelector('link[rel="icon"]'); if (icon && siteSettings.favicon) icon.href = siteSettings.favicon; }, [siteSettings]);
  const [user, setUser] = useState(session()),
    [toast, setToast] = useState(""),
    [dark, setDark] = useState(localStorage.getItem("bs_dark") === "true");
  const notify = (s) => {
    setToast(s);
    setTimeout(() => setToast(""), 3000);
  };
  const login = (u, t) => {
    setSession(u, t);
    setUser(u);
  };
  const logout = async () => {
    try {
      await api("/logout", "POST");
    } catch {}
    login(null, null);
    notify("Signed out");
  };
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("bs_dark", dark);
  }, [dark]);
  return (
    <C.Provider value={{ user, login, logout, notify, dark, setDark, siteSettings }}>
      <BrowserRouter>
        <Routes>
          <Route path="/dashboard/*" element={<Dashboard />} />
          <Route path="/admin/*" element={<Dashboard admin />} />
          <Route
            path="*"
            element={
              <>
                <Header />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/post/:id" element={<Article />} />
                  <Route path="/story/:slug" element={<Article />} />
                  <Route path="/author/:id" element={<Author />} />
                  <Route path="/login" element={<Auth />} />
                  <Route path="/register" element={<Auth register />} />
                  <Route path="*" element={<Empty text="Page not found" />} />
                </Routes>
                <Footer />
              </>
            }
          />
        </Routes>
        {toast && (
          <div className="toast">
            <Check size={18} />
            {toast}
          </div>
        )}
      </BrowserRouter>
    </C.Provider>
  );
}
function Header() {
  const { user, dark, setDark } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Logo />
        <nav className={open ? "nav open" : "nav"}>
          <NavLink to="/">Discover</NavLink>
          <Link to="/?tab=trending">Trending</Link>
          <Link to="/?tab=categories">Categories</Link>
        </nav>
        <div className="header-actions">
          <button
            className="icon-btn"
            aria-label="Toggle theme"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          {user ? (
            <>
              <Link
                className="icon-btn"
                to="/dashboard/bookmarks"
                aria-label="Bookmarks"
              >
                <Bookmark />
              </Link>
              <Link
                className="btn primary"
                to={user.role === "admin" ? "/admin" : "/dashboard"}
              >
                <Avatar user={user} />
                <span className="dashboard-label">Dashboard</span>
              </Link>
            </>
          ) : (
            <>
              <Link className="login-link" to="/login">
                Log in
              </Link>
              <Link className="btn primary" to="/register">
                Start writing <ArrowUpRight size={16} />
              </Link>
            </>
          )}
          <button
            className="icon-btn mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <Logo />
        <p>Ideas, stories, and perspectives worth sharing.</p>
        <span>© {new Date().getFullYear()} BlogSphere</span>
      </div>
    </footer>
  );
}
function Empty({ text = "Nothing here yet", error, retry }) {
  return (
    <div className="empty">
      <BookOpen size={32} />
      <h3>{error || text}</h3>
      {error && retry && <button className="btn primary" onClick={retry}>Retry</button>}
    </div>
  );
}
function Pagination({ total, page, onPage, perPage = 10 }) {
  const pages = Math.ceil(total / perPage);
  useEffect(() => { if (page > Math.max(1, pages)) onPage(Math.max(1, pages)); }, [page, pages, onPage]);
  if (pages <= 1) return null;
  return <nav className="pagination" aria-label="Pagination">
    <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
    <span>Page {page} of {pages}</span>
    <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
  </nav>;
}
function PostCard({ p }) {
  const { user, notify } = useApp();
  const [saved, setSaved] = useState(p.bookmarked);
  useEffect(() => setSaved(p.bookmarked), [p.bookmarked]);
  async function bookmark() {
    if (!user) {
      notify("Sign in to save stories");
      return;
    }
    try {
      let r = await api("/posts/" + p.id + "/bookmark", "POST");
      setSaved(r.bookmarked);
      notify(
        r.bookmarked
          ? "Saved to your reading list"
          : "Removed from reading list",
      );
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <article className="post-card">
      <Link to={postHref(p)} className="card-image">
        <img src={img(p)} alt={p.title} />
        <span className="category">{p.category}</span>
      </Link>
      <div className="card-body">
        <div className="meta">
          {date(p.created_at)} <span>·</span> {p.reading_time} min read
        </div>
        <Link to={postHref(p)}>
          <h3>{p.title}</h3>
        </Link>
        <p>{p.excerpt}</p>
        <div className="card-bottom">
          <Link className="author" to={"/author/" + p.user.id}>
            <Avatar user={p.user} />
            {p.user.name}
          </Link>
          <button
            className={"icon-btn " + (saved ? "active" : "")}
            onClick={bookmark}
            aria-label="Save story"
          >
            <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}
function Home() {
  const { data: postData, error, reload } = useLoad("/posts");
  const { data: popular, error: popularError, reload: reloadPopular } = useLoad("/posts/popular");
  const { data: cats } = useLoad("/categories");
  const posts = Array.isArray(postData) ? postData : null;
  const [cat, setCat] = useState("All stories"),
    [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const reveal = usePublicReveal(`${page}-${postData?.length}-${cat}-${popular?.length}`);
  const tab = new URLSearchParams(location.search).get("tab");
  let list = (posts || []).filter(
    (p) =>
      p && p.user && (cat === "All stories" || p.category === cat) &&
      [p.title, p.excerpt, p.category, p.user?.name]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (tab === "trending")
    list = [...list].sort(
      (a, b) =>
        b.views +
        b.reactions_count * 5 +
        b.comments_count * 8 -
        (a.views + a.reactions_count * 5 + a.comments_count * 8),
    );
  useEffect(() => setPage(1), [cat, q, tab]);
  const featured = posts?.find((p) => p?.featured && p?.user) || posts?.find((p) => p?.user);
  return (
    <main className="shell home" ref={reveal}>
      <section className="intro public-reveal">
        <div>
          <span className="eyebrow">
            <span className="dot" /> THE SPACE FOR CURIOUS MINDS
          </span>
          <h1>
            Stories worth
            <br />
            <i>sharing.</i>
          </h1>
          <p>
            Discover fresh perspectives, meaningful ideas, and the people behind
            them.
          </p>
        </div>
        <div className="intro-aside">
          <span className="line" />
          <p>
            Good reads for
            <br />a life well lived.
          </p>
        </div>
      </section>
      {featured && (
        <section className="feature public-reveal">
          <Link to={postHref(featured)} className="feature-image">
            <img src={img(featured)} alt={featured.title} />
            <span className="feature-label">
              <span className="dot" /> EDITOR'S PICK
            </span>
          </Link>
          <div className="feature-text">
            <span className="eyebrow">
              {featured.category} <span> / </span> {featured.reading_time} MIN
              READ
            </span>
            <Link to={postHref(featured)}>
              <h2>{featured.title}</h2>
            </Link>
            <p>{featured.excerpt}</p>
            <Link className="author" to={"/author/" + featured.user.id}>
              <Avatar user={featured.user} />
              <span>
                {featured.user.name}
                <small>{date(featured.created_at)}</small>
              </span>
            </Link>
            <Link className="read-link" to={postHref(featured)}>
              Read the story <ArrowUpRight size={19} />
            </Link>
          </div>
        </section>
      )}
      <section className="latest public-reveal" id="stories">
        <div className="section-title">
          <div>
            <span className="eyebrow">EXPLORE & DISCOVER</span>
            <h2>
              {tab === "trending" ? "Trending stories" : "Latest stories"}
              <span>.</span>
            </h2>
          </div>
          <div className="search">
            <Search size={18} />
            <input
              placeholder="Search stories..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        <div className="filters">
          {["All stories", ...(Array.isArray(cats) ? cats : [])].map((c) => (
            <button
              key={c}
              className={cat === c ? "selected" : ""}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
        {error ? (
          <Empty error={error} retry={reload} />
        ) : posts === null ? (
          <div className="loading">Loading stories…</div>
        ) : list.length ? (
          <div className="post-grid">
            {list.slice((page - 1) * 9, page * 9).map((p) => (
              <div className="public-reveal" key={p.id}><PostCard p={p} /></div>
            ))}
          </div>
        ) : (
          <Empty text="No matching stories" />
        )}
        <Pagination total={list.length} page={page} onPage={setPage} perPage={9} />
      </section>
      {Array.isArray(popular) && popular.length > 0 && (
        <section className="popular-section public-reveal">
          <div className="section-title"><div><span className="eyebrow">READER FAVORITES</span><h2>Most popular<span>.</span></h2></div></div>
          <div className="post-grid">{popular.slice(0, 3).map(p => <PostCard key={p.id} p={p} />)}</div>
        </section>
      )}
      {popularError && <section className="popular-section"><Empty error={popularError} retry={reloadPopular} /></section>}
    </main>
  );
}
function Auth({ register = false }) {
  const { login, notify } = useApp(),
    nav = useNavigate();
  const reveal = usePublicReveal(register);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      let r = await api(
        register ? "/register" : "/login",
        "POST",
        Object.fromEntries(new FormData(e.target)),
      );
      login(r.user, r.token);
      notify("Welcome, " + r.user.name);
      nav(r.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="shell auth" ref={reveal}>
      <div className="auth-art public-reveal">
        <img src="/images/forest.jpg" alt="Sunrise over rolling green hills" />
        <div>
          <h2>Every voice has a story.</h2>
          <p>Make yours heard.</p>
        </div>
      </div>
      <form className="auth-form public-reveal" onSubmit={submit}>
        <span className="eyebrow">WELCOME TO BLOGSPHERE</span>
        <h1>{register ? "Find your voice." : "Welcome back."}</h1>
        <p>
          {register
            ? "Create your account and start sharing."
            : "Continue your reading and writing journey."}
        </p>
        {register && (
          <label>
            Name
            <input name="name" required maxLength={100} />
          </label>
        )}
        <label>
          Email address
          <input type="email" name="email" required />
        </label>
        <label>
          Password
          <input type="password" name="password" minLength={8} required />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="btn primary" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
          <ArrowRight size={18} />
        </button>
        <p>
          {register ? "Already have an account?" : "New to BlogSphere?"}{" "}
          <Link to={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
        {isDemo && (
          <small>
            Demo: writer@blogsphere.test / password
            <br />
            Admin: admin@blogsphere.test / password
          </small>
        )}
      </form>
    </main>
  );
}
function Article() {
  const { id, slug } = useParams(),
    { user, notify } = useApp();
  const { data: p, error, setData } = useLoad(postApiPath({ id, slug }));
  const reveal = usePublicReveal(p?.id);
  const { data: comments, setData: setComments } = useLoad(
    p?.id ? "/posts/" + p.id + "/comments" : null,
  );
  const { data: allPosts } = useLoad("/posts");
  const { data: relatedPosts, error: relatedError, reload: reloadRelated } = useLoad(p?.id ? `/posts/${p.id}/related` : null);
  const [reply, setReply] = useState(null),
    [body, setBody] = useState(""),
    [reading, setReading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fontSize, setFontSize] = useState(17);
  const [lightbox, setLightbox] = useState(null);
  const [commentPage, setCommentPage] = useState(1);
  const topComments = (Array.isArray(comments) ? comments : []).filter(c => !c.parent_id);
  useEffect(() => setCommentPage(1), [id, slug]);
  useEffect(() => {
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - innerHeight;
      setProgress(height > 0 ? Math.min(100, Math.round(scrollY / height * 100)) : 0);
    };
    addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => removeEventListener('scroll', updateProgress);
  }, [id]);
  const headings = p?.content_format === 'html' ? [...new DOMParser().parseFromString(p.content || '', 'text/html').querySelectorAll('h1,h2,h3')].map((h, i) => ({ id: `section-${i}`, title: h.textContent })) : [];
  const ordered = Array.isArray(allPosts) ? allPosts : [];
  const articleIndex = ordered.findIndex(x => x.id === p?.id);
  const previous = articleIndex > 0 ? ordered[articleIndex - 1] : null;
  const next = articleIndex >= 0 ? ordered[articleIndex + 1] : null;
  useEffect(() => {
    if (p?.id) api("/posts/" + p.id + "/view", "POST").catch(() => {});
  }, [p?.id]);
  async function action(type, data = {}) {
    if (!user) {
      notify("Please sign in first");
      return;
    }
    try {
      let r = await api("/posts/" + p.id + "/" + type, "POST", data);
      if (type === "report") notify("Report submitted");
      else setData(r);
    } catch (e) {
      notify(e.message);
    }
  }
  async function comment(e) {
    e.preventDefault();
    if (!user) {
      notify("Please sign in first");
      return;
    }
    try {
      setComments(
        await api("/posts/" + p.id + "/comments", "POST", {
          body,
          parent_id: reply?.id,
        }),
      );
      setBody("");
      setReply(null);
      notify("Comment posted");
    } catch (e) {
      notify(e.message);
    }
  }
  const commentItem = (c) => (
    <div className="comment" key={c.id}>
      <Avatar user={c.user} />
      <div>
        <b>{c.user.name}</b>
        <small>{date(c.created_at)}</small>
        <p>{c.body}</p>
        <button className="text-btn" onClick={() => setReply(c)}>
          Reply
        </button>
        <CommentReplies comments={(Array.isArray(comments) ? comments : []).filter(r => r.parent_id === c.id)} />
      </div>
    </div>
  );
  if (!p)
    return (
      <main className="shell">
        <Empty error={error} text="Loading story…" />
      </main>
    );
  return (
    <main ref={reveal} className={"article shell " + (reading ? "reading" : "")}><div className="reading-progress" style={{ width: `${progress}%` }} />
      <Link to="/" className="back">
        ← Back to stories
      </Link>
      <div className="article-head public-reveal">
        <span className="eyebrow">
          {p.category} / {p.reading_time} MIN READ
        </span>
        <h1>{p.title}</h1>
        <p>{p.excerpt}</p>
        <div className="article-meta">
          <Link className="author" to={"/author/" + p.user.id}>
            <Avatar user={p.user} />
            <span>
              {p.user.name}
              <small>{date(p.created_at)}</small>
            </span>
          </Link>
          <button className="btn outline" onClick={() => { navigator.clipboard.writeText(location.href).then(() => notify("Article link copied")); }}>Copy link</button>
          <button className="btn outline" onClick={() => navigator.share ? navigator.share({ title: p.title, url: location.href }) : navigator.clipboard.writeText(location.href).then(() => notify("Article link copied"))}>Share</button>
          <button className="btn outline" onClick={() => setReading(!reading)}>
            {reading ? "Exit reading mode" : "Reading mode"}
          </button>
        </div>
      </div>
      <img className="article-cover public-reveal" src={img(p)} alt={p.title} />
      <div className="article-content public-reveal">
        <div className="reading-controls"><span>Text size</span><button type="button" onClick={() => setFontSize(Math.max(14, fontSize - 1))} aria-label="Decrease text size">A−</button><button type="button" onClick={() => setFontSize(Math.min(23, fontSize + 1))} aria-label="Increase text size">A+</button></div>
        {headings.length > 0 && <nav className="article-toc" aria-label="Table of contents"><strong>In this story</strong>{headings.map(h => <a href={'#' + h.id} key={h.id}>{h.title}</a>)}</nav>}
        <div className="markdown-body" style={{ fontSize }} onClick={e => { if (e.target.tagName === 'IMG') setLightbox(e.target.src); }}>
          {p.content_format === "html" ? <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(p.content, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allowfullscreen", "frameborder"] }).replace(/<h([123])\b([^>]*)>/gi, (() => { let i = 0; return (_, level, attrs) => `<h${level} id="section-${i++}"${attrs}>`; })()) }} /> : <Markdown>{p.content}</Markdown>}
        </div>
        <div className="reaction-bar">
          <button
            className={p.reaction === "like" ? "active" : ""}
            onClick={() => action("reaction", { type: "like" })}
          >
            👍 Like
          </button>
          <button
            className={p.reaction === "love" ? "active" : ""}
            onClick={() => action("reaction", { type: "love" })}
          >
            ❤️ Love
          </button>
          <button
            className={p.reaction === "insightful" ? "active" : ""}
            onClick={() => action("reaction", { type: "insightful" })}
          >
            💡 Insightful
          </button>
          <span>{p.reactions_count} reactions</span>
          <button
            className={p.bookmarked ? "active" : ""}
            onClick={() => action("bookmark")}
          >
            <Bookmark size={18} fill={p.bookmarked ? "currentColor" : "none"} />
          </button>
          <button
            aria-label="Report post"
            onClick={() => {
              let reason = prompt("Why are you reporting this story?");
              if (reason?.trim()) action("report", { reason });
            }}
          >
            <Flag size={17} />
          </button>
        </div>
        <h2>Conversation ({Array.isArray(comments) ? comments.length : 0})</h2>
        <form onSubmit={comment} className="comment-form">
          {reply && (
            <div>
              Replying to {reply.user.name}{" "}
              <button
                type="button"
                className="text-btn"
                onClick={() => setReply(null)}
              >
                Cancel
              </button>
            </div>
          )}
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your thoughts…"
            required
          />
          <button className="btn primary">
            Post comment <Send size={16} />
          </button>
        </form>
        {topComments.slice((commentPage - 1) * 10, commentPage * 10).map(commentItem)}
        <Pagination total={topComments.length} page={commentPage} onPage={setCommentPage} />
      </div>
      {(previous || next) && <nav className="article-neighbors">{previous && <Link to={postHref(previous)}>← Previous story <b>{previous.title}</b></Link>}{next && <Link to={postHref(next)}>Next story → <b>{next.title}</b></Link>}</nav>}
      {lightbox && <div className="editor-modal-backdrop" onClick={() => setLightbox(null)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Escape') setLightbox(null); }}><img className="article-lightbox" src={lightbox} alt="Expanded article image" /></div>}
      {!reading && (
        <section className="related public-reveal">
          <h2>More stories to discover</h2>
          {relatedError && <Empty error={relatedError} retry={reloadRelated} />}
          <div className="post-grid">
            {(Array.isArray(relatedPosts) ? relatedPosts : [])
              .map((x) => (
                <PostCard key={x.id} p={x} />
              ))}
          </div>
        </section>
      )}
    </main>
  );
}
function CommentReplies({ comments }) {
  const [page, setPage] = useState(1);
  return <>{comments.slice((page - 1) * 5, page * 5).map(r => <div className="reply" key={r.id}><Avatar user={r.user}/><div><b>{r.user.name}</b><p>{r.body}</p></div></div>)}<Pagination total={comments.length} page={page} onPage={setPage} perPage={5}/></>;
}
function Author() {
  let { id } = useParams(),
    { user, notify } = useApp();
  let { data, error, setData } = useLoad("/authors/" + id);
  const reveal = usePublicReveal(`${id}-${data?.posts?.length}`);
  const [page, setPage] = useState(1);
  const [followersPage, setFollowersPage] = useState(1);
  const [followingPage, setFollowingPage] = useState(1);
  useEffect(() => setPage(1), [id]);
  const { data: followers } = useLoad("/authors/" + id + "/followers");
  const { data: following } = useLoad("/authors/" + id + "/following");
  return (
    <main className="shell author-page" ref={reveal}>
      {data ? (
        <>
          <div className="author-banner public-reveal">
            {data.user.cover_photo && <img className="author-cover" src={data.user.cover_photo} alt="Author cover" />}
            <Avatar user={data.user} />
            <h1>{data.user.name}</h1>
            <p>{data.user.bio || "Writer on BlogSphere."}</p>
            <div className="author-links">{data.user.website && <a href={data.user.website} target="_blank" rel="noopener noreferrer">Website ↗</a>}{data.user.social_url && <a href={data.user.social_url} target="_blank" rel="noopener noreferrer">Social ↗</a>}</div>
            <div className="author-stats"><span>{data.posts.length} published stories</span><span>{data.reactions_count || 0} reactions</span><span>{data.followers_count || 0} followers</span><span>{data.following_count || 0} following</span></div>
            <div className="achievements">
              {data.posts.length >= 2 && (
                <span className="status">Active writer</span>
              )}
              {data.posts.reduce((n, p) => n + p.views, 0) >= 1000 && (
                <span className="status">Popular author</span>
              )}
            </div>
            {user?.id !== data.user.id && (
              <button
                className="btn primary"
                onClick={async () => {
                  try {
                    setData(await api("/authors/" + id, "POST"));
                  } catch (e) {
                    notify(e.message);
                  }
                }}
              >
                {data.following ? "Unfollow" : "Follow author"}
              </button>
            )}
          </div>
          <details className="author-people public-reveal"><summary>Followers and following</summary><div><section><h3>Followers</h3>{Array.isArray(followers) && followers.length ? followers.slice((followersPage - 1) * 10, followersPage * 10).map(person => <Link key={person.id} to={'/author/' + person.id}>{person.name}</Link>) : <p>No followers yet.</p>}<Pagination total={Array.isArray(followers) ? followers.length : 0} page={followersPage} onPage={setFollowersPage}/></section><section><h3>Following</h3>{Array.isArray(following) && following.length ? following.slice((followingPage - 1) * 10, followingPage * 10).map(person => <Link key={person.id} to={'/author/' + person.id}>{person.name}</Link>) : <p>Not following anyone yet.</p>}<Pagination total={Array.isArray(following) ? following.length : 0} page={followingPage} onPage={setFollowingPage}/></section></div></details>
          <h2>Stories by {data.user.name}</h2>
          <div className="post-grid">
            {data.posts.slice((page - 1) * 9, page * 9).map((p) => (
              <PostCard key={p.id} p={p} />
            ))}
          </div>
          <Pagination total={data.posts.length} page={page} onPage={setPage} perPage={9} />
        </>
      ) : (
        <Empty error={error} text="Loading author…" />
      )}
    </main>
  );
}
const userLinks = [
  ["", "Overview", LayoutDashboard],
  ["posts", "My stories", FileText],
  ["write", "Write story", PenLine],
  ["bookmarks", "Reading list", Bookmark],
  ["notifications", "Notifications", Bell],
  ["profile", "My profile", Settings],
];
const adminLinks = [
  ["", "Overview", LayoutDashboard],
  ["posts", "All stories", FileText],
  ["users", "Users", Users],
  ["categories", "Categories", Tag],
  ["tags", "Tags", Tag],
  ["settings", "Website settings", Settings],
  ["activity", "Activity log", Clock],
  ["comments", "Comments", MessageCircle],
  ["reports", "Reports", Flag],
];
function Dashboard({ admin = false }) {
  const { user, logout, dark, setDark } = useApp(),
    [open, setOpen] = useState(false);
  const root = admin ? "/admin" : "/dashboard";
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin")
    return <Navigate to="/dashboard" replace />;
  return (
    <div className="dashboard">
      <aside className={open ? "sidebar shown" : "sidebar"}>
        <Logo />
        <div className="side-title">
          {admin ? "ADMIN WORKSPACE" : "WRITER WORKSPACE"}
        </div>
        {(admin ? adminLinks : userLinks).map(([path, label, Icon]) => (
          <NavLink
            key={path}
            to={root + (path ? "/" + path : "")}
            end
            onClick={() => setOpen(false)}
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
        {admin && (
          <Link to="/dashboard">
            <PenLine size={19} /> Writer workspace
          </Link>
        )}
        {!admin && user.role === "admin" && (
          <Link to="/admin">
            <LayoutDashboard size={19} /> Admin panel
          </Link>
        )}
        <div className="sidebar-bottom">
          <Link to="/">
            <ArrowUpRight size={19} /> View website
          </Link>
          <button onClick={logout}>
            <LogOut size={19} /> Sign out
          </button>
          <div className="side-user">
            <Avatar user={user} />
            <div>
              {user.name}
              <small>{user.role}</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="dash-main">
        <div className="dash-top">
          <button
            className="icon-btn mobile-menu"
            aria-label="Open menu"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>
          <span>
            Workspace <ChevronRight size={14} />{" "}
            {admin ? "Administration" : "My account"}
          </span>
          <button
            className="icon-btn"
            onClick={() => setDark(!dark)}
            aria-label="Toggle theme"
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
        <div className="dash-content">
          <Routes>
            <Route index element={<Overview admin={admin} />} />
            <Route path="posts" element={<ManagePosts admin={admin} />} />
            <Route path="write" element={<Editor />} />
            <Route path="edit/:id" element={<Editor />} />
            <Route path="bookmarks" element={<Saved />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="users" element={<AdminList type="users" />} />
            <Route
              path="categories"
              element={<AdminList type="categories" />}
            />
            <Route path="comments" element={<AdminList type="comments" />} />
            <Route path="reports" element={<AdminList type="reports" />} />
            <Route path="tags" element={<AdminTags />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="activity" element={<AdminActivity />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
function Overview({ admin }) {
  const { user } = useApp(),
    { data, error } = useLoad(admin ? "/admin/posts" : "/me/posts");
  let posts = Array.isArray(data) ? data : [],
    metrics = [
      ["Total stories", posts.length, FileText],
      ["Total views", posts.reduce((a, p) => a + p.views, 0), Eye],
      ["Reactions", posts.reduce((a, p) => a + p.reactions_count, 0), Heart],
      ["Bookmarks", posts.reduce((a, p) => a + p.bookmarks_count, 0), Bookmark],
    ];
  const chartPosts = [...posts].reverse().slice(-10).map(p => ({ name: p.title.length > 16 ? p.title.slice(0, 16) + '…' : p.title, title: p.title, views: Number(p.views) || 0 }));
  const statusColors = { published: '#4f8068', pending: '#d6a45b', scheduled: '#7393a6', draft: '#a5b3a7', rejected: '#c97770' };
  const statuses = Object.keys(statusColors).map(name => ({ name, value: posts.filter(p => p.status === name).length, color: statusColors[name] }));
  const activeStatuses = statuses.filter(s => s.value > 0);
  return (
    <>
      <div className="dash-title">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>
            {admin
              ? "Platform overview"
              : "Good to see you, " + user.name.split(" ")[0] + "."}
          </h1>
          <p>
            {admin
              ? "Manage the stories and community on BlogSphere."
              : "Here’s how your stories are performing."}
          </p>
        </div>
        {admin && <button type="button" className="btn outline" onClick={() => { const esc = x => '"' + String(x ?? '').replaceAll('"', '""') + '"'; const csv = ['Title,Status,Views,Reactions,Bookmarks', ...posts.map(p => [p.title, p.status, p.views, p.reactions_count, p.bookmarks_count].map(esc).join(','))].join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const link = document.createElement('a'); link.href = url; link.download = 'blogsphere-analytics.csv'; link.click(); URL.revokeObjectURL(url); }}>Export CSV</button>}
        <Link
          className="btn primary"
          to={admin ? "/admin/posts" : "/dashboard/write"}
        >
          {admin ? "Manage stories" : "New story"} <Plus size={18} />
        </Link>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="stat-grid">
        {metrics.map(([label, value, Icon]) => (
          <div className="stat" key={label}>
            <div>
              <span>{label}</span>
              <strong>{value.toLocaleString()}</strong>
            </div>
            <div className="stat-icon">
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid analytics-grid">
        <div className="panel analytics-card">
          <div className="analytics-heading"><div><span className="eyebrow">READERSHIP</span><h3>Story performance</h3><p className="muted">Lifetime views across your latest stories</p></div><span className="analytics-badge">Last {chartPosts.length} stories</span></div>
          <div className="analytics-chart" role="img" aria-label="Views by story chart">
            {chartPosts.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartPosts}
                  margin={{ top: 16, right: 12, left: -22, bottom: 8 }}
                >
                  <defs>
                    <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#729c7f" stopOpacity={0.38} />
                      <stop offset="100%" stopColor="#729c7f" stopOpacity={0.015} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} interval="preserveStartEnd" minTickGap={20} dy={10} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <Tooltip content={({ active, payload }) => active && payload?.length ? <div className="chart-tooltip"><strong>{payload[0].payload.title}</strong><span>{Number(payload[0].value).toLocaleString()} views</span></div> : null} cursor={{ stroke: 'var(--accent)', strokeDasharray: '3 4' }} />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="#4f8068"
                    strokeWidth={3}
                    fill="url(#viewsGradient)"
                    dot={{ r: 4, fill: 'var(--surface)', stroke: '#4f8068', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#4f8068', stroke: 'var(--surface)', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Empty text="Publish a story to see your analytics" />
            )}
          </div>
        </div>
        <div className="panel analytics-card status-card">
          <div className="analytics-heading"><div><span className="eyebrow">PUBLISHING</span><h3>Story status</h3><p className="muted">Where your stories stand</p></div></div>
          <div className="status-chart">
            {activeStatuses.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={activeStatuses} dataKey="value" nameKey="name" innerRadius="72%" outerRadius="95%" paddingAngle={3} stroke="none">{activeStatuses.map(s => <Cell key={s.name} fill={s.color} />)}</Pie><Tooltip formatter={(value, name) => [value, name]} contentStyle={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: 10 }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{posts.length}</strong><span>stories</span></div></div><div className="status-legend">{statuses.map(s => <div key={s.name}><span className="legend-dot" style={{ background: s.color }} /><span>{s.name}</span><b>{s.value}</b></div>)}</div></> : <Empty text="Your story breakdown will appear here" />}
          </div>
        </div>
      </div>
      <div className="panel">
        <h3>Recent stories</h3>
        {posts.length ? (
          <PostTable posts={posts.slice(0, 5)} admin={admin} />
        ) : (
          <Empty text="Your stories will appear here" />
        )}
      </div>
    </>
  );
}
function PostTable({ posts, admin, actions }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Story</th>
            <th>Status</th>
            <th>Views</th>
            <th>Reactions</th>
            {actions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p.id}>
              <td>
                <div className="table-story">
                  <img src={img(p)} alt="" />
                  <div>
                    <Link to={postHref(p)}>{p.title}</Link>
                    <small>{admin ? p.user.name : p.category}</small>
                  </div>
                </div>
              </td>
              <td>
                <span className={"status " + p.status}>{p.status}</span>
              </td>
              <td>{p.views}</td>
              <td>{p.reactions_count}</td>
              {actions && <td>{actions(p)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ManagePosts({ admin }) {
  const { data, error, reload } = useLoad(admin ? "/admin/posts" : "/me/posts"),
    { notify } = useApp();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const filteredPosts = (Array.isArray(data) ? data : []).filter(p => (filter === "all" || p.status === filter) && p.title.toLowerCase().includes(query.toLowerCase()));
  async function act(p, body) {
    try {
      await api("/admin/posts/" + p.id, "PATCH", body);
      reload();
      notify("Story updated");
    } catch (e) {
      notify(e.message);
    }
  }
  async function del(p) {
    if (!confirm("Delete this story?")) return;
    try {
      await api("/posts/" + p.id, "DELETE");
      reload();
      notify("Story deleted");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <>
      <div className="dash-title">
        <div>
          <h1>{admin ? "All stories" : "My stories"}</h1>
          <p>Organize and manage your articles.</p>
        </div>
        {!admin && (
          <Link className="btn primary" to="/dashboard/write">
            <Plus size={18} /> New story
          </Link>
        )}
      </div>
      <div className="filters">
        <input aria-label="Search stories" placeholder="Search stories…" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}/>
        {["all", "published", "pending", "scheduled", "draft", "rejected"].map((x) => (
          <button
            className={filter === x ? "selected" : ""}
            key={x}
            onClick={() => { setFilter(x); setPage(1); }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="panel">
        {error ? (
          <Empty error={error} />
        ) : (
          <PostTable
            posts={filteredPosts.slice((page - 1) * 10, page * 10)}
            admin={admin}
            actions={(p) => (
              <div className="table-actions">
                {admin ? (
                  <>
                    <button
                      className="text-btn"
                      onClick={() => act(p, { status: "published" })}
                    >
                      Approve
                    </button>
                    <button
                      className="text-btn"
                      onClick={() => confirm('Reject this story?') && act(p, { status: "rejected" })}
                    >
                      Reject
                    </button>
                    <button
                      className="text-btn"
                      onClick={() => act(p, { featured: !p.featured })}
                    >
                      {p.featured ? "Unfeature" : "Feature"}
                    </button>
                  </>
                ) : (
                  <Link className="text-btn" to={"/dashboard/edit/" + p.id}>
                    Edit
                  </Link>
                )}
                <button
                  className="danger"
                  onClick={() => del(p)}
                  aria-label="Delete"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            )}
          />
        )}
      </div>
      <Pagination total={filteredPosts.length} page={page} onPage={setPage}/>
    </>
  );
}
function Editor() {
  const { id } = useParams();
  const { notify } = useApp();
  const nav = useNavigate();
  const { data: cats } = useLoad('/categories');
  const { data: availableTags } = useLoad('/tags');
  const [postId, setPostId] = useState(id || null);
  const [values, setValues] = useState({ title: '', excerpt: '', content: '', category: 'Lifestyle', slug: '', seo_title: '', meta_description: '', tags: [], scheduled_at: '', image: '', status: 'draft' });
  const [file, setFile] = useState(null);
  const [coverOpen, setCoverOpen] = useState(false);
  const [removeCover, setRemoveCover] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveState, setSaveState] = useState('Not saved yet');
  const [lastSaved, setLastSaved] = useState(null);
  const [preview, setPreview] = useState(false);
  const [ready, setReady] = useState(!id);
  const [dirty, setDirty] = useState(false);
  const saveTimer = React.useRef(null);
  const saveLock = React.useRef(false);
  const revision = React.useRef(0);
  const currentId = React.useRef(id || null);
  const currentValues = React.useRef(values);
  const currentFile = React.useRef(file);
  currentValues.current = values;
  currentFile.current = file;
  useEffect(() => {
    if (!id) return;
    api('/posts/' + id).then(p => {
      const content = p.content_format === 'html' ? p.content : renderToStaticMarkup(<Markdown>{p.content}</Markdown>);
      setValues({ ...p, content, tags: Array.isArray(p.tags) ? p.tags : [], scheduled_at: p.scheduled_at ? p.scheduled_at.slice(0, 16) : '' });
      setReady(true);
    }).catch(e => notify(e.message));
  }, [id]);
  useEffect(() => {
    const warn = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const update = (name, value) => { revision.current += 1; setValues(v => ({ ...v, [name]: value })); setDirty(true); setSaveState('Unsaved changes'); };
  const slugify = value => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const wordCount = (values.content.replace(/<[^>]*>/g, ' ').trim().match(/\S+/g) || []).length;
  async function save(status = 'draft', leave = false) {
    if (saveLock.current) return;
    const v = currentValues.current;
    if (!v.title.trim() || !v.excerpt.trim() || !v.content.replace(/<[^>]*>/g, '').trim()) { if (leave) notify('Add a title, description, and story before saving.'); return; }
    const savingRevision = revision.current;
    saveLock.current = true; setBusy(true); setSaveState('Saving…');
    const body = new FormData();
    ['title', 'excerpt', 'content', 'category', 'slug', 'seo_title', 'meta_description', 'scheduled_at'].forEach(k => { if (v[k]) body.append(k, v[k]); });
    body.append('status', status); body.append('content_format', 'html');
    (v.tags || []).forEach((tag, i) => body.append(`tags[${i}]`, tag));
    if (currentFile.current) body.append('cover', currentFile.current);
    if (removeCover) body.append('remove_cover', '1');
    if (currentId.current) body.append('_method', 'PUT');
    try {
      const result = await api(currentId.current ? '/posts/' + currentId.current : '/posts', currentId.current && isDemo ? 'PUT' : 'POST', body);
      currentId.current = result.id; setPostId(result.id); setFile(null); setRemoveCover(false); if (revision.current === savingRevision) { setDirty(false); setSaveState('All changes saved'); } else setSaveState('Unsaved changes'); setLastSaved(new Date());
      if (status !== 'draft' || leave) { notify(status === 'scheduled' ? 'Story submitted for approval and scheduling' : status === 'pending' ? 'Story submitted for approval' : 'Draft saved'); nav('/dashboard/posts'); }
    } catch (e) { setSaveState('Save failed'); notify(e.message); }
    finally { setBusy(false); saveLock.current = false; if (revision.current !== savingRevision && currentValues.current.status === 'draft') setTimeout(() => save('draft'), 2500); }
  }
  useEffect(() => {
    if (!ready || !dirty || values.status !== 'draft') return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save('draft'), 2500);
    return () => clearTimeout(saveTimer.current);
  }, [values, ready, dirty]);
  const addTag = () => { const tag = tagInput.trim(); if (tag && !values.tags.includes(tag) && values.tags.length < 10) update('tags', [...values.tags, tag]); setTagInput(''); };
  const coverPreview = file ? URL.createObjectURL(file) : values.image;
  return <div className="writing-workspace">
    <div className="writing-top"><div><span className="eyebrow">THE WRITER'S DESK</span><h1>{postId ? 'Edit your story' : 'Write a story'}</h1><p>A quiet space for your best ideas.</p></div><div className="writing-top-actions"><span className="save-indicator">{saveState}{lastSaved && ` · ${lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}</span><button type="button" className="btn outline" onClick={() => setPreview(true)}>Preview</button></div></div>
    <div className="writing-layout"><main className="writing-canvas"><input className="writing-title" aria-label="Story title" value={values.title} maxLength={180} placeholder="A title worth reading…" onChange={e => { update('title', e.target.value); if (!postId) update('slug', slugify(e.target.value)); }}/><textarea className="writing-subtitle" aria-label="Short description" value={values.excerpt} maxLength={300} rows={2} placeholder="A short introduction to your story…" onChange={e => update('excerpt', e.target.value)}/><div className="writing-divider"/><RichEditor value={values.content} onChange={content => update('content', content)} onError={notify}/><div className="writing-stats">{wordCount} words <span>·</span> {values.content.replace(/<[^>]*>/g, '').length} characters <span>·</span> {Math.max(1, Math.ceil(wordCount / 200))} min read</div></main>
    <aside className="publishing-sidebar"><div className="publishing-heading"><span className="eyebrow">PUBLISHING</span><h2>Story settings</h2></div><label>Status<select value={values.status} onChange={e => update('status', e.target.value)}><option value="draft">Draft</option><option value="pending">Ready for review</option><option value="scheduled">Scheduled</option></select></label><label>Category<select value={values.category} onChange={e => update('category', e.target.value)}>{(Array.isArray(cats) ? cats : ['Lifestyle']).map(c => <option key={c}>{c}</option>)}</select></label><label>Tags<div className="tag-entry"><input value={tagInput} maxLength={30} placeholder="Add a tag" onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}/><button type="button" onClick={addTag} aria-label="Add tag"><Plus size={16}/></button></div></label>{Array.isArray(availableTags) && availableTags.length > 0 && <div className="tag-suggestions">{availableTags.filter(tag => !values.tags.includes(tag)).slice(0, 8).map(tag => <button type="button" key={tag} onClick={() => { if (values.tags.length < 10) update('tags', [...values.tags, tag]); }}>{tag}</button>)}</div>}<div className="tag-list">{values.tags.map(tag => <button type="button" key={tag} title={`Remove ${tag}`} onClick={() => update('tags', values.tags.filter(t => t !== tag))}>{tag} ×</button>)}</div><label>Cover image<button type="button" className="cover-picker" onClick={() => setCoverOpen(true)}>{coverPreview ? <img src={coverPreview} alt="Story cover preview"/> : <><ImagePlus size={23}/> Add a cover image</>}</button></label>{coverPreview && <button type="button" className="text-btn" onClick={() => { setFile(null); setRemoveCover(true); update('image', ''); }}>Remove cover</button>}<label>URL slug<input value={values.slug || ''} placeholder="your-story-title" onChange={e => update('slug', slugify(e.target.value))}/></label><label>SEO title<input value={values.seo_title || ''} maxLength={180} placeholder="Search result title" onChange={e => update('seo_title', e.target.value)}/></label><label>Meta description<textarea value={values.meta_description || ''} maxLength={300} rows={3} placeholder="Describe this story for search" onChange={e => update('meta_description', e.target.value)}/></label>{values.status === 'scheduled' && <label>Publish on<input type="datetime-local" value={values.scheduled_at || ''} onChange={e => update('scheduled_at', e.target.value)}/></label>}<div className="publish-actions"><button type="button" className="btn outline" disabled={busy} onClick={() => save('draft', true)}>Save draft</button><button type="button" className="btn primary" disabled={busy} onClick={() => save(values.status === 'scheduled' ? 'scheduled' : 'pending', true)}>{values.status === 'scheduled' ? 'Schedule story' : 'Submit for approval'} <ArrowUpRight size={16}/></button></div></aside></div>
    {preview && <div className="editor-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setPreview(false); }}><div className="story-preview" role="dialog" aria-modal="true" aria-label="Story preview"><button type="button" className="preview-close" onClick={() => setPreview(false)}><X size={20}/> Close preview</button><span className="eyebrow">ARTICLE PREVIEW</span><h1>{values.title || 'Untitled story'}</h1><p>{values.excerpt}</p><div className="markdown-body" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(values.content, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allowfullscreen", "frameborder"] }) }}/></div></div>}
    {coverOpen && <div className="editor-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCoverOpen(false); }}><div className="editor-modal" role="dialog" aria-modal="true" aria-label="Choose cover image"><h3>Story cover</h3><p>Choose a JPEG, PNG, or WebP image up to 5 MB.</p><label className="upload-picker"><ImagePlus size={24}/>{file?.name || 'Choose an image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { setFile(e.target.files?.[0] || null); setRemoveCover(false); setDirty(true); }}/></label><div className="editor-modal-actions"><button type="button" className="btn outline" onClick={() => setCoverOpen(false)}>Cancel</button><button type="button" className="btn primary" onClick={() => setCoverOpen(false)}>Done</button></div></div></div>}
  </div>;
}
function Saved() {
  const { notify } = useApp();
  const { data: bookmarks, error, reload: reloadBookmarks } = useLoad('/me/bookmarks');
  const { data: collections, reload: reloadCollections } = useLoad('/me/collections');
  const { data: history, reload: reloadHistory } = useLoad('/me/history');
  const [name, setName] = useState('');
  const [bookmarkPage, setBookmarkPage] = useState(1);
  const [collectionPage, setCollectionPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  async function createCollection(e) {
    e.preventDefault();
    try { await api('/me/collections', 'POST', { name }); setName(''); reloadCollections(); notify('Collection created'); }
    catch (error) { notify(error.message); }
  }
  async function toggleCollection(collectionId, postId) {
    try { await api(`/me/collections/${collectionId}/posts/${postId}`, 'POST'); reloadCollections(); notify('Collection updated'); }
    catch (error) { notify(error.message); }
  }
  async function removeCollection(collectionId) {
    if (!confirm('Delete this collection? Your bookmarks will remain saved.')) return;
    try { await api('/me/collections/' + collectionId, 'DELETE'); reloadCollections(); notify('Collection removed'); }
    catch (error) { notify(error.message); }
  }
  async function historyAction(postId, method) {
    try { await api('/me/history/' + postId, method); reloadHistory(); notify(method === 'PATCH' ? 'Marked as read' : 'Removed from history'); }
    catch (error) { notify(error.message); }
  }
  return <div className="reading-list-page"><div className="dash-title"><div><h1>Reading list</h1><p>Keep good stories close.</p></div></div>
    <section><h2>Saved stories</h2>{error ? <Empty error={error} retry={reloadBookmarks}/> : !bookmarks ? <div className="loading">Loading saved stories…</div> : bookmarks.length ? <div className="saved-grid">{bookmarks.slice((bookmarkPage - 1) * 9, bookmarkPage * 9).map(p => <div key={p.id}><PostCard p={p}/>{Array.isArray(collections) && collections.length > 0 && <select aria-label={`Add ${p.title} to a collection`} defaultValue="" onChange={e => { if (e.target.value) { toggleCollection(e.target.value, p.id); e.target.value = ''; } }}><option value="">Add to collection…</option>{collections.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select>}</div>)}</div> : <Empty text="No saved stories yet"/>}<Pagination total={Array.isArray(bookmarks) ? bookmarks.length : 0} page={bookmarkPage} onPage={setBookmarkPage} perPage={9}/></section>
    <section><div className="reading-list-heading"><h2>Collections</h2><form onSubmit={createCollection}><input value={name} maxLength={80} required placeholder="New collection name" aria-label="New collection name" onChange={e => setName(e.target.value)}/><button className="btn primary">Create</button></form></div>{Array.isArray(collections) && collections.length ? collections.slice((collectionPage - 1) * 5, collectionPage * 5).map(c => <div className="collection-panel" key={c.id}><div><h3>{c.name}</h3><button type="button" className="text-btn" onClick={() => removeCollection(c.id)}>Delete collection</button></div><CollectionPosts posts={c.posts} onRemove={postId => toggleCollection(c.id, postId)}/></div>) : <Empty text="Organize saved stories into collections"/>}<Pagination total={Array.isArray(collections) ? collections.length : 0} page={collectionPage} onPage={setCollectionPage} perPage={5}/></section>
    <section><h2>Reading history</h2>{Array.isArray(history) && history.length ? <div className="history-list">{history.slice((historyPage - 1) * 10, historyPage * 10).map(row => <div key={row.post.id}><Link to={postHref(row.post)}>{row.post.title}</Link><span>{row.is_read ? 'Read' : 'Recently viewed'}</span>{!row.is_read && <button type="button" onClick={() => historyAction(row.post.id, 'PATCH')}>Mark read</button>}<button type="button" onClick={() => historyAction(row.post.id, 'DELETE')}>Remove</button></div>)}</div> : <Empty text="Your recently viewed stories will appear here"/>}<Pagination total={Array.isArray(history) ? history.length : 0} page={historyPage} onPage={setHistoryPage}/></section>
  </div>;
}
function CollectionPosts({ posts, onRemove }) {
  const [page, setPage] = useState(1);
  if (!Array.isArray(posts) || posts.length === 0) return <p>No stories in this collection yet.</p>;
  return <><div className="collection-items">{posts.slice((page - 1) * 10, page * 10).map(p => <span key={p.id}><Link to={postHref(p)}>{p.title}</Link><button type="button" title="Remove from collection" onClick={() => onRemove(p.id)}>×</button></span>)}</div><Pagination total={posts.length} page={page} onPage={setPage}/></>;
}
function Notifications() {
  const { data, error } = useLoad("/me/notifications");
  const [page, setPage] = useState(1);
  const items = Array.isArray(data) ? data : [];
  return (
    <>
      <h1>Notifications</h1>
      <div className="panel">
        {items.length ? (
          items.slice((page - 1) * 12, page * 12).map((n) => (
            <div className="notification" key={n.id}>
              <Bell size={18} />
              <div>
                {n.message}
                <small>{date(n.created_at)}</small>
              </div>
            </div>
          ))
        ) : (
          <Empty error={error} text="You're all caught up" />
        )}
        <Pagination total={items.length} page={page} onPage={setPage} perPage={12} />
      </div>
    </>
  );
}
function Profile() {
  const { user, login, notify } = useApp();
  async function submit(e) {
    e.preventDefault();
    try {
      let u = await api(
        "/me",
        "POST",
        (() => { const body = new FormData(e.target); for (const key of ["avatar_file", "cover_file"]) if (!body.get(key)?.size) body.delete(key); body.append("_method", "PUT"); return body; })(),
      );
      setSession(u, JSON.parse(localStorage.getItem("bs_token") || "null"));
      login(u, JSON.parse(localStorage.getItem("bs_token") || "null"));
      notify("Profile updated");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <>
      <h1>My profile</h1>
      <form className="panel editor" onSubmit={submit}>
        <Avatar user={user} />
        <label>
          Name
          <input name="name" defaultValue={user.name} required />
        </label>
        <label>
          Bio
          <textarea name="bio" defaultValue={user.bio || ""} rows={4} />
        </label>
        <label>Profile picture<input type="file" name="avatar_file" accept="image/jpeg,image/png,image/webp" /></label>
        <label>Cover photo<input type="file" name="cover_file" accept="image/jpeg,image/png,image/webp" /></label>
        <label>Website<input type="url" name="website" defaultValue={user.website || ""} placeholder="https://example.com" /></label>
        <label>Social media link<input type="url" name="social_url" defaultValue={user.social_url || ""} placeholder="https://social.example/you" /></label>
        <button className="btn primary">Save changes</button>
      </form>
    </>
  );
}
function AdminList({ type }) {
  const { data, error, reload } = useLoad("/admin/" + type),
    { notify } = useApp();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [userFilter, setUserFilter] = useState("all");
  const [page, setPage] = useState(1);
  const rows = (Array.isArray(data) ? data : []).filter(row => (typeof row === 'string' ? row : [row.name, row.email, row.reason, row.body, row.status].join(' ')).toLowerCase().includes(query.toLowerCase()) && (type !== 'users' || userFilter === 'all' || (userFilter === 'blocked' ? row.blocked : !row.blocked)));
  async function action(path, method, body) {
    try {
      await api("/admin/" + type + path, method, body);
      reload();
      notify("Updated successfully");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <>
      <div className="dash-title">
        <div>
          <h1 className="capitalize">{type}</h1>
          <p>Manage platform {type}.</p>
        </div>
      </div>
      {type === "categories" && (
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            action("", "POST", { name });
            setName("");
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="New category"
          />
          <button className="btn primary">Add category</button>
        </form>
      )}
      {(type === 'users' || type === 'reports') && <div className="admin-search"><input aria-label={`Search ${type}`} placeholder={`Search ${type}…`} value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}/>{type === 'users' && <select aria-label="Filter users" value={userFilter} onChange={e => { setUserFilter(e.target.value); setPage(1); }}><option value="all">All users</option><option value="active">Active</option><option value="blocked">Blocked</option></select>}</div>}
      <div className="panel">
        {error ? (
          <Empty error={error} />
        ) : rows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{type === "categories" ? "Category" : "Details"}</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice((page - 1) * 10, page * 10).map((r, i) => (
                  <tr key={r.id || i}>
                    <td>
                      {typeof r === "string" ? (
                        r
                      ) : (
                        <>
                          <strong>{r.name || r.reason || r.body}</strong>
                          <small>
                            {r.email || r.post?.title || r.user?.name}{" "}
                            {r.role || r.status}
                          </small>
                        </>
                      )}
                    </td>
                    <td>
                      {type === "users" ? (
                        <button
                          className="text-btn"
                          disabled={r.role === "admin"}
                          onClick={() => confirm(`${r.blocked ? 'Unblock' : 'Block'} ${r.name}?`) && action("/" + r.id, "PATCH", { blocked: !r.blocked })}
                        >
                          {r.blocked ? "Unblock" : "Block"}
                        </button>
                      ) : type === "reports" ? (
                        <button
                          className="text-btn"
                          disabled={r.status === "resolved"}
                          onClick={() =>
                            action("/" + r.id, "PATCH", { status: "resolved" })
                          }
                        >
                          Resolve
                        </button>
                      ) : (
                        <button
                          className="danger"
                          onClick={() =>
                            confirm("Delete this item?") &&
                            action(
                              "/" + encodeURIComponent(r.id || r),
                              "DELETE",
                            )
                          }
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty text="No items yet" />
        )}
      </div>
      <Pagination total={rows.length} page={page} onPage={setPage}/>
    </>
  );
}
createRoot(document.getElementById("root")).render(<ErrorBoundary><App /></ErrorBoundary>);

function AdminTags() {
  const { notify } = useApp();
  const { data, error, reload } = useLoad('/tags');
  const [name, setName] = useState('');
  const [page, setPage] = useState(1);
  const tags = Array.isArray(data) ? data : [];
  async function add(e) { e.preventDefault(); try { await api('/admin/tags', 'POST', { name }); setName(''); reload(); notify('Tag added'); } catch (error) { notify(error.message); } }
  async function remove(name) { if (!confirm(`Delete tag ${name}?`)) return; try { await api('/admin/tags/' + encodeURIComponent(name), 'DELETE'); reload(); notify('Tag deleted'); } catch (error) { notify(error.message); } }
  return <div><div className="dash-title"><div><h1>Tags</h1><p>Manage story topics.</p></div></div><form className="inline-form" onSubmit={add}><input value={name} onChange={e => setName(e.target.value)} maxLength={30} required placeholder="New tag" aria-label="New tag"/><button className="btn primary">Add tag</button></form>{error ? <Empty error={error} retry={reload}/> : tags.length ? <div className="panel tag-admin-list">{tags.slice((page - 1) * 12, page * 12).map(tag => <div key={tag}><span>{tag}</span><button type="button" className="text-btn" onClick={() => remove(tag)}>Delete</button></div>)}</div> : <Empty text="No tags yet"/>}<Pagination total={tags.length} page={page} onPage={setPage} perPage={12}/></div>;
}
function AdminSettings() {
  const { notify } = useApp();
  const { data, error, reload } = useLoad('/site-settings');
  async function submit(e) { e.preventDefault(); const body = new FormData(e.target); for (const key of ['logo_file', 'favicon_file']) if (!body.get(key)?.size) body.delete(key); body.append('_method', 'PUT'); try { await api('/admin/settings', 'POST', body); reload(); notify('Website settings saved'); } catch (error) { notify(error.message); } }
  return <div><div className="dash-title"><div><h1>Website settings</h1><p>Set the public identity of BlogSphere.</p></div></div>{error ? <Empty error={error} retry={reload}/> : data ? <form key={JSON.stringify(data)} className="panel editor" onSubmit={submit}><label>Website name<input name="name" defaultValue={data.name} maxLength={100} required/></label><label>Description<textarea name="description" defaultValue={data.description || ''} maxLength={300} rows={3}/></label><label>Logo<input type="file" name="logo_file" accept="image/jpeg,image/png,image/webp"/></label>{data.logo && <img className="setting-image" src={data.logo} alt="Current logo"/>}<label>Favicon<input type="file" name="favicon_file" accept="image/jpeg,image/png,image/webp"/></label>{data.favicon && <img className="setting-image" src={data.favicon} alt="Current favicon"/>}<button className="btn primary">Save settings</button></form> : <div className="loading">Loading settings…</div>}</div>;
}
function AdminActivity() {
  const { data, error, reload } = useLoad('/admin/activity');
  const [page, setPage] = useState(1);
  const items = Array.isArray(data) ? data : [];
  return <div><div className="dash-title"><div><h1>Activity log</h1><p>Recent administrator actions.</p></div></div>{error ? <Empty error={error} retry={reload}/> : items.length ? <div className="panel activity-list">{items.slice((page - 1) * 15, page * 15).map(item => <div key={item.id}><b>{item.user_name || 'Administrator'}</b><span>{item.action}{item.details ? ` · ${item.details}` : ''}</span><small>{date(item.created_at)}</small></div>)}</div> : <Empty text="No administrator actions recorded yet"/>}<Pagination total={items.length} page={page} onPage={setPage} perPage={15}/></div>;
}
