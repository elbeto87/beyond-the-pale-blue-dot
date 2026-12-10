import { Suspense, lazy } from 'react';
import { SceneErrorBoundary } from '../../shared/ui/SceneErrorBoundary';

const Scene = lazy(() => import('./scene/Scene'));

export function StarfieldBackground() {
  return (
    <div className="starfield-background" aria-hidden="true">
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
}

