/**
 * Side-effect import for bin entry points: refresh a secondary jj workspace's
 * git view before the bin runs any git command (lib/jj.ts, docs/JJ.md).
 * Import it first so it runs before other modules' top-level code.
 */
import { syncJjGitView } from './jj';

syncJjGitView();
