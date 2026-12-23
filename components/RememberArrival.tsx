"use client";

import { useEffect } from "react";
import { rememberArrival } from "@/lib/arrival";

export function RememberArrival() {
  useEffect(rememberArrival, []);
  return null;
}
