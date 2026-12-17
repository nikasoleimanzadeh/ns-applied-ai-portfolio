import React from 'react';

// Native SVG, with the same fixed card container as the other project artwork.
export default function MarbetArt() {
  return <svg aria-hidden="true" viewBox="0 0 480 250" preserveAspectRatio="xMidYMid meet"
    style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
    <g fill="none" stroke="#80c9bc" strokeWidth="1.2" opacity=".8">
      <rect x="72" y="72" width="64" height="84" fill="#193e40"/>
      <rect x="84" y="62" width="64" height="84" fill="#1b3439"/>
      <path d="M98 82h36M98 95h26M98 108h36M98 121h19" opacity=".8"/>
      <path d="M148 104h47m90 0h46" strokeDasharray="4 5"/>
      <rect x="195" y="76" width="90" height="56" fill="#273743" stroke="#a8a3ec"/>
      <path d="M240 132v31h96" strokeDasharray="3 5"/>
      <rect x="331" y="76" width="80" height="57" fill="#1f3a35" stroke="#aaf5bf"/>
      <path d="M343 91h54m-54 12h42m-42 12h29" stroke="#aaf5bf"/>
      <circle cx="336" cy="163" r="3" fill="#aaf5bf"/>
      <circle cx="172" cy="104" r="3" fill="#aaf5bf"/>
      <circle cx="309" cy="104" r="3" fill="#aaf5bf"/>
    </g>
    <g fontFamily="DM Mono, monospace" fontSize="10" textAnchor="middle" letterSpacing="1">
      <text x="110" y="182" fill="#9dd7b0">CONTEXT</text>
      <text x="240" y="108" fill="#d5cbff">LLM</text>
      <text x="371" y="151" fill="#aaf5bf">RESPONSE</text>
      <text x="371" y="177" fill="#9dd7b0">SOURCE IDs</text>
    </g>
  </svg>;
}
