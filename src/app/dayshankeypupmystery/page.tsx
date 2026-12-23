"use client";

import { useState } from "react";

type Clue = {
  suspect: string;
  vuln: string;
  testimony: string;
};

// Each "suspect" confesses to a classic OWASP Top 10 (2021) vulnerability,
// dressed up as a whodunit testimony. Not a real security audit — a hidden
// joke page for students poking around the site.
const CLUES: Clue[] = [
  {
    suspect: "The Intern",
    vuln: "Broken Access Control",
    testimony:
      "“I mean... I just changed the id in the URL from 7 to 8, and suddenly I could see someone else's report card. Nobody checked if I was allowed to look.”",
  },
  {
    suspect: "The Night-Shift DBA",
    vuln: "Cryptographic Failures",
    testimony:
      "“The password column? Yeah, that's just... plain text. It's faster that way! I was going to hash it eventually.”",
  },
  {
    suspect: "The Freelancer",
    vuln: "Injection",
    testimony:
      "“I built the search bar by gluing the user's text straight into the SQL query. Worked great in my demo!”",
  },
  {
    suspect: "The Product Manager",
    vuln: "Insecure Design",
    testimony:
      "“We shipped the 'forgot password' feature before anyone asked how an attacker might abuse it. Ship fast, think later, that's the motto.”",
  },
  {
    suspect: "The Ops Guy",
    vuln: "Security Misconfiguration",
    testimony:
      "“The admin panel? Still has the default username and password from the box. Who's going to find THAT.”",
  },
  {
    suspect: "The Hackathon Team",
    vuln: "Vulnerable and Outdated Components",
    testimony:
      "“That library is from 2016. It definitely still works, so why would we update it? If it ain't broke...”",
  },
  {
    suspect: "The New Hire",
    vuln: "Identification and Authentication Failures",
    testimony:
      "“Our login just lets you try a password as many times as you want, forever. We figured real users wouldn't mind.”",
  },
  {
    suspect: "The Build Engineer",
    vuln: "Software and Data Integrity Failures",
    testimony:
      "“We pull our update packages from a random server we found once. No one's ever checked a signature. Seems fine.”",
  },
  {
    suspect: "The On-Call Engineer",
    vuln: "Security Logging and Monitoring Failures",
    testimony:
      "“Did something break in? Honestly we wouldn't know — we don't really keep logs of who did what.”",
  },
  {
    suspect: "The Backend Dev",
    vuln: "Server-Side Request Forgery",
    testimony:
      "“The server just... fetches whatever URL you give it, from the inside. I didn't think anyone would point it at our own internal network.”",
  },
];

const PUP_LINES_YES = [
  "AH-HA! I KNEW IT. *tail wags aggressively*",
  "Caught red-pawed! Justice has been served, woof.",
  "I smelled guilt from a mile away. Case closed on this one!",
  "*gasps in dog* You ADMITTED it! Incredible work, detective.",
];

const PUP_LINES_NO = [
  "Hmm. HMMMM. I'll let it slide... for now. *suspicious sniffing*",
  "Okay, okay, innocent. But I've got my eye — er, nose — on you.",
  "Fine, FINE. Not guilty. But the next suspect better watch out.",
  "*whimpers unconvincingly* I believe you. Mostly.",
];

export default function DayshankeyPupMysteryPage() {
  const [step, setStep] = useState(0);
  const [pupLine, setPupLine] = useState<string | null>(null);
  const [verdicts, setVerdicts] = useState<("yes" | "no")[]>([]);

  const clue = CLUES[step];
  const done = step >= CLUES.length;

  function answer(didIt: "yes" | "no") {
    const lines = didIt === "yes" ? PUP_LINES_YES : PUP_LINES_NO;
    setPupLine(lines[Math.floor(Math.random() * lines.length)]);
    setVerdicts((v) => [...v, didIt]);
  }

  function nextClue() {
    setPupLine(null);
    setStep((s) => s + 1);
  }

  function restart() {
    setStep(0);
    setPupLine(null);
    setVerdicts([]);
  }

  return (
    <div className="marketing-hero flex-1 min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center text-white">
      <div className="text-6xl mb-4" aria-hidden="true">
        🐶🕵️
      </div>
      <p className="text-sm font-semibold text-brand-teal uppercase tracking-wide mb-2">
        An Unofficial OWASP Top 10 Production
      </p>
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
        The Dayshankey Pup Security Mystery
      </h1>

      {!done && (
        <p className="text-sm text-slate-400 mb-8">
          Clue {step + 1} of {CLUES.length}
        </p>
      )}

      <div className="app-card max-w-xl w-full text-left">
        {!done ? (
          <>
            <p className="text-xs font-semibold text-brand-orange uppercase tracking-wide mb-2">
              Suspect: {clue.suspect}
            </p>
            <p className="text-base text-slate-100 leading-relaxed mb-5">{clue.testimony}</p>

            {pupLine === null ? (
              <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white mb-3">
                  🐾 Dayshankey Pup trots in, stares directly at the suspect, and barks:
                </p>
                <p className="text-lg font-bold text-brand-teal mb-4">&ldquo;Did you do it?&rdquo;</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => answer("yes")}
                    className="flex-1 rounded-md bg-brand-teal text-brand-ink font-semibold py-2 text-sm hover:opacity-90 transition"
                  >
                    Yes, it was me
                  </button>
                  <button
                    onClick={() => answer("no")}
                    className="flex-1 rounded-md border border-white/20 text-white font-semibold py-2 text-sm hover:bg-white/10 transition"
                  >
                    No comment
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-brand-teal/30 bg-brand-teal/10 p-4">
                <p className="text-sm text-slate-200 mb-1">
                  <span className="font-semibold text-brand-teal">Case file:</span> {clue.vuln}
                </p>
                <p className="text-base font-semibold text-white mb-4">{pupLine}</p>
                <button
                  onClick={nextClue}
                  className="w-full rounded-md bg-brand-orange text-white font-semibold py-2 text-sm hover:opacity-90 transition"
                >
                  {step + 1 < CLUES.length ? "Next suspect →" : "See the final verdict →"}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center">
            <p className="text-2xl mb-3" aria-hidden="true">
              🎉
            </p>
            <h2 className="text-xl font-bold text-white mb-2">Case closed!</h2>
            <p className="text-sm text-slate-300 mb-5">
              Dayshankey Pup interrogated all {CLUES.length} suspects and confirmed: every single
              one of them did it. The real culprit, as always, was skipping the OWASP Top 10
              checklist.
            </p>
            <p className="text-xs text-slate-500 mb-6">
              {verdicts.filter((v) => v === "yes").length} confessions, {" "}
              {verdicts.filter((v) => v === "no").length} denials — doesn't matter, Pup doesn't
              believe the denials anyway.
            </p>
            <button
              onClick={restart}
              className="rounded-md bg-brand-teal text-brand-ink font-semibold py-2 px-5 text-sm hover:opacity-90 transition"
            >
              Run it back
            </button>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-600 mt-10">
        A hidden page. You found it. Dayshankey Pup is proud of you.
      </p>
    </div>
  );
}
