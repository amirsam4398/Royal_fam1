import { useEffect, useState } from "react";
import { addReview, addWork, averageStars, reviewsFor, worksFor, type Review, type Stars, type WorkSample } from "@/lib/reputation";
import { faNum } from "@/lib/seo";

const field = "min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-ink";

export function ReputationPanel({ target, title }: { target: string; title: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [works, setWorks] = useState<WorkSample[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [stars, setStars] = useState<Stars>(5);
  const [workTitle, setWorkTitle] = useState("");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    setReviews(reviewsFor(target));
    setWorks(worksFor(target));
  }, [target]);

  const average = averageStars(reviews);

  return (
    <section className="mt-8 grid gap-4 rounded-3xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">نمونه کار و نظر مشتری</h2>
          <p className="mt-1 text-sm text-muted">{title}</p>
        </div>
        <p className="text-sm">
          <StarRow value={average} />
          <span className="ms-2 text-muted">
            {reviews.length === 0 ? "هنوز نظری ثبت نشده" : `${faNum(average)} از ۵ · ${faNum(reviews.length)} نظر`}
          </span>
        </p>
      </div>

      {works.length === 0 ? <p className="text-sm text-muted">نمونه کار ثبت نشده. عکس ساختگی نمی‌گذاریم.</p> : null}
      <ul className="grid gap-2">
        {works.map((work) => (
          <li key={work.id} className="rounded-2xl border border-line bg-paper p-4">
            <p className="font-semibold">{work.title}</p>
            <p className="mt-1 text-sm text-muted">{work.detail}</p>
          </li>
        ))}
      </ul>

      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const next = addWork({ target, title: workTitle, detail });
          setWorks(next);
          if (next.length !== works.length) {
            setWorkTitle("");
            setDetail("");
          }
        }}
      >
        <label className="grid gap-1 text-sm">
          عنوان نمونه کار
          <input className={field} value={workTitle} onChange={(event) => setWorkTitle(event.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          شرح کار
          <input className={field} value={detail} onChange={(event) => setDetail(event.target.value)} />
        </label>
        <button type="submit" className="min-h-11 rounded-full border border-line px-4 text-sm sm:col-span-2">
          ثبت نمونه کار
        </button>
      </form>

      <ul className="grid gap-2">
        {reviews.map((review) => (
          <li key={review.id} className="rounded-2xl border border-line bg-paper p-4 text-sm">
            <p className="font-semibold">
              {review.name} <StarRow value={review.stars} />
            </p>
            <p className="mt-1">{review.text}</p>
          </li>
        ))}
      </ul>

      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const next = addReview({ target, name, stars, text });
          setReviews(next);
          if (next.length !== reviews.length) {
            setName("");
            setText("");
          }
        }}
      >
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3, 4, 5] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStars(value)}
              className={value === stars ? "min-h-11 rounded-full bg-wine px-4 text-sm text-paper" : "min-h-11 rounded-full border border-line px-4 text-sm"}
            >
              {faNum(value)} ستاره
            </button>
          ))}
        </div>
        <label className="grid gap-1 text-sm">
          نام
          <input className={field} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          نظر
          <textarea className={`${field} min-h-24 py-2`} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm text-paper">
          ثبت نظر
        </button>
      </form>
    </section>
  );
}

export function StarRow({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span dir="ltr" className="inline-flex gap-0.5 text-gold" aria-label={value === 0 ? "بدون ستاره" : `${value} از ۵`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star}>{star <= full && value > 0 ? "★" : "☆"}</span>
      ))}
    </span>
  );
}
