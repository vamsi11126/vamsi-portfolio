import { Fragment } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { POSTS } from '../data/posts';
import { PageTransition } from '../components/PageTransition';

export function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const post = POSTS.find((item) => item.id === id);

  if (!post) {
    return <Navigate to="/writing" replace />;
  }

  return (
    <PageTransition>
      <div className="inner-hero">
        <Link className="back" to="/writing">
          ← ALL WRITING
        </Link>
        <div className="eyebrow tabular">
          {post.tag} / {post.date}
        </div>
        <h1>{post.title}</h1>
        <p>{post.desc}</p>
      </div>

      <article className="article-body">
        {post.body.map((paragraph, index) => (
          <Fragment key={index}>
            {index === 1 && <h2>What I&apos;m learning</h2>}
            <p>{paragraph}</p>
          </Fragment>
        ))}
        <div className="note">{post.note}</div>
        <Link className="back" to="/writing">
          ← BACK TO WRITING
        </Link>
      </article>
    </PageTransition>
  );
}
