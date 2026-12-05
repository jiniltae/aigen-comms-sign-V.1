import type { ReactNode } from 'react';

type Props = { title: string };

const palettes: Record<string, { frame: string; face: string; edge: string; glow?: string; mode: 'frame' | 'letter' | 'light' }> = {
  '갈바 프레임': { frame: '#444b51', face: '#e5e7eb', edge: '#8a9298', mode: 'frame' },
  '스테인리스 프레임': { frame: '#aebbc3', face: '#eaf0f2', edge: '#73838c', mode: 'frame' },
  '비조명 플렉스 바탕': { frame: '#31383c', face: '#f3f1e9', edge: '#777', mode: 'frame' },
  '알루미늄 채널바': { frame: '#9da6ad', face: '#f6f7f7', edge: '#68747c', mode: 'frame' },
  '타카채널': { frame: '#323b41', face: '#f6f3ed', edge: '#6b7780', glow: '#fff3d4', mode: 'letter' },
  '일체형 채널': { frame: '#394048', face: '#e6e9ed', edge: '#7d8790', glow: '#fff2ce', mode: 'letter' },
  '후광채널': { frame: '#20252b', face: '#3b424a', edge: '#6b7480', glow: '#ffe4a0', mode: 'letter' },
  '쓰리아크릴 채널': { frame: '#404a50', face: '#e5f4f7', edge: '#82c2d3', glow: '#d8f7ff', mode: 'letter' },
  '조명 방식': { frame: '#32373e', face: '#f5f5f0', edge: '#737d86', glow: '#ffe4a0', mode: 'light' },
  '표면 마감': { frame: '#a7afb6', face: '#eef0f1', edge: '#66747e', mode: 'light' },
  'LED 사양': { frame: '#343d45', face: '#f8f5e7', edge: '#85919a', glow: '#fff2bb', mode: 'light' },
};

export default function SignageOptionIllustration({ title }: Props) {
  const p = palettes[title] ?? palettes['갈바 프레임'];
  const isHalo = title === '후광채널';
  const isThree = title === '쓰리아크릴 채널';
  const isFlex = title === '비조명 플렉스 바탕';
  const isBar = title === '알루미늄 채널바';
  const isSteel = title === '스테인리스 프레임';
  const isTaka = title === '타카채널';
  const isOne = title === '일체형 채널';
  const isLed = title === 'LED 사양';
  const isFinish = title === '표면 마감';
  const isLighting = title === '조명 방식';

  let diagram: ReactNode;
  if (p.mode === 'frame') {
    diagram = <>
      <rect x="58" y="48" width="304" height="180" rx="3" fill={p.frame} />
      <rect x="70" y="60" width="280" height="156" fill={p.face} />
      {isFlex && <><path d="M72 92 Q210 65 348 92 M72 185 Q210 160 348 185" stroke="#d6d3c9" strokeWidth="2" fill="none" /><text x="210" y="151" textAnchor="middle" fontSize="42" fontWeight="800" fill="#42484a">A</text></>}
      {isBar && <><rect x="70" y="60" width="280" height="20" fill="#b7c0c7" /><rect x="70" y="196" width="280" height="20" fill="#b7c0c7" /><path d="M88 72 H330 M88 206 H330" stroke="#5d6a72" strokeWidth="3" /></>}
      {isSteel && <><path d="M90 60 V216 M115 60 V216 M140 60 V216 M165 60 V216 M190 60 V216 M215 60 V216 M240 60 V216 M265 60 V216 M290 60 V216 M315 60 V216" stroke="#fff" strokeOpacity=".32" strokeWidth="2" /><text x="210" y="151" textAnchor="middle" fontSize="42" fontWeight="800" fill="#586770">A</text></>}
      {!isFlex && !isSteel && !isBar && <text x="210" y="151" textAnchor="middle" fontSize="42" fontWeight="800" fill="#3c434a">A</text>}
      <path d="M362 48 L380 34 V212 L362 228 Z" fill={p.edge} />
      <path d="M58 48 L76 34 H380 L362 48 Z" fill="#8a939a" />
      <path d="M362 228 L380 212" stroke="#555" strokeWidth="2" />
    </>;
  } else {
    diagram = <>
      {p.glow && <rect x="96" y="45" width="228" height="185" rx="42" fill={p.glow} opacity={isHalo ? '.45' : '.14'} />}
      {isThree && <><text x="221" y="202" textAnchor="middle" fontSize="158" fontWeight="900" fill="#33859a" opacity=".6">A</text><text x="211" y="191" textAnchor="middle" fontSize="158" fontWeight="900" fill="#76b6c5">A</text></>}
      <text x={isThree ? 201 : 217} y="183" textAnchor="middle" fontSize="158" fontWeight="900" fill={p.edge} stroke={p.frame} strokeWidth="7" paintOrder="stroke">A</text>
      <text x={isThree ? 193 : 209} y="175" textAnchor="middle" fontSize="158" fontWeight="900" fill={p.face} stroke={isTaka ? '#76858f' : p.face} strokeWidth={isTaka ? '3' : '1'} paintOrder="stroke">A</text>
      {isOne && <path d="M157 167 L210 65 L263 167" stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" />}
      {isHalo && <><path d="M115 188 L210 48 L305 188" stroke="#ffdc83" strokeWidth="2" fill="none" opacity=".6" /><text x="210" y="240" textAnchor="middle" fill="#9c7b3d" fontSize="12">벽면으로 퍼지는 후광</text></>}
      {isLed && <g fill="#f5c75e">{[135,160,185,210,235,260,285].map(x=><circle key={x} cx={x} cy="214" r="5" />)}</g>}
      {isFinish && <path d="M112 220 H306" stroke="#9da8b0" strokeWidth="12" />}
      {isLighting && <path d="M125 215 H294" stroke="#e6bc61" strokeWidth="5" />}
    </>;
  }
  return (
    <svg viewBox="0 0 420 280" role="img" aria-label={title + ' 구조 이해를 위한 개념도'} xmlns="http://www.w3.org/2000/svg">
      <rect width="420" height="280" fill="#f0f1f0" />
      <path d="M0 248 H420" stroke="#d9dcdb" />
      {diagram}
      <text x="20" y="264" fill="#858b8c" fontSize="10" letterSpacing="1.3">AIGEN / CONCEPT ILLUSTRATION</text>
    </svg>
  );
}
