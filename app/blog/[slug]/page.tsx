import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, findPost } from "@/content/posts";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { formatLong } from "@/lib/dates";
import {
  AbeokutaFares,
  AbeokutaTimes,
  LiveFareMatrix,
  LiveFares,
  PromoNote,
  StationCallTimes,
  StationList,
  WeekSchedule,
} from "../live";

export const revalidate = 3600;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `${SITE_URL}/blog/${post.slug}`,
      publishedTime: post.published,
    },
  };
}

const Cta = () => (
  <div className="cta">
    <p>
      Popular trains can sell out within hours of a date opening. Get an email
      the moment seats appear on the trip you want.
    </p>
    <Link href="/">Set up a free seat alert</Link>
  </div>
);

function Body({ slug }: { slug: string }) {
  if (slug === "lagos-abeokuta-train") {
    return (
      <>
        <p>
          Yes, you can take the train from Lagos to Abeokuta. There is no
          separate Abeokuta service: you ride the Lagos-Ibadan train and get off
          at <strong>Professor Wole Soyinka Station</strong>, about an hour and a
          half after leaving Ebute Metta. You only pay for the part you travel.
        </p>

        <h2>Lagos to Abeokuta train times</h2>
        <p>
          Times are from Mobolaji Johnson Station in Ebute Metta, read live from
          the NRC timetable. They change with the day of the week, so check the
          last column.
        </p>
        <AbeokutaTimes />

        <h2>Abeokuta to Lagos train times</h2>
        <p>
          These trains start in Ibadan and reach Abeokuta about an hour later.
          Arrival times are for Ebute Metta, the last stop.
        </p>
        <AbeokutaTimes toLagos />

        <h2>How much is the train from Lagos to Abeokuta?</h2>
        <PromoNote />
        <AbeokutaFares />
        <p>
          The fare is the same in both directions. It is also the same from any
          Lagos station, so boarding at Agege costs as much as boarding at Ebute
          Metta. For the rest of the line, see{" "}
          <Link href="/blog/lagos-ibadan-train-ticket-prices">
            all Lagos-Ibadan train fares
          </Link>
          .
        </p>

        <h2>Which station should you use?</h2>
        <p>
          In Lagos, every train calls at <strong>Ebute Metta</strong> (Mobolaji
          Johnson Station) and <strong>Agege</strong> (Babatunde Raji Fashola
          Station). Most also stop at Agbado, but the express services skip it.
          In Abeokuta there is one stop, Professor Wole Soyinka Station, and
          every train calls there. The{" "}
          <Link href="/blog/lagos-ibadan-train-schedule">full timetable</Link>{" "}
          lists the times at each station.
        </p>

        <h2>How to book</h2>
        <ul>
          <li>
            Go to <a href="https://nrc.gsds.ng">nrc.gsds.ng</a> and sign in or
            create an account.
          </li>
          <li>
            Choose your Lagos station as the departure and Professor Wole Soyinka
            Station, Abeokuta as the arrival. Swap them for the return trip.
          </li>
          <li>Pick a date, a train and a class, then pay by card.</li>
        </ul>
        <p>
          Booking opens only about <strong>three days ahead</strong>, and there
          are no refunds. Our{" "}
          <Link href="/blog/how-to-book-lagos-ibadan-train">booking guide</Link>{" "}
          covers each step.
        </p>

        <h2>If your date is sold out</h2>
        <p>
          Abeokuta passengers share seats with everyone going to Ibadan, so
          trains can fill up even for this shorter trip. Set an alert with
          Abeokuta as your stop and we&rsquo;ll email you if seats open.
        </p>
        <Cta />
      </>
    );
  }

  if (slug === "lagos-ibadan-train-schedule") {
    return (
      <>
        <p>
          The Lagos-Ibadan service is run by the Nigerian Railway Corporation
          between <strong>Mobolaji Johnson Station</strong> in Ebute Metta,
          Lagos and <strong>Obafemi Awolowo Station</strong> in Moniya, Ibadan.
          The end-to-end journey takes roughly two and a half hours.
        </p>
        <p>
          <strong>The timetable is not fixed.</strong> Weekday and weekend runs
          keep different times, and some afternoon services are express, calling
          at only five stations instead of nine. Everything below is read live
          from the NRC timetable rather than copied from a printed schedule.
        </p>

        <h2>The next seven days</h2>
        <p>
          Which trains run on each of the next seven days, and when they leave.
          Booking only opens about three days ahead, so the later dates here are
          for planning; you cannot buy those tickets yet.
        </p>
        <WeekSchedule />

        <h2>Call times at every station</h2>
        <p>
          Open a service to see exactly when it reaches each station along the
          line. Arrival and departure differ by a few minutes because trains
          hold briefly at each stop.
        </p>
        <StationCallTimes />

        <h2>Every station on the line</h2>
        <p>
          Trains call at up to nine stations. You can book any leg, not just the
          full route, and shorter journeys are cheaper.
        </p>
        <StationList />
        <Cta />
      </>
    );
  }

  if (slug === "lagos-ibadan-train-ticket-prices") {
    return (
      <>
        <p>
          There are three classes on the Lagos-Ibadan train. Fares are the same
          in both directions, and the regular prices below come from the NRC
          booking system, refreshed hourly.
        </p>
        <PromoNote />
        <LiveFares />
        <h2>Which class is worth it?</h2>
        <p>
          Standard Class is the only one with a reduced child fare and is by
          far the cheapest way to travel. It is also the largest cabin by some
          margin, so it is usually the last to sell out on a newly opened date.
          First and Business charge the same for children as for adults.
        </p>
        <h2>Fares for shorter journeys</h2>
        <p>
          You do not have to travel the full route. Fares are zoned rather than
          measured by distance, so despite the nine stations there are only{" "}
          <strong>three price bands</strong>. Every journey falls into one of
          them, so the table below covers the whole line.
        </p>
        <LiveFareMatrix />
        <p>
          Fares are identical in both directions, so Ibadan to Abeokuta costs
          the same as Abeokuta to Ibadan. Prices are per passenger. Group and
          voucher bookings are handled separately on the official site.
        </p>
        <Cta />
      </>
    );
  }

  return (
    <>
      <p>
        Tickets are sold only through the Nigerian Railway Corporation&rsquo;s
        official e-ticketing site,{" "}
        <a href="https://nrc.gsds.ng">nrc.gsds.ng</a>. There is no cost to
        create an account, and no agent is required.
      </p>
      <h2>Booking, step by step</h2>
      <ul>
        <li>Create an account on the NRC site and verify your details.</li>
        <li>Pick your departure and arrival stations, and a travel date.</li>
        <li>
          Choose a train and a class, then select seats for each passenger.
        </li>
        <li>Pay by card. Your ticket and QR code arrive by email.</li>
      </ul>
      <h2>How far ahead can you book?</h2>
      <p>
        This is the part that catches most people out. Booking does{" "}
        <strong>not</strong> open weeks in advance. The NRC site works on a
        rolling window of about <strong>three days</strong>, so in practice you
        can book today and roughly the next two days.
      </p>
      <p>
        Timetables for later dates are visible, but those dates are not yet open
        for booking. A date that shows no seats today will usually open within a
        day or two, and it is worth being ready for that moment.
      </p>
      <h2>Can you cancel or get a refund?</h2>
      <p>
        No. The NRC e-ticketing terms state that{" "}
        <strong>all sales are final</strong> and that no refunds are offered,
        and the booking system rejects cancellation once payment has gone
        through.
      </p>
      <p>
        So seats on a sold-out date don&rsquo;t come back through
        cancellations. They can still reappear, though, because NRC sometimes
        releases more.
      </p>
      <h2>What to do when a date is sold out</h2>
      <p>
        Set an alert for it. If NRC releases more seats, you&rsquo;ll get an
        email. If your travel date hasn&rsquo;t opened yet, set one now so you
        hear as soon as it enters the booking window.
      </p>
      <p>
        Neither moment is announced, and checking the site by hand every day is
        how most people miss them. Watching for them is exactly what this site
        does.
      </p>
      <Cta />
    </>
  );
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <main className="card page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Link className="back" href="/blog">
        ← Guides
      </Link>
      <h1>{post.h1}</h1>
      <p className="meta">Updated {formatLong(post.updated ?? post.published)}</p>
      <div className="prose">
        <Body slug={slug} />
      </div>
    </main>
  );
}
