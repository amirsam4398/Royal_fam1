export type Stars = 1 | 2 | 3 | 4 | 5;

export type Review = {
  id: string;
  target: string;
  name: string;
  stars: Stars;
  text: string;
  at: number;
};

export type WorkSample = {
  id: string;
  target: string;
  title: string;
  detail: string;
  at: number;
};

type Store = { reviews: Review[]; works: WorkSample[] };

const KEY = "royalfam.reputation.v1";

export function averageStars(reviews: readonly Review[]) {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.stars, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

export function starBuckets(reviews: readonly Review[]) {
  return ([1, 2, 3, 4, 5] as const).map((stars) => ({
    stars,
    count: reviews.filter((review) => review.stars === stars).length,
  }));
}

export function readStore(): Store {
  if (typeof window === "undefined") return { reviews: [], works: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { reviews: [], works: [] };
    const parsed = JSON.parse(raw) as Store;
    return {
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      works: Array.isArray(parsed.works) ? parsed.works : [],
    };
  } catch {
    return { reviews: [], works: [] };
  }
}

export function reviewsFor(target: string) {
  return readStore().reviews.filter((review) => review.target === target);
}

export function worksFor(target: string) {
  return readStore().works.filter((work) => work.target === target);
}

export function addReview(input: { target: string; name: string; stars: Stars; text: string }) {
  const name = input.name.trim();
  const text = input.text.trim();
  if (!input.target || name.length < 2 || text.length < 4) return reviewsFor(input.target);
  if (input.stars < 1 || input.stars > 5) return reviewsFor(input.target);
  const review: Review = {
    id: crypto.randomUUID(),
    target: input.target,
    name,
    stars: input.stars,
    text,
    at: Date.now(),
  };
  const store = readStore();
  const next = { ...store, reviews: [review, ...store.reviews].slice(0, 200) };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next.reviews.filter((item) => item.target === input.target);
}

export function addWork(input: { target: string; title: string; detail: string }) {
  const title = input.title.trim();
  const detail = input.detail.trim();
  if (!input.target || title.length < 2 || detail.length < 4) return worksFor(input.target);
  const work: WorkSample = {
    id: crypto.randomUUID(),
    target: input.target,
    title,
    detail,
    at: Date.now(),
  };
  const store = readStore();
  const next = { ...store, works: [work, ...store.works].slice(0, 200) };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next.works.filter((item) => item.target === input.target);
}
