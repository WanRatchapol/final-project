import { useState, useRef, useCallback } from 'react';
import { Play, RotateCcw, Loader2, CheckCircle2, Clock, AlertCircle, Zap } from 'lucide-react';

/**
 * Function 1.5: The Async Task Orchestrator
 *
 * Demonstrates:
 *  - Asynchronous Task Queue with Semaphore (max 2 parallel / Concurrency Limit)
 *  - 10 tasks with real-time Progress Bars (0–100% via setInterval)
 *  - Queue Logic: waiting → running → completed
 *  - Hand-off: when a running task finishes, next waiting task starts automatically
 *  - Advanced State Update with React useState + useRef for mutable tracking
 *
 * Git Requirement (C3 — GitHub Collaboration):
 *  - Fork, Branch, Pull Request on GitHub
 */

const MAX_PARALLEL = 2; // Semaphore: max concurrent tasks

/**
 * Generate 10 sample tasks with random durations.
 */
const generateTasks = () =>
  Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    name: `Task ${String(i + 1).padStart(2, '0')}`,
    label: [
      'Validate receipts',
      'Convert currencies',
      'Calculate splits',
      'Generate report',
      'Sync cloud backup',
      'Compress images',
      'Parse bank CSV',
      'Match transactions',
      'Send notifications',
      'Archive old trips',
    ][i],
    duration: Math.floor(Math.random() * 3000) + 2000, // 2–5 seconds
    status: 'waiting',  // 'waiting' | 'running' | 'completed' | 'failed'
    progress: 0,
  }));

/**
 * Function 1.5: processTask — simulates async work with setInterval progress
 *
 * Returns a Promise that resolves when progress reaches 100%.
 * Uses setInterval to increment progress, then cleans up and resolves.
 * The Semaphore controls how many of these run concurrently.
 *
 * @param {Object} task - Task object with id and duration
 * @param {Function} onProgress - Callback to update progress (0–100)
 * @returns {Promise<void>}
 */
const processTask = (task, onProgress) => {
  return new Promise((resolve) => {
    let current = 0;
    const step = 100 / (task.duration / 100); // progress increment per 100ms tick

    const interval = setInterval(() => {
      current = Math.min(current + step, 100);
      onProgress(Math.round(current));

      if (current >= 100) {
        clearInterval(interval);
        resolve();
      }
    }, 100);
  });
};

/**
 * Function 1.5: BatchProcessorPage — The Async Task Orchestrator
 *
 * Orchestrates 10 tasks with a Semaphore limiting concurrency to 2.
 * When a running task completes, the next waiting task is handed off automatically.
 */
const BatchProcessorPage = () => {
  const [tasks, setTasks] = useState(generateTasks);
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  // useRef for mutable tracking (not triggering re-render per tick)
  const runningCountRef = useRef(0);
  const queueIndexRef = useRef(0);

  /**
   * Update a single task's fields immutably.
   */
  const updateTask = useCallback((taskId, updates) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
    );
  }, []);

  /**
   * Function 1.5: runNextTask — Semaphore-controlled task runner
   *
   * Checks if a slot is available (runningCount < MAX_PARALLEL).
   * If so, picks the next waiting task, runs it with processTask(),
   * and on completion decrements the counter and tries to run the next (hand-off).
   */
  const runNextTask = useCallback((taskList) => {
    if (runningCountRef.current >= MAX_PARALLEL) return;
    if (queueIndexRef.current >= taskList.length) {
      // All tasks dispatched — check if all done
      if (runningCountRef.current === 0) {
        setIsRunning(false);
        setEndTime(Date.now());
      }
      return;
    }

    const task = taskList[queueIndexRef.current];
    queueIndexRef.current += 1;
    runningCountRef.current += 1;

    // Mark as running
    updateTask(task.id, { status: 'running', progress: 0 });

    // Function 1.5: processTask with setInterval progress (0→100%)
    processTask(task, (progress) => {
      updateTask(task.id, { progress });
    })
      .then(() => {
        // Completed — update status, decrement semaphore
        updateTask(task.id, { status: 'completed', progress: 100 });
        runningCountRef.current -= 1;

        // Hand-off: start next waiting task
        runNextTask(taskList);
      })
      .catch(() => {
        updateTask(task.id, { status: 'failed' });
        runningCountRef.current -= 1;
        runNextTask(taskList);
      });

    // Try to fill remaining slots (up to MAX_PARALLEL)
    runNextTask(taskList);
  }, [updateTask]);

  /**
   * Start the orchestrator — resets state and kicks off the queue.
   */
  const handleStart = () => {
    const freshTasks = generateTasks();
    setTasks(freshTasks);
    setIsRunning(true);
    setStartTime(Date.now());
    setEndTime(null);
    runningCountRef.current = 0;
    queueIndexRef.current = 0;

    // Kick off (will fill up to MAX_PARALLEL slots)
    setTimeout(() => runNextTask(freshTasks), 50);
  };

  /**
   * Reset everything.
   */
  const handleReset = () => {
    setTasks(generateTasks());
    setIsRunning(false);
    setStartTime(null);
    setEndTime(null);
    runningCountRef.current = 0;
    queueIndexRef.current = 0;
  };

  // Derived stats
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const running = tasks.filter((t) => t.status === 'running').length;
  const waiting = tasks.filter((t) => t.status === 'waiting').length;
  const failed = tasks.filter((t) => t.status === 'failed').length;
  const overallProgress = Math.round((completed / tasks.length) * 100);

  const statusConfig = {
    waiting:   { icon: Clock,        color: 'text-white/30', bg: 'bg-white/5',          barColor: 'bg-white/20' },
    running:   { icon: Loader2,      color: 'text-primary-400', bg: 'bg-primary-500/10', barColor: 'bg-primary-500' },
    completed: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', barColor: 'bg-emerald-500' },
    failed:    { icon: AlertCircle,  color: 'text-danger',      bg: 'bg-danger/10',      barColor: 'bg-danger' },
  };

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Batch Processor</h1>
        <p className="text-white/40 text-sm mt-1">
          Function 1.5 — Async Task Orchestrator with Semaphore (max {MAX_PARALLEL} parallel)
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          onClick={handleStart}
          disabled={isRunning}
          className="btn-primary flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          {isRunning ? 'Running...' : 'Start Orchestrator'}
        </button>
        <button
          onClick={handleReset}
          disabled={isRunning}
          className="px-4 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white hover:bg-white/5 transition-all text-sm flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
        <div className="ml-auto flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-white/50">
            Concurrency: <span className="text-white font-semibold">{MAX_PARALLEL}</span>
          </span>
        </div>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Waiting', value: waiting, color: 'text-white/50' },
          { label: 'Running', value: running, color: 'text-primary-400' },
          { label: 'Completed', value: completed, color: 'text-emerald-400' },
          { label: 'Failed', value: failed, color: 'text-danger' },
        ].map((s) => (
          <div key={s.label} className="glass-card p-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-white/30">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Overall progress bar */}
      <div className="glass-card p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white/50">Overall Progress</span>
          <span className="text-sm font-semibold text-white">{overallProgress}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        {endTime && startTime && (
          <p className="text-xs text-white/30 mt-2 text-right">
            Completed in {((endTime - startTime) / 1000).toFixed(1)}s
          </p>
        )}
      </div>

      {/* Task list with individual progress bars */}
      <div className="space-y-2">
        {tasks.map((task) => {
          const config = statusConfig[task.status];
          const StatusIcon = config.icon;
          return (
            <div key={task.id} className={`glass-card p-4 transition-all duration-300 ${config.bg}`}>
              <div className="flex items-center gap-3 mb-2">
                <StatusIcon
                  className={`w-4 h-4 flex-shrink-0 ${config.color} ${
                    task.status === 'running' ? 'animate-spin' : ''
                  }`}
                />
                <span className="text-sm font-medium text-white">{task.name}</span>
                <span className="text-xs text-white/30">{task.label}</span>
                <span className={`text-xs ml-auto font-mono ${config.color}`}>
                  {task.status === 'waiting' ? 'queued' : `${task.progress}%`}
                </span>
              </div>
              {/* Function 1.5: Individual progress bar (0–100% via setInterval) */}
              <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${config.barColor}`}
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Semaphore explanation */}
      <div className="glass-card p-4 mt-6">
        <h4 className="text-xs text-white/40 uppercase tracking-wider mb-2">How it works</h4>
        <p className="text-xs text-white/30 leading-relaxed">
          The orchestrator uses a <span className="text-white/60">Semaphore</span> pattern to limit concurrency
          to {MAX_PARALLEL} tasks at a time. When a running task completes (progress reaches 100%),
          the semaphore releases a slot and the next waiting task is <span className="text-white/60">handed off</span> automatically.
          Each task&apos;s progress is driven by <code className="text-primary-400/70">setInterval</code> inside
          a <code className="text-primary-400/70">Promise</code>, making the entire flow asynchronous.
        </p>
      </div>
    </div>
  );
};

export default BatchProcessorPage;
