import { Platform } from 'react-native';

/**
 * Sürekli dönen küçük ikon hareketleri ve üzerine gelme efektleri.
 * Web'de CSS ile çalışır; telefonda pil ve akıcılık için yalnızca
 * giriş ve dokunma animasyonları kullanılır.
 */
const CSS = `
@keyframes ss-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2.5px) } }
@keyframes ss-swing { 0%,100% { transform: rotate(0) } 20% { transform: rotate(-9deg) } 40% { transform: rotate(8deg) } 60% { transform: rotate(-4deg) } 80% { transform: rotate(3deg) } }
@keyframes ss-spin { 0% { transform: rotate(0) } 35%,50% { transform: rotate(180deg) } 85%,100% { transform: rotate(360deg) } }
@keyframes ss-sun { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(18deg) scale(1.08) } }
@keyframes ss-step { 0%,100% { transform: translateY(0) rotate(0) } 30% { transform: translateY(-3px) rotate(-6deg) } 60% { transform: translateY(1px) rotate(4deg) } }
@keyframes ss-pulse { 0%,100% { transform: scale(1); opacity: .9 } 50% { transform: scale(1.22); opacity: .45 } }
@keyframes ss-float { 0%,100% { transform: translateY(0) rotate(0) } 50% { transform: translateY(-6px) rotate(2deg) } }
@keyframes ss-drift { 0%,100% { transform: translate(0,0) } 50% { transform: translate(6px,8px) } }

[data-fx=bob] { animation: ss-bob 2.8s ease-in-out infinite }
[data-fx=swing] { animation: ss-swing 3.4s ease-in-out infinite }
[data-fx=spin] { animation: ss-spin 4.8s cubic-bezier(.45,0,.55,1) infinite }
[data-fx=sun] { animation: ss-sun 4.2s ease-in-out infinite }
[data-fx=step] { animation: ss-step 3.2s ease-in-out infinite }
[data-fx=pulse] { animation: ss-pulse 2.4s ease-in-out infinite }
[data-fx=float] { animation: ss-float 5.5s ease-in-out infinite }
[data-fx=drift] { animation: ss-drift 12s ease-in-out infinite }
[data-fx-delay="1"] { animation-delay: -1.2s }
[data-fx-delay="2"] { animation-delay: -2.2s }
[data-fx-delay="3"] { animation-delay: -4s }

[data-lift] { transition: transform 220ms cubic-bezier(.34,1.56,.64,1), box-shadow 220ms ease-out, background-color 160ms ease-out }
[data-lift=card]:hover { transform: translateY(-4px); box-shadow: 0 16px 32px -10px rgba(49,99,87,.14) }
[data-lift=panel]:hover { transform: translateY(-2px); box-shadow: 0 16px 32px -10px rgba(49,99,87,.14) }
[data-lift=nav]:hover { transform: translateX(6px) }
[data-lift=button]:hover { transform: translateY(-2px) }
[data-lift]:active { transform: scale(.97) }
[data-tile] { transition: transform 220ms cubic-bezier(.34,1.56,.64,1) }
[data-lift]:hover [data-tile] { transform: scale(1.1) rotate(-6deg) }
[data-lift]:hover [data-tile=still] { transform: scale(1.1) }

@media (prefers-reduced-motion: reduce) {
  [data-fx], [data-lift], [data-tile] { animation: none !important; transition: none !important; transform: none !important }
}
`;

if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('ss-motion')) {
  const style = document.createElement('style');
  style.id = 'ss-motion';
  style.textContent = CSS;
  document.head.appendChild(style);
}

export type Fx = 'bob' | 'swing' | 'spin' | 'sun' | 'step' | 'pulse' | 'float' | 'drift';
export type Lift = 'card' | 'panel' | 'nav' | 'button';

/** react-native-web `dataSet`'i data-* özniteliğine çevirir; telefonda yok sayılır. */
const data = (set: Record<string, string | undefined>) =>
  Platform.OS === 'web' ? ({ dataSet: set } as object) : {};

export const fx = (name?: Fx, delay?: 1 | 2 | 3) =>
  name ? data({ fx: name, fxDelay: delay && String(delay) }) : {};
export const lift = (kind?: Lift) => (kind ? data({ lift: kind }) : {});
export const tile = (still = false) => data({ tile: still ? 'still' : 'tilt' });
