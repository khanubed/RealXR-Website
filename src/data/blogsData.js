/**
 * blogsData.js
 * ─────────────────────────────────────────────────────────────────
 * Thin Markdown loader for RealXR Blogs (src/content/blogs/*.md).
 * Parses YAML frontmatter + Markdown body at build time via Vite's
 * import.meta.glob so adding a new blog is simply dropping a .md file.
 * ─────────────────────────────────────────────────────────────────
 */

export const BLOG_CATEGORIES = [
  { id: "all", label: "All Posts" },
  { id: "devlog", label: "Dev Logs" },
  { id: "tutorial", label: "Tutorials" },
  { id: "events", label: "Event Recaps" },
  { id: "career", label: "Career & Growth" },
];

const stripQuotes = (str = "") =>
  str.trim().replace(/^["'](.*)["']$/, "$1");

const parseInlineArray = (raw) => {
  const inner = raw.trim().slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(",").map((item) => stripQuotes(item));
};

/**
 * Lightweight zero-dependency YAML frontmatter parser tailored for
 * RealXR blog .md files (scalars, inline/block arrays, nested objects).
 */
function parseFrontmatter(rawMarkdown) {
  const normalized = rawMarkdown.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: normalized.trim() };
  }

  const yamlBlock = match[1];
  const content = match[2].trim();
  const data = {};
  const lines = yamlBlock.split("\n");

  let currentKey = null;
  let currentMode = null; // "array" | "object"

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;

    // Block array item: `  - "value"`
    const arrayItemMatch = line.match(/^\s+-\s+(.*)$/);
    if (arrayItemMatch && currentKey && currentMode === "array") {
      data[currentKey].push(stripQuotes(arrayItemMatch[1]));
      continue;
    }

    // Nested object property: `  name: "Value"`
    const nestedPropMatch = line.match(/^\s+([a-zA-Z0-9_]+):\s*(.*)$/);
    if (nestedPropMatch && currentKey && currentMode === "object") {
      data[currentKey][nestedPropMatch[1]] = stripQuotes(nestedPropMatch[2]);
      continue;
    }

    // Top-level `key: value`
    const topMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (!topMatch) continue;

    const key = topMatch[1];
    const rawVal = topMatch[2].trim();

    if (!rawVal) {
      // Look ahead via subsequent indented lines
      data[key] = null;
      currentKey = key;
      currentMode = null;
    } else if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
      data[key] = parseInlineArray(rawVal);
      currentKey = null;
      currentMode = null;
    } else if (rawVal === "true" || rawVal === "false") {
      data[key] = rawVal === "true";
      currentKey = null;
      currentMode = null;
    } else {
      data[key] = stripQuotes(rawVal);
      currentKey = null;
      currentMode = null;
    }

    // Initialize container if rawVal was empty
    if (rawVal === "") {
      const idx = lines.indexOf(line);
      const nextLine = lines[idx + 1] || "";
      if (/^\s+-\s+/.test(nextLine)) {
        data[key] = [];
        currentMode = "array";
      } else if (/^\s+[a-zA-Z0-9_]+:/.test(nextLine)) {
        data[key] = {};
        currentMode = "object";
      }
    }
  }

  return { data, content };
}

function buildExcerpt(markdown, fallback = "") {
  if (fallback) return fallback;
  const plain = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^#{1,6}\s+.*$/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 165 ? `${plain.slice(0, 162)}...` : plain;
}

export function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function extractHeadings(markdown = "") {
  const headings = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let inCode = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;

    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (m) {
      const level = m[1].length;
      const text = m[2].trim();
      headings.push({ level, text, id: slugifyHeading(text) });
    }
  }
  return headings;
}

const rawFiles = import.meta.glob("../content/blogs/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const BLOGS = Object.entries(rawFiles)
  .map(([filePath, raw]) => {
    const fileSlug = filePath.split("/").pop().replace(/\.md$/, "");
    const { data, content } = parseFrontmatter(raw);
    const slug = data.slug || fileSlug;

    return {
      id: data.id || slug,
      slug,
      title: data.title || slug,
      category: data.category || "devlog",
      date: data.date || "2026-01-01",
      updatedAt: data.updatedAt || data.date || "2026-01-01",
      readTime: data.readTime || "6 min read",
      featured: Boolean(data.featured),
      primaryKeyword: data.primaryKeyword || "",
      keywords: Array.isArray(data.keywords) ? data.keywords : [],
      metaDescription: data.metaDescription || buildExcerpt(content),
      excerpt: data.metaDescription || buildExcerpt(content),
      tags: Array.isArray(data.tags) ? data.tags : [],
      author: data.author || {
        name: "RealXR Lab",
        role: "Spatial Computing Team",
        avatar: "RX",
      },
      coverGradient:
        data.coverGradient ||
        "linear-gradient(135deg, #0d9488 0%, #0891b2 100%)",
      coverEmoji: data.coverEmoji || "🥽",
      relatedProjectId: data.relatedProjectId || "",
      relatedEventSlug: data.relatedEventSlug || "",
      content,
    };
  })
  .sort((a, b) => new Date(b.date) - new Date(a.date));

export function fetchBlogs({
  query = "",
  category = "all",
  page = 1,
  perPage = 9,
} = {}) {
  const term = query.trim().toLowerCase();
  const filtered = BLOGS.filter((blog) => {
    const catMatch = category === "all" || blog.category === category;
    if (!catMatch) return false;
    if (!term) return true;

    return (
      blog.title.toLowerCase().includes(term) ||
      blog.excerpt.toLowerCase().includes(term) ||
      blog.primaryKeyword.toLowerCase().includes(term) ||
      blog.tags.some((t) => t.toLowerCase().includes(term)) ||
      blog.author?.name?.toLowerCase().includes(term)
    );
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;

  return {
    data: filtered.slice(start, start + perPage),
    total,
    totalPages,
    page: safePage,
  };
}

export function fetchBlogBySlug(slugOrId) {
  return (
    BLOGS.find((b) => b.slug === slugOrId || b.id === slugOrId) ?? null
  );
}

export function getRelatedBlogs(currentBlog, limit = 3) {
  if (!currentBlog) return [];
  const currentTags = new Set(currentBlog.tags || []);

  return BLOGS.filter((b) => b.slug !== currentBlog.slug)
    .map((b) => {
      let score = b.category === currentBlog.category ? 2 : 0;
      for (const t of b.tags || []) {
        if (currentTags.has(t)) score += 1;
      }
      return { blog: b, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.blog);
}
