"use client";

import { useEffect, useState } from "react";
import { Grid } from "./bits/grid";
import { useTheme } from "./theme";
import s from "./bits/bits.module.css";

type Tone = { line: string; glow: string };

function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function Backdrop() {
  const theme = useTheme();
  const [tone, setTone] = useState<Tone | null>(null);

  useEffect(() => {
    setTone({ line: token("--mesh"), glow: token("--violet") });
  }, [theme]);

  return (
    <div className={s.back} aria-hidden="true">
      <div className={s.aura} />
      {tone && <Grid line={tone.line} glow={tone.glow} />}
    </div>
  );
}
