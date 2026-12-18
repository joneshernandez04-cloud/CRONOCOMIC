import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Ha ocurrido un error inesperado en la interfaz.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('CRONOCOMIC UI ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen halftone-paper flex items-center justify-center p-6">
          <div className="comic-panel bg-[#FDF8EC] max-w-md w-full p-6 text-center">
            <p className="font-comic text-4xl text-[#C84630] mb-2">¡UPS! VIÑETA ROTA</p>
            <p className="text-sm font-medium text-[#1B1815] mb-4">
              Ocurrió un problema inesperado al mostrar la mesa de juego.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="comic-btn bg-[#E9BE5B] text-[#1B1815] font-extrabold px-5 py-2.5 rounded-md"
            >
              Recargar CRONOCOMIC
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
