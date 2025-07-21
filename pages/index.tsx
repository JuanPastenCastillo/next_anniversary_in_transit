// /pages/index.tsx

import Head from "next/head";
import { useEffect, useMemo, useState } from "react";

// --- Constants (defined outside the component for performance) ---

const THE_DAYS: { [key: number]: string } = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

const ORIGINAL_ANNIVERSARY_DATE = new Date(2020, 9, 16, 4, 53); // Month is 0-indexed (9 = October)

// Helper to pre-calculate the list of future anniversaries
const generateFutureAnniversaries = () => {
  const anniversaries = [];
  for (let year = 2021; year <= 2100; year++) {
    const anniversaryDate = new Date(ORIGINAL_ANNIVERSARY_DATE.getTime());
    anniversaryDate.setFullYear(year);
    anniversaries.push({
      year: year,
      day: THE_DAYS[anniversaryDate.getDay()],
    });
  }
  return anniversaries;
};

// --- React Component ---

const AnniversaryPage = () => {
  // State to track if the component is mounted on the client
  const [isClient, setIsClient] = useState(false);

  // State for the current time, initialized to null on the server
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  // State for toggling the visibility of the anniversary list
  const [showAllAnniversaries, setShowAllAnniversaries] = useState(false);

  // This useEffect runs only once on the client after the component mounts
  useEffect(() => {
    // 1. We are now on the client, so update the state
    setIsClient(true);

    // 2. Set the initial time immediately
    setCurrentTime(new Date());

    // 3. Start the interval timer to update the time every second
    const timerId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(timerId);
  }, []); // The empty dependency array ensures this runs only once on mount

  // useMemo to perform calculations only when currentTime changes
  const anniversaryData = useMemo(() => {
    // If we're on the server or before the client has mounted, return placeholders
    if (!isClient || !currentTime) {
      return {
        currentTimeString: "Fecha actual: Cargando...",
        dayThisYear: "Este año, el aniversario es en el día: ...",
        dayNextYear: "El siguiente año, el aniversario es en el día: ...",
        countdown: {
          days: "00 días",
          hours: "00 horas",
          minutes: "00 minutos",
          seconds: "00 segundos",
        },
        anniversariesUntilNowString: "Cantidad de aniversarios hasta hoy: ...",
      };
    }

    // Once we are on the client, perform the real calculations
    const now = currentTime;
    const pad = (num: number) => String(num).padStart(2, "0");

    const currentTimeString = `Fecha actual: ${now.getFullYear()}/${pad(
      now.getMonth() + 1
    )}/${pad(now.getDate())} - ${THE_DAYS[now.getDay()]} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const anniversaryThisYearDate = new Date(
      ORIGINAL_ANNIVERSARY_DATE.getTime()
    );
    anniversaryThisYearDate.setFullYear(now.getFullYear());
    const dayThisYear = `Este año, el aniversario es en el día: ${
      THE_DAYS[anniversaryThisYearDate.getDay()]
    }`;

    const anniversaryNextYearDate = new Date(anniversaryThisYearDate.getTime());
    anniversaryNextYearDate.setFullYear(now.getFullYear() + 1);
    const dayNextYear = `El siguiente año, el aniversario es en el día: ${
      THE_DAYS[anniversaryNextYearDate.getDay()]
    }`;

    let targetDate = anniversaryThisYearDate;
    if (now > anniversaryThisYearDate) {
      targetDate = anniversaryNextYearDate;
    }

    const diffInMillis = targetDate.getTime() - now.getTime();
    const diffInSeconds = Math.max(0, Math.floor(diffInMillis / 1000)); // Ensure it doesn't go negative

    const days = Math.floor(diffInSeconds / (60 * 60 * 24));
    const hours = Math.floor((diffInSeconds % (60 * 60 * 24)) / (60 * 60));
    const minutes = Math.floor((diffInSeconds % (60 * 60)) / 60);
    const seconds = diffInSeconds % 60;

    let anniversariesSoFar =
      now.getFullYear() - ORIGINAL_ANNIVERSARY_DATE.getFullYear();
    if (now < anniversaryThisYearDate) {
      anniversariesSoFar--;
    }

    return {
      currentTimeString,
      dayThisYear,
      dayNextYear,
      countdown: {
        days: `${pad(days)} días`,
        hours: `${pad(hours)} horas`,
        minutes: `${pad(minutes)} minutos`,
        seconds: `${pad(seconds)} segundos`,
      },
      anniversariesUntilNowString: `Cantidad de aniversarios hasta hoy: ${anniversariesSoFar}`,
    };
  }, [isClient, currentTime]);

  // useMemo to generate the list of all anniversaries only once
  const allAnniversariesList = useMemo(() => generateFutureAnniversaries(), []);

  return (
    <>
      <Head>
        <title>Aniversario en Tránsito</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="shortcut icon" href="#" />
      </Head>

      <main>
        <h1>Anniversario de Mamá</h1>

        <div>
          <p className="anniversaryDate">
            Fecha de aniversario: 2020/10/16 - Viernes 04:53 AM
          </p>
          <p className="showTheTimeNow">{anniversaryData.currentTimeString}</p>
          <p className="anniversariesUntilNow">
            {anniversaryData.anniversariesUntilNowString}
          </p>

          <div className="timeUntilNewAnniversary">
            <div>Cuánto falta para el próximo aniversario:</div>
            <div>{anniversaryData.countdown.days}</div>
            <div>{anniversaryData.countdown.hours}</div>
            <div>{anniversaryData.countdown.minutes}</div>
            <div>{anniversaryData.countdown.seconds}</div>
          </div>

          <div className="dayAnniversary">
            <div>Día del aniversario:</div>
            <div>{anniversaryData.dayThisYear}</div>
            <div>{anniversaryData.dayNextYear}</div>
          </div>
        </div>

        <button
          className="buttonToggle"
          onClick={() => setShowAllAnniversaries((prev) => !prev)}
        >
          {showAllAnniversaries ? "Ocultar" : "Mostrar"} todos los aniversarios
        </button>

        {showAllAnniversaries && (
          <div className="allTheAnniversaries">
            <p>Aquí están los aniversarios entre 2021 y 2100:</p>
            {allAnniversariesList.map((item) => (
              <p key={item.year}>
                Para el año {item.year} el aniversario es en el día {item.day}
              </p>
            ))}
          </div>
        )}
      </main>

      <style jsx global>{`
        html {
          font-family: monospace;
          font-size: 1.1rem;
          background: #0d1117;
          color: rgb(161, 178, 231);
        }
        body {
          margin: 1rem;
        }
      `}</style>

      <style jsx>{`
        h1 {
          font-size: 8vw;
        }

        .anniversariesUntilNow {
          text-decoration: greenyellow underline;
        }

        .timeUntilNewAnniversary div {
          margin: 5px;
        }

        .timeUntilNewAnniversary {
          margin-bottom: 40px;
        }

        .timeUntilNewAnniversary div:first-child {
          margin-left: 1px;
          text-decoration: greenyellow underline;
          margin-bottom: 10px;
        }

        .timeUntilNewAnniversary div:not(:first-child) {
          margin-left: 20px;
          text-decoration: hotpink underline;
        }

        .dayAnniversary {
          margin-bottom: 20px;
        }

        .dayAnniversary div:first-child {
          text-decoration: greenyellow underline;
          margin-bottom: 10px;
        }

        .dayAnniversary div:not(:first-child) {
          margin-left: 20px;
          margin-bottom: 10px;
          text-decoration: hotpink underline;
        }

        button {
          font-family: monospace;
          font-size: 1rem;
          padding: 8px 12px;
          cursor: pointer;
          background-color: #333;
          color: lightblue;
          border: 1px solid lightblue;
          border-radius: 4px;
        }

        .allTheAnniversaries {
          text-align: center;
          background-color: lightblue;
          margin-top: 20px;
          color: rgb(18, 12, 12);
        }

        .allTheAnniversaries :global(p:first-child) {
          text-decoration: black underline 1px;
          padding-top: 10px;
          font-size: 8vw;
        }

        .allTheAnniversaries :global(p:not(:first-child)) {
          margin: 3vw;
          font-size: 7vw;
        }
      `}</style>
    </>
  );
};

export default AnniversaryPage;
