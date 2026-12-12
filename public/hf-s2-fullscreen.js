(function () {
  'use strict';
  if (window.__hfS2FullscreenInstalled) return;
  window.__hfS2FullscreenInstalled = true;

  function button(label, handler) {
    var el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.addEventListener('click', handler);
    return el;
  }

  function enterFullscreen() {
    var target = document.documentElement;
    if (document.fullscreenElement) return Promise.resolve();
    if (!target.requestFullscreen) return Promise.reject(new Error('This browser does not support the Fullscreen API.'));
    return target.requestFullscreen({ navigationUI: 'hide' });
  }

  function install() {
    if (document.getElementById('hf-s2-fullscreen-overlay')) return;
    var css = document.createElement('style');
    css.id = 'hf-s2-fullscreen-style';
    css.textContent = [
      'html,body,#root{width:100%;height:100%;min-height:100%;margin:0}',
      '#hf-s2-fullscreen-overlay{position:fixed;inset:0;z-index:2147483645;background:rgba(4,10,20,.96);display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;color:#fff;padding:20px;box-sizing:border-box}',
      '#hf-s2-fullscreen-panel{width:min(480px,100%);padding:34px 26px;border-radius:18px;background:#122035;border:1px solid #48627c;text-align:center;box-shadow:0 20px 80px #0009}',
      '#hf-s2-fullscreen-panel h2{margin:0 0 10px;font-size:27px}',
      '#hf-s2-fullscreen-panel p{line-height:1.6;color:#ced9e7;font-size:15px}',
      '#hf-s2-fullscreen-go{cursor:pointer;border:0;background:#ffa735;color:#151515;border-radius:10px;padding:16px 24px;font-size:17px;font-weight:800;margin-top:12px;width:100%}',
      '#hf-s2-fullscreen-note{font-size:13px;color:#9fb1c4;min-height:18px;margin-top:10px}',
      '#hf-s2-fullscreen-again{position:fixed;right:12px;top:12px;z-index:2147483640;cursor:pointer;border:1px solid #b5c7de70;background:#071a29d9;color:white;border-radius:8px;padding:9px 13px;font:600 12px Arial,sans-serif}',
      '#hf-s2-fullscreen-again:focus,#hf-s2-fullscreen-go:focus{outline:3px solid #fff}'
    ].join('');
    document.head.appendChild(css);

    var overlay = document.createElement('div');
    overlay.id = 'hf-s2-fullscreen-overlay';
    var panel = document.createElement('div');
    panel.id = 'hf-s2-fullscreen-panel';
    var title = document.createElement('h2');
    title.textContent = 'THE HUMAN FIREWALL';
    var subtitle = document.createElement('p');
    subtitle.textContent = 'Play in fullscreen for comfortable 3D movement and interaction. Click once to enter the game.';
    var note = document.createElement('div');
    note.id = 'hf-s2-fullscreen-note';
    note.textContent = 'WASD / Arrow Keys = Move   |   E = Interact   |   Esc = Exit Fullscreen';
    var start = button('ENTER FULLSCREEN & PLAY', function () {
      // Browser fullscreen can ONLY be requested from this real user click.
      enterFullscreen().then(function () {
        overlay.remove();
        window.dispatchEvent(new Event('resize'));
      }).catch(function () {
        note.textContent = 'Browser blocked fullscreen. Press F11 or use the button below.';
        start.textContent = 'CONTINUE WITHOUT FULLSCREEN';
        start.onclick = null;
        start.remove();
        panel.appendChild(button('CONTINUE GAME', function () {
          overlay.remove();
          window.dispatchEvent(new Event('resize'));
        }));
      });
    });
    start.id = 'hf-s2-fullscreen-go';
    panel.appendChild(title);
    panel.appendChild(subtitle);
    panel.appendChild(start);
    panel.appendChild(note);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    var reenter = button('FULLSCREEN', function () {
      enterFullscreen().then(function () { window.dispatchEvent(new Event('resize')); }).catch(function () {
        alert('Use F11 to enter browser fullscreen.');
      });
    });
    reenter.id = 'hf-s2-fullscreen-again';
    document.body.appendChild(reenter);
    function updateButton() { reenter.style.display = document.fullscreenElement ? 'none' : 'block'; }
    document.addEventListener('fullscreenchange', function () {
      updateButton();
      window.dispatchEvent(new Event('resize'));
    });
    updateButton();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install, { once: true });
  } else {
    install();
  }
})();