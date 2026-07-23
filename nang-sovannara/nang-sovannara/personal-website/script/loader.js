// ============================================================
// Loader (Animated loading logo)
// Controls the CSS animation states of the #loader element.
// States: loading → working → robot → rest
//
// Dependencies: jQuery
// ============================================================
export const Loader = {
  duration: 1400,   // Length of one animation cycle in ms
  delay: 500,       // Delay before state changes apply
  iteration: 0,     // Tracks how many animation cycles have run
  processing: false,// True while an animation is actively running
  enough: false,    // Flag to signal the animation should stop soon
  interval: null,
  callback: null,
  status: 'loading',
  id: '#loader',
  selector: '#loader div',
  classes: 'working rest robot',

  // Switches to the 'working' animation (e.g. while page is loading).
  work: () => {
    if (Loader.status !== 'loading') Loader.status = 'working';
    Loader.wait(function () {
      $(Loader.id).addClass('working');
    });
  },

  // Switches to the 'robot' animation (e.g. when a form is focused).
  robot: () => {
    Loader.status = 'robot';
    Loader.wait(function () {
      $(Loader.id).addClass('robot');
    });
  },

  // Switches to the 'rest' state — cleans up and goes idle.
  rest: () => {
    Loader.abort();
    Loader.status = 'rest';
    setTimeout(function () {
      Loader.abort();
      $(Loader.id).addClass('rest');
    }, Loader.delay);
  },

  // Waits for any current animation to finish before starting a new one.
  wait: (call) => {
    if (Loader.processing !== true) {
      Loader.abort();
      Loader.processing = true;
      setTimeout(function () {
        if (typeof call === 'function') call();
        Loader.waiting();
        Loader.interval = setInterval(Loader.waiting, Loader.duration);
      }, Loader.delay);
    }
  },

  // Called each animation cycle — counts iterations or stops if flagged.
  waiting: () => {
    if (Loader.enough !== true) {
      ++Loader.iteration;
      return;
    }
    Loader.stopping();
  },

  // Signals the animation to stop at the end of the current cycle.
  // Optionally fires a callback when fully stopped.
  stop: (callback) => {
    setTimeout(function () {
      if (Loader.processing === true) {
        Loader.enough = true;
        Loader.callback = callback;
        // Locks the CSS animation to finish on the current iteration
        $(Loader.selector).css('animation-iteration-count', Loader.iteration);
      }
    }, Loader.delay);
  },

  // Finalizes the stop — clears the interval, goes to rest, fires callback.
  stopping: () => {
    clearInterval(Loader.interval);
    Loader.rest();
    if (typeof Loader.callback === 'function') Loader.callback();
    Loader.reset();
  },

  // Removes all animation classes from #loader based on current status.
  abort: () => {
    if (Loader.status === 'robot') {
      $(Loader.id).removeClass('robot');
    } else if (Loader.status !== 'loading' && Loader.processing !== true) {
      $(Loader.id).removeClass(Loader.classes + ' loading');
    } else {
      $(Loader.id).removeClass(Loader.classes);
    }
  },

  // Resets all tracking variables back to their default values.
  reset: () => {
    Loader.iteration = 0;
    Loader.processing = false;
    Loader.enough = false;
    Loader.interval = null;
    Loader.callback = null;
    $(Loader.selector).removeAttr('style');
  }
};