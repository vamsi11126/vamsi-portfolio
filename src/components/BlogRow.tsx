import { Link } from 'react-router-dom';
import type { Post } from '../data/posts';

interface BlogRowProps {
  post: Post;
}

export function BlogRow({ post }: BlogRowProps) {
  return (
    <Link className="blog-row" to={`/writing/${post.id}`}>
      <div className="blog-date tabular">{post.date}</div>
      <div>
        <div className="blog-title">{post.title}</div>
        <div className="blog-desc">{post.desc}</div>
      </div>
      <div className="blog-arrow" aria-hidden="true">
        ↗
      </div>
    </Link>
  );
}
