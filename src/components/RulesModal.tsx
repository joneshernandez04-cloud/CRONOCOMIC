import React from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1815]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="comic-panel bg-[#FDF8EC] max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="riso-ochre border-b-[2.5px] border-[#1B1815] px-5 py-4 flex items-center justify-between gap-4">
          <h2 id="rules-modal-title" className="font-comic text-3xl text-[#1B1815] leading-none">
            REGLAS OFICIALES DE CRONOCOMIC
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="comic-btn bg-[#FDF8EC] p-2 rounded-md"
            aria-label="Cerrar reglas"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm text-[#1B1815] leading-relaxed">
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
