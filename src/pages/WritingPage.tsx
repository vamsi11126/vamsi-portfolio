import { Link } from 'react-router-dom';
import { POSTS } from '../data/posts';
import { BlogRow } from '../components/BlogRow';
import { PageTransition } from '../components/PageTransition';

export function WritingPage() {
  return (
    <PageTransition>
      <div className="inner-hero">
        <Link className="back" to="/">
          ← BACK HOME
        </Link>
        <div className="eyebrow">Writing / field notes</div>
        <h1>
          Thinking out
          <br />
          loud.
        </h1>
        <p>
          Technical notes, things I&apos;m learning, experiments that worked (and those that
          didn&apos;t). Drafts and published pieces live here.
        </p>
      </div>

      <section className="section no-border">
        <div className="blog-list">
          {POSTS.map((post) => (
            <BlogRow key={post.id} post={post} />
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
