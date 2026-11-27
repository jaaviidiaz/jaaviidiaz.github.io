export function LoadingScreen({ percent, message, leaving }) {
  return (
    <div className={`loading ${leaving ? 'loading-leaving' : ''}`}>
      <div className="loading-box">
        <p className="loading-title">Generando mundo</p>
        <p className="loading-message" role="status">{message}</p>
        <div
          className="loading-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Progreso de carga"
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <p className="loading-percent">{percent} %</p>
      </div>
    </div>
  );
}
