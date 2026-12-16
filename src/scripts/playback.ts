import type { PlayerStatus } from "./meadow";

type Track = { title: string; duration: number };

// Queue selection is independent of the track still playing after a removal.
export function createPlayback(
  initial: string[],
  tracks: Record<string, Track>,
  notify: (message: string) => void,
) {
  const state = {
    queue: [...initial],
    queueSelection: 0,
    current: initial.at(0) ?? null,
    position: 0,
    status: (initial.length ? "Paused" : "Stopped") as PlayerStatus,
    shuffle: false,
    repeat: "off" as "off" | "queue" | "one",
  };
  // The slot left by a removed track is where Next should continue. Keep it
  // even if the same recording is added again as a new queue entry.
  let gap: number | null = null;
  let shuffleOrder: string[] = [];
  let shuffleCursor = -1;

  function shuffleInPlace(items: string[], start = 0) {
    for (let right = items.length - 1; right > start; right -= 1) {
      const left = start + Math.floor(Math.random() * (right - start + 1));
      [items[left], items[right]] = [items[right], items[left]];
    }
  }

  function refreshShuffleOrder() {
    shuffleOrder = [];
    shuffleCursor = -1;
    if (!state.shuffle) return;
    shuffleOrder = [...state.queue];
    shuffleInPlace(shuffleOrder);
    if (state.current && gap === null && state.status !== "Stopped") {
      const position = shuffleOrder.indexOf(state.current);
      if (position >= 0) {
        [shuffleOrder[0], shuffleOrder[position]] = [shuffleOrder[position], shuffleOrder[0]];
        shuffleCursor = 0;
      }
    }
  }

  function extendShuffleOrder(added: string[]) {
    if (!state.shuffle) return;
    const suffixStart = Math.min(shuffleCursor + 1, shuffleOrder.length);
    shuffleOrder.push(...added);
    shuffleInPlace(shuffleOrder, suffixStart);
  }

  function removeFromShuffleOrder(id: string) {
    if (!state.shuffle) return;
    const position = shuffleOrder.indexOf(id);
    if (position < 0) return;
    shuffleOrder.splice(position, 1);
    if (position <= shuffleCursor) shuffleCursor -= 1;
  }

  function startTrack(id: string, status: PlayerStatus) {
    gap = null;
    state.current = id;
    state.position = 0;
    state.status = status;
    state.queueSelection = state.queue.indexOf(id);
    if (state.shuffle) shuffleCursor = shuffleOrder.indexOf(id);
  }

  function append(ids: string[]): boolean {
    if (!ids.length) return false;
    if (ids.some((id) => state.queue.includes(id))) {
      notify("Audio already in Queue");
      return false;
    }
    state.queue.push(...ids);
    if (state.status === "Stopped") {
      startTrack(ids[0], "Playing");
      refreshShuffleOrder();
    } else {
      extendShuffleOrder(ids);
    }
    return true;
  }

  function moveSelected(step: 1 | -1) {
    const from = state.queueSelection;
    const to = from + step;
    if (to < 0 || to >= state.queue.length) return;
    [state.queue[from], state.queue[to]] = [state.queue[to], state.queue[from]];
    state.queueSelection = to;
    notify("Queue order changed");
  }

  function removeSelected() {
    const index = state.queueSelection;
    const [removed] = state.queue.splice(index, 1);
    if (!removed) return;
    removeFromShuffleOrder(removed);
    if (gap !== null) {
      if (index < gap) gap--;
    } else if (removed === state.current) {
      gap = index;
      if (state.status === "Stopped") state.current = null;
    }
    state.queueSelection = Math.min(index, Math.max(state.queue.length - 1, 0));
    notify(`Removed: ${tracks[removed].title}`);
  }

  function clearQueue() {
    state.queue = [];
    state.queueSelection = 0;
    gap = 0;
    shuffleOrder = [];
    shuffleCursor = -1;
    if (state.status === "Stopped") state.current = null;
    notify("Queue cleared");
  }

  function stop(message = "Stopped") {
    if (state.status === "Stopped") {
      notify("Nothing is playing");
      return;
    }
    state.status = "Stopped";
    state.position = 0;
    if (gap !== null) state.current = null;
    notify(message);
  }

  function playPause() {
    if (state.status === "Stopped") {
      const selected = state.queue[state.queueSelection];
      if (!selected) {
        notify("Queue a track before starting playback");
        return;
      }
      startTrack(selected, "Playing");
      refreshShuffleOrder();
    } else {
      state.status = state.status === "Playing" ? "Paused" : "Playing";
    }
    notify(state.status);
  }

  function neighbour(step: 1 | -1, wrap = false): string | undefined {
    const order = state.shuffle ? shuffleOrder : state.queue;
    if (!order.length) return;
    const current = gap === null && state.current ? order.indexOf(state.current) : -1;
    const slot = state.shuffle ? shuffleCursor + 1 : (gap ?? state.queueSelection);
    const index = current >= 0 ? current + step : step === 1 ? slot : slot - 1;
    if (order[index]) return order[index];
    if (wrap || state.repeat === "queue") return step === 1 ? order[0] : order.at(-1);
  }

  function skip(step: 1 | -1, { wrap = false } = {}) {
    if (!state.queue.length) return stop();
    const next = neighbour(step, wrap);
    if (!next) {
      if (step === 1 && state.status !== "Stopped") stop("End of queue");
      else notify("End of queue");
      return;
    }
    startTrack(next, state.status);
    notify(`${state.status === "Playing" ? "Playing" : "Selected"}: ${tracks[next].title}`);
  }

  function finishTrack() {
    if (state.status === "Playing") advanceAfterFinish();
  }

  function advanceAfterFinish() {
    if (state.repeat === "one" && gap === null) {
      state.position = 0;
      return;
    }
    const next = neighbour(1);
    if (next) startTrack(next, state.status);
    else stop("Queue finished");
  }

  function cycleRepeat() {
    state.repeat = state.repeat === "off" ? "queue" : state.repeat === "queue" ? "one" : "off";
    notify(`Repeat: ${state.repeat}`);
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    refreshShuffleOrder();
    notify(state.shuffle ? "Shuffle: on" : "Shuffle: off");
  }

  function seek(seconds: number) {
    if (!state.current || state.status === "Stopped") {
      notify("Nothing seekable is playing");
      return;
    }
    const track = tracks[state.current];
    const target = Math.max(state.position + seconds, 0);
    if (target > track.duration) return skip(1);
    if (target === track.duration) return advanceAfterFinish();
    state.position = target;
    notify("Seeked");
  }

  return {
    state,
    get deckTitle() {
      if (state.current) return tracks[state.current].title;
      return state.queue.length ? "Stopped" : "Queue empty";
    },
    append,
    moveSelected,
    removeSelected,
    clearQueue,
    stop,
    playPause,
    skip,
    finishTrack,
    cycleRepeat,
    toggleShuffle,
    seek,
  };
}
