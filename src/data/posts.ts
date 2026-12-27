export interface Post {
  id: string;
  date: string;
  title: string;
  desc: string;
  tag: string;
  body: string[];
  note: string;
}

export const POSTS: Post[] = [
  {
    id: 'embeddings',
    date: 'NOV 2026',
    title: 'From words to vectors: my first steps into embeddings',
    desc: 'What I learned from word2vec, CBOW, skip-gram, and context windows.',
    tag: 'AI / ML',
    body: [
      'I used to think embeddings were simply vectors attached to tokens. That definition is technically useful, but it hides the interesting part: how does a model learn a useful representation in the first place?',
      'Working through word2vec helped me connect the idea of context to numerical representations. In CBOW, the surrounding words help predict the center word. In skip-gram, the center word is used to predict its surrounding context.',
      'The window size controls how much surrounding context is considered. Negative sampling makes the training objective more practical by contrasting observed word-context pairs with sampled negative pairs.',
      'My next step is to connect these foundations to vector search and understand how indexing changes retrieval at scale.',
    ],
    note: 'Learning the mechanism behind a tool makes it easier to reason about when that tool is useful — and when it is not.',
  },
  {
    id: 'rag',
    date: 'DRAFT · 2026',
    title: 'What I want to understand before building a RAG system',
    desc: 'A learning note on retrieval, chunking, embeddings, and document structure.',
    tag: 'AI systems',
    body: [
      'RAG is often introduced as a simple pipeline: split documents, embed chunks, retrieve relevant pieces, and pass them to a language model. That is a useful starting point, but it leaves many design decisions unexplored.',
      'I want to understand how document structure, tables, chunk boundaries, retrieval quality, and evaluation affect the final answer. A system that retrieves the wrong context can still produce a fluent answer — which makes evaluation especially important.',
      'My current learning path is to understand embeddings and vector indexes before building a small end-to-end retrieval system.',
    ],
    note: 'This is a working note, not a claim that I have solved the problem.',
  },
  {
    id: 'build',
    date: 'DRAFT · 2026',
    title: 'Building for a real small business changes how you think',
    desc: 'Lessons from turning a QR menu idea into something a shop could use.',
    tag: 'Building',
    body: [
      'A project feels different when someone outside your friend group needs to use it. The questions change: can the owner update the menu, what happens when an item is unavailable, and how does a customer reach the menu quickly?',
      'Working on a QR digital menu for a small food business helped me think about onboarding, reliability, and the value of solving one clear problem well.',
      'It reminded me that useful software is not defined by the number of technologies in its stack. It is defined by whether it makes somebody’s task easier.',
    ],
    note: 'Build for the person using it, not just for the screenshot in your portfolio.',
  },
];
