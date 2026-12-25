export type Post = {
  slug: string
  title: string
  /** Meta description. Keep under ~155 characters. */
  description: string
  published: string
  /** Set when the body changes materially. */
  updated?: string
  h1: string
}

/** Bodies live in app/blog/[slug]/page.tsx. */
export const POSTS: Post[] = [
  {
    slug: "lagos-abeokuta-train",
    title: "Lagos to Abeokuta Train: Schedule, Fares and Booking",
    description:
      "Lagos to Abeokuta train times in both directions, current fares by class, which stations to use, and how to book on the NRC site.",
    published: "2026-12-25",
    h1: "Lagos to Abeokuta train: schedule, fares and booking",
  },
  {
    slug: "lagos-ibadan-train-schedule",
    title: "Lagos-Ibadan Train Schedule and Timetable",
    description:
      "Lagos-Ibadan train times for the next seven days, with exact call times at every station, read live from the NRC timetable.",
    published: "2026-08-30",
    h1: "Lagos-Ibadan train schedule and timetable",
  },
  {
    slug: "lagos-ibadan-train-ticket-prices",
    title: "Lagos-Ibadan Train Ticket Prices",
    description:
      "Current Lagos-Ibadan train fares for First, Business and Standard Class, including child fares, taken live from the NRC booking system.",
    published: "2026-08-30",
    updated: "2026-12-25",
    h1: "Lagos-Ibadan train ticket prices",
  },
  {
    slug: "how-to-book-lagos-ibadan-train",
    title: "How to Book the Lagos-Ibadan Train Online",
    description:
      "A step-by-step guide to booking Lagos-Ibadan train tickets on the NRC site, how far ahead booking opens, and what to do when a date is sold out.",
    published: "2026-08-30",
    updated: "2026-12-25",
    h1: "How to book the Lagos-Ibadan train online",
  },
]

export const findPost = (slug: string) => POSTS.find((p) => p.slug === slug)
