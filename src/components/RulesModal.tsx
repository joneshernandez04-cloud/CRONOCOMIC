import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef<boolean>(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      triggerRef.current =
        typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const frame = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      });
      wasOpenRef.current = true;
      return () => window.cancelAnimationFrame(frame);
    }

    if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      const trigger = triggerRef.current;
      triggerRef.current = null;
      if (trigger && trigger.isConnected) {
        window.requestAnimationFrame(() => {
          trigger.focus({ preventScroll: true });
        });
      }
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#1B1815]/75 flex items-center justify-center p-2 sm:p-4 [padding-top:max(0.5rem,env(safe-area-inset-top))] [padding-bottom:max(0.5rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={onClose}
    >
      <div
        className="comic-panel bg-[#FDF8EC] max-w-2xl w-full max-h-[calc(100dvh-1rem)] sm:max-h-[min(88dvh,calc(100dvh-2rem))] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 riso-ochre border-b-[2.5px] border-[#1B1815] px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between gap-4">
          <h2 id="rules-modal-title" className="font-comic text-2xl sm:text-3xl text-[#1B1815] leading-none">
            REGLAS OFICIALES DE CRONOCOMIC
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="comic-btn bg-[#FDF8EC] p-2 rounded-md cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1B1815]"
            aria-label="Cerrar reglas"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overflow-x-hidden comic-scroll space-y-4 text-sm text-[#1B1815] leading-relaxed">
          <div>
            <h3 className="font-comic text-xl text-[#C84630]">1. Preparación de la mesa</h3>
            <p className="font-medium">
              Participan de 2 a 6 jugadores. Cada jugador recibe 4 cartas y se coloca 1 carta inicial en el centro con su fecha revelada. Comienza el jugador más joven (designado por el anfitrión) y los turnos avanzan en sentido horario.
            </p>
          </div>

          <div>
            <h3 className="font-comic text-xl text-[#1E3A5F]">2. Cartas públicas, fechas secretas</h3>
            <p className="font-medium">
              Todos pueden ver las ilustraciones y títulos de las cartas de toda la mesa, incluidas las de los adversarios. Sin embargo, los años permanecen protegidos en el servidor y solo se revelan al jugar cada carta.
            </p>
          </div>

          <div>
            <h3 className="font-comic text-xl text-[#3E6B5C]">3. Turno y línea temporal</h3>
            <p className="font-medium">
              En tu turno, elige una carta de tu mano y colócala antes, entre o después de las cartas existentes en la línea temporal compartida (que nunca se reinicia). Si dos acontecimientos comparten exactamente el mismo año, es válido colocarla inmediatamente a la izquierda o a la derecha de esa carta.
            </p>
            <ul className="list-disc pl-5 mt-1.5 space-y-1 font-medium">
              <li>
                <strong>Si aciertas:</strong> la carta permanece en la línea temporal con su fecha visible y desaparece de tu mano.
              </li>
              <li>
                <strong>Si fallas:</strong> la carta pasa al mazo de descartes y robas inmediatamente una carta nueva con fecha oculta. Si el mazo de robo se agota, se barajan los descartes automáticamente.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-comic text-xl text-[#9E5A14]">4. Fin de ronda, victoria y desempate</h3>
            <p className="font-medium">
              Cuando un jugador coloca correctamente su última carta, el resto de jugadores completa la ronda actual. Si al finalizar la ronda solo un jugador está sin cartas, gana la partida.
            </p>
            <p className="font-medium mt-1.5">
              Si dos o más jugadores vacían su mano en la misma ronda, quienes aún tengan cartas quedan eliminados y los empatados juegan rondas de desempate: cada uno roba una carta e intenta colocarla. Si todos aciertan o todos fallan, se juega otra ronda; si solo algunos aciertan, quienes fallaron quedan eliminados hasta que un único jugador acierte en solitario y gane.
            </p>
          </div>
        </div>

        <div className="border-t-[2.5px] border-[#1B1815] bg-[#F5ECD7] px-5 py-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="comic-btn bg-[#E9BE5B] text-[#1B1815] font-extrabold text-sm px-5 py-2 rounded-md"
          >
            ¡Entendido!
          </button>
        </div>
      </div>
    </div>
  );
};
