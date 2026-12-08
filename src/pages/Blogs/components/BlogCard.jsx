import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock } from "lucide-react";

const CATEGORY_LABELS = {
  devlog: "Dev Log",
  tutorial: "Tutorial",
  events: "Event Recap",
  career: "Career & Growth",
};

export const BlogCard = memo(function BlogCard({ blog }) {
  return (
    <Link
      to={`/blogs/${blog.slug}`}
      className="group flex flex-col p-5 sm:p-6 rounded-2xl bg-white/75 backdrop-blur-md border border-[#15141a]/10 shadow-[0_6px_28px_rgba(0,0,0,0.05)] hover:shadow-[0_14px_38px_rgba(0,191,174,0.14)] hover:border-[#00bfae]/40 transition-all duration-300"
    >
      {/* Top Meta Row */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-[#15141a]/5 text-[#15141a]/80 border border-[#15141a]/10">
          {CATEGORY_LABELS[blog.category] || blog.category}
        </span>
        <div className="flex items-center gap-2 text-xs font-mono text-[#15141a]/50">
          <span>{blog.date}</span>
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {blog.readTime}
          </span>
        </div>
      </div>

      {/* Title & Excerpt */}
      <h3 className="font-['Syne'] font-bold text-lg sm:text-xl text-[#15141a] leading-snug tracking-tight mb-2.5 group-hover:text-[#008f82] transition-colors">
        {blog.title}
      </h3>

      <p className="font-['Space_Grotesk'] text-sm text-[#15141a]/65 leading-relaxed line-clamp-3 mb-4 flex-1">
        {blog.excerpt}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {(blog.tags || []).slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-[#15141a]/5 text-[#15141a]/70"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="pt-3.5 border-t border-[#15141a]/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-full bg-[#15141a] text-white text-[11px] font-mono font-bold flex items-center justify-center">
            {blog.author?.avatar || "RX"}
          </span>
          <div className="leading-tight">
            <div className="text-xs font-semibold text-[#15141a]">
              {blog.author?.name}
            </div>
            <div className="text-[11px] text-[#15141a]/50">
              {blog.author?.role}
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#15141a]/60 group-hover:text-[#008f82] transition-colors">
          Read
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
});
