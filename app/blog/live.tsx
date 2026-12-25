import {
  getStations,
  getTimetable,
  searchTrips,
  type Trip,
  type VehicleSchedule,
} from "@/lib/nrc";
import { addDays, formatLong, today } from "@/lib/dates";
import { FARE_PROMO, fareOn, hasFarePromo, naira } from "@/lib/fares";

const LAGOS = "004a3e07-0b8b-4963-a7da-d6ddda455237"; // Ebute Metta
const IBADAN = "ec4334a8-2c00-401f-a77e-fc2585fc55d3"; // Moniya
const ABEOKUTA_CODE = "PWS";

/**
 * Drop the honorific so rows stay narrow. Two stations omit the word
 * "Station" entirely, so fall back to the final word, which is the place name.
 */
const shortStation = (name: string) => {
  if (/\bStation\b/.test(name)) {
    return (
      name.replace(/^.*?\bStation\b\s*/, "").replace(/\s*\bStation\b$/, "").trim() ||
      name
    );
  }
  return name.split(/\s+/).pop() ?? name;
};

function duration(from: string, to: string): string {
  const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const total = mins(to) - mins(from);
  return `${Math.floor(total / 60)}h ${String(total % 60).padStart(2, "0")}m`;
}

/** Keeps tables from rendering empty. */
async function nextServiceDay(from: string, to: string) {
  try {
    for (let i = 0; i < 5; i++) {
      const date = addDays(today(), i);
      const trips = await searchTrips(from, to, date, { revalidate: 3600 });
      if (trips.length) return { date, trips };
    }
  } catch (err) {
    // At runtime, throwing keeps the last good page. A build has none to keep,
    // and an NRC outage must not block a deploy.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.error("blog: fare lookup failed during build", err);
  }
  return { date: today(), trips: [] as Trip[] };
}

function Timetable({ trips }: { trips: Trip[] }) {
  return (
    <div className="scroll-x">
      <table>
        <thead>
          <tr>
            <th>Train</th>
            <th>Departs</th>
            <th>Arrives</th>
            <th>Journey</th>
          </tr>
        </thead>
        <tbody>
          {trips.map((t) => (
            <tr key={t.tripId}>
              <td>{t.vehicleCode}</td>
              <td>{t.fromStation.departureTime}</td>
              <td>{t.toStation.arrivalTime}</td>
              <td>
                {duration(t.fromStation.departureTime, t.toStation.arrivalTime)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function LiveTimetable() {
  const [out, back] = await Promise.all([
    nextServiceDay(LAGOS, IBADAN),
    nextServiceDay(IBADAN, LAGOS),
  ]);

  if (!out.trips.length && !back.trips.length) {
    return <p>The NRC booking system is not returning a timetable right now.</p>;
  }

  return (
    <>
      <h2>Lagos to Ibadan</h2>
      <p className="meta">Service on {formatLong(out.date)}</p>
      <Timetable trips={out.trips} />

      <h2>Ibadan to Lagos</h2>
      <p className="meta">Service on {formatLong(back.date)}</p>
      <Timetable trips={back.trips} />
    </>
  );
}

/** Current price, with the regular one struck through while discounted. */
function Fare({
  listed,
  coachClass,
  date,
}: {
  listed?: number;
  coachClass: string;
  date: string;
}) {
  if (!listed) return <>n/a</>;
  const price = fareOn(listed, coachClass, date);
  if (price === listed) return <>{naira(listed)}</>;
  return (
    <>
      {naira(price)} <s>{naira(listed)}</s>
    </>
  );
}

/** Renders only while the festive discount is running. */
export function PromoNote() {
  if (!hasFarePromo(today())) return null;
  return (
    <p>
      <strong>50% off for the holidays.</strong> The government has halved train
      fares for travel from {formatLong(FARE_PROMO.from)} to{" "}
      {formatLong(FARE_PROMO.until)}. Where a regular fare is crossed out below, the
      price beside it is half of that fare. The NRC payment page shows the final
      price.
    </p>
  );
}

export async function LiveFares({
  from = LAGOS,
  to = IBADAN,
}: {
  from?: string;
  to?: string;
}) {
  const { date, trips } = await nextServiceDay(from, to);
  const coaches = trips[0]?.coaches ?? [];

  if (!coaches.length) {
    return <p>Fares are unavailable from the booking system right now.</p>;
  }

  return (
    <div className="scroll-x">
      <table>
        <thead>
          <tr>
            <th>Class</th>
            <th>Adult</th>
            <th>Child</th>
          </tr>
        </thead>
        <tbody>
          {coaches.map((c) => {
            const fare = (who: string) =>
              c.travellerCategory.find((t) => t.name === who)?.fareValue;
            const adult = fare("Adult");
            const child = fare("Child");
            return (
              <tr key={c.coachTypeId}>
                <td>{c.coachTypeName}</td>
                <td><Fare listed={adult} coachClass={c.coachTypeName} date={date} /></td>
                <td><Fare listed={child} coachClass={c.coachTypeName} date={date} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Fares are zoned: every journey falls into one of three price bands, so these
 * three representative legs cover the whole line. Same in both directions.
 */
const FARE_BANDS: { band: string; from: string; to: string }[] = [
  { band: "Full line, Lagos to Ibadan", from: "MJS", to: "OA" },
  { band: "Within the Lagos to Abeokuta section", from: "MJS", to: "PWS" },
  { band: "Within the Abeokuta to Ibadan section", from: "PWS", to: "OA" },
];

export async function LiveFareMatrix() {
  const stations = await getStations();
  const byCode = new Map(stations.map((s) => [s.code, s]));

  const rows = await Promise.all(
    FARE_BANDS.map(async ({ band, from: fromCode, to: toCode }) => {
      const from = byCode.get(fromCode);
      const to = byCode.get(toCode);
      if (!from || !to) return null;

      const { date, trips } = await nextServiceDay(from.id, to.id);
      const coaches = trips[0]?.coaches;
      if (!coaches?.length) return null;

      const fareFor = (name: string) =>
        coaches
          .find((c) => c.coachTypeName.startsWith(name))
          ?.travellerCategory.find((t) => t.name === "Adult")?.fareValue;

      return {
        key: `${fromCode}-${toCode}`,
        band,
        date,
        first: fareFor("First"),
        business: fareFor("Business"),
        standard: fareFor("Standard"),
      };
    })
  );

  const found = rows.filter((r) => r !== null);
  if (!found.length) {
    return <p>Fares are unavailable from the booking system right now.</p>;
  }

  return (
    <div className="scroll-x">
      <table>
        <thead>
          <tr>
            <th>Journey</th>
            <th>First</th>
            <th>Business</th>
            <th>Standard</th>
          </tr>
        </thead>
        <tbody>
          {found.map((r) => (
            <tr key={r.key}>
              <td>{r.band}</td>
              <td><Fare listed={r.first} coachClass="First Class" date={r.date} /></td>
              <td><Fare listed={r.business} coachClass="Business Class" date={r.date} /></td>
              <td><Fare listed={r.standard} coachClass="Standard Class" date={r.date} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function StationList() {
  const stations = await getStations();
  return (
    <ul>
      {stations.map((s) => (
        <li key={s.id}>
          {s.name} <span style={{ opacity: 0.6 }}>({s.code})</span>
        </li>
      ))}
    </ul>
  );
}

/* Published timetable ------------------------------------------------------ */

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

const weekday = (date: string) =>
  DAY_KEYS[new Date(`${date}T12:00:00Z`).getUTCDay()];

const runsOn = (service: VehicleSchedule, date: string) =>
  service[weekday(date)];

const runDays = (service: VehicleSchedule) =>
  (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const)
    .filter((d) => service[d])
    .map((d) => d[0].toUpperCase() + d.slice(1))
    .join(", ");

const stops = (service: VehicleSchedule) => service.vehicleRouteSchedules ?? [];

/** Lagos-bound services start at Ebute Metta. */
const isFromLagos = (service: VehicleSchedule) =>
  stops(service)[0]?.stationCode === "MJS";

const label = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

function DayServices({
  services,
  date,
}: {
  services: VehicleSchedule[];
  date: string;
}) {
  const running = services.filter((s) => runsOn(s, date));
  if (!running.length) return <p>No published service.</p>;

  return (
    <div className="scroll-x">
      <table>
        <thead>
          <tr>
            <th>Train</th>
            <th>Route</th>
            <th>Departs</th>
            <th>Arrives</th>
            <th>Calls at</th>
          </tr>
        </thead>
        <tbody>
          {running
            .slice()
            .sort(
              (a, b) =>
                stops(a)[0].departureTime.localeCompare(
                  stops(b)[0].departureTime
                ) || a.vehicleCode.localeCompare(b.vehicleCode)
            )
            .map((s) => {
              const list = stops(s);
              return (
                <tr key={`${s.vehicleCode}-${list[0].departureTime}`}>
                  <td>{s.vehicleCode}</td>
                  <td>{isFromLagos(s) ? "Lagos to Ibadan" : "Ibadan to Lagos"}</td>
                  <td>{list[0].departureTime}</td>
                  <td>{list[list.length - 1].arrivalTime}</td>
                  <td>{list.length} stations</td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}

/** The next seven days, from the published timetable rather than seat search. */
export async function WeekSchedule() {
  const services = await getTimetable();
  if (!services.length) {
    return <p>The published timetable is unavailable right now.</p>;
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i));

  return (
    <>
      {days.map((date, i) => (
        <div key={date}>
          <h3
            style={{
              margin: "22px 0 8px",
              fontSize: 14,
              fontWeight: 550,
            }}
          >
            {i === 0 ? `Today, ${label(date)}` : label(date)}
          </h3>
          <DayServices services={services} date={date} />
        </div>
      ))}
    </>
  );
}

/** Trains between Lagos and Abeokuta, one direction, with the days they run. */
export async function AbeokutaTimes({ toLagos = false }: { toLagos?: boolean }) {
  const [fromCode, toCode] = toLagos
    ? [ABEOKUTA_CODE, "MJS"]
    : ["MJS", ABEOKUTA_CODE];

  const rows = (await getTimetable())
    .flatMap((s) => {
      const from = stops(s).find((x) => x.stationCode === fromCode);
      const to = stops(s).find((x) => x.stationCode === toCode);
      if (!from || !to || from.sequence >= to.sequence) return [];
      return [{ s, departs: from.departureTime, arrives: to.arrivalTime }];
    })
    .sort((a, b) => a.departs.localeCompare(b.departs));

  if (!rows.length) {
    return <p>The published timetable is unavailable right now.</p>;
  }

  return (
    <div className="scroll-x">
      <table>
        <thead>
          <tr>
            <th>Train</th>
            <th>Departs</th>
            <th>Arrives</th>
            <th>Journey</th>
            <th>Runs</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ s, departs, arrives }) => (
            <tr key={`${s.vehicleCode}-${departs}`}>
              <td>{s.vehicleCode}</td>
              <td>{departs}</td>
              <td>{arrives}</td>
              <td>{duration(departs, arrives)}</td>
              <td>{runDays(s)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function AbeokutaFares() {
  const abeokuta = (await getStations()).find((s) => s.code === ABEOKUTA_CODE);
  if (!abeokuta) {
    return <p>Fares are unavailable from the booking system right now.</p>;
  }
  return <LiveFares to={abeokuta.id} />;
}

/** Station-by-station call times for every published service. */
export async function StationCallTimes() {
  const services = await getTimetable();
  if (!services.length) return null;

  return (
    <>
      {services.map((s) => {
        const list = stops(s);

        return (
          <details key={`${s.vehicleCode}-${list[0].departureTime}`}>
            <summary>
              {s.vehicleCode} · {list[0].departureTime}{" "}
              {isFromLagos(s) ? "Lagos to Ibadan" : "Ibadan to Lagos"}
            </summary>
            <p className="meta" style={{ margin: "0 0 8px" }}>
              Runs {runDays(s)}
              {s.totalTime ? ` · ${s.totalTime} minutes end to end` : ""}
            </p>
            <div className="scroll-x">
              <table>
                <thead>
                  <tr>
                    <th>Station</th>
                    <th>Arrives</th>
                    <th>Departs</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((stop, i) => (
                    <tr key={stop.sequence}>
                      <td>{shortStation(stop.stationName)}</td>
                      <td>{i === 0 ? "" : stop.arrivalTime}</td>
                      <td>{i === list.length - 1 ? "" : stop.departureTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        );
      })}
    </>
  );
}
