import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from './config/profile.js';
import { loadGitHubData } from './data/github.js';
import { buildPortfolio } from './data/model.js';
import { buildWorld } from './game/worldMap.js';
import { useControls } from './game/useControls.js';
import { useGame } from './store/useGame.js';
import { Hud } from './hud/Hud.jsx';
import { Panels } from './hud/Panels.jsx';
import { LoadingScreen } from './hud/LoadingScreen.jsx';

// Three.js se descarga aparte para que la pantalla de carga aparezca enseguida.
const loadScene = () => import('./scene/Scene.jsx');
const Scene = lazy(loadScene);

const MIN_LOADING_MS = 1500;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function supportsWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

/** Si la escena 3D falla, el portfolio sigue accesible desde la barra inferior. */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function NoWorld() {
  return (
    <div className="no-world">
      <p>Tu navegador no puede mostrar el mundo 3D.</p>
      <p>Todo el contenido está en la barra inferior.</p>
    </div>
  );
}

export default function App() {
  const [progress, setProgress] = useState({ percent: 0, message: 'Generando terreno...' });
  const [stage, setStage] = useState('loading'); // loading, leaving, ready
  const [refreshing, setRefreshing] = useState(false);
  const started = useRef(false);

  const portfolio = useGame((s) => s.portfolio);
  const world = useGame((s) => s.world);
  const has3d = useGame((s) => s.has3d);
  const panelOpen = useGame((s) => Boolean(s.panel));
  useControls();

  const load = useCallback(async (options = {}) => {
    const data = await loadGitHubData(PROFILE.username, options);
    const nextPortfolio = buildPortfolio(data, PROFILE);
    useGame.getState().setGame(nextPortfolio, buildWorld(nextPortfolio));
  }, []);

  useEffect(() => {
    if (started.current) return; // StrictMode monta dos veces en desarrollo
    started.current = true;

    (async () => {
      const begin = performance.now();
      const report = (percent, message) => setProgress({ percent, message });
      const webgl = supportsWebGL();
      useGame.getState().set3d(webgl);
      report(5, 'Generando terreno...');

      // Las fuentes deben estar listas antes de dibujar texto en los canvas.
      const fonts = Promise.all([
        document.fonts.load('32px "VT323"'),
        document.fonts.load('16px "Press Start 2P"'),
      ]).catch(() => {});
      const scene = webgl ? loadScene().catch(() => {}) : null;

      await load({ onProgress: report });
      report(88, 'Construyendo la aldea...');
      await Promise.race([Promise.all([fonts, scene]), wait(6000)]);
      await wait(Math.max(0, MIN_LOADING_MS - (performance.now() - begin)));
      report(100, 'Mundo listo');
      await wait(250);
      setStage('leaving');
      await wait(450);
      setStage('ready');
    })();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load({ force: true });
    setRefreshing(false);
  };

  const ready = portfolio && world;

  return (
    <main className="app">
      {ready && (
        <>
          <div className="world" inert={panelOpen || stage !== 'ready'}>
            {has3d ? (
              <SceneBoundary onFail={() => useGame.getState().set3d(false)}>
                <Suspense fallback={null}>
                  <Scene world={world} portfolio={portfolio} />
                </Suspense>
              </SceneBoundary>
            ) : (
              <NoWorld />
            )}
          </div>
          <div inert={panelOpen || stage !== 'ready'}>
            <Hud />
          </div>
          <Panels onRefresh={refresh} refreshing={refreshing} />
        </>
      )}
      {stage !== 'ready' && <LoadingScreen {...progress} leaving={stage === 'leaving'} />}
    </main>
  );
}
