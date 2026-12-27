"use client";
// Which browser this is, as far as the microphone goes.

/** The page is open inside another app, such as a chat or social app. Many of these never let a page use the microphone. */
export function insideAnApp(agent = navigator.userAgent, onHomeScreen = !!(navigator as { standalone?: boolean }).standalone): boolean {
  if (/; wv\)|FBAN|FBAV|Instagram|LinkedInApp|Snapchat/.test(agent)) return true;
  // On an iPhone or iPad only Safari and other real browsers call themselves Safari
  return /iPhone|iPad|iPod/.test(agent) && !/Safari\//.test(agent) && !onHomeScreen;
}

/** This browser gives a page no way to use a microphone. */
export const noMicrophone = () => !navigator.mediaDevices?.getUserMedia;
