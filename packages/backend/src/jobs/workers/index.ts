import profileAnalysisWorker from './profileAnalysisWorker.js';
import tryOnWorker from './tryOnWorker.js';

// Export all workers so they can be started together
export const workers = {
  profileAnalysisWorker,
  tryOnWorker,
};

console.log('✓ All workers initialized');

export default workers;
