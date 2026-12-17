import { SceneRoot } from './three/SceneRoot';

export function App() {
  return (
    <>
      <SceneRoot />
      <div className="scene-scroll-track" aria-hidden="true" />
    </>
  );
}

export default App;
