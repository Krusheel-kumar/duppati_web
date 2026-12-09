"use client";

import React from "react";
import SplashScreen from "@/components/common/SplashScreen";
import GettingStarted from "@/components/launch/GettingStarted";

export default function Home() {
  return (
    <>
      <SplashScreen durationMs={3000} />
      <GettingStarted />
    </>
  );
}
