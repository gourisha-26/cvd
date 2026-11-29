(function () {
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // View as: simulate colour blindness on the page content
  var sel = document.getElementById('viewas');
  var view = document.getElementById('view');
  function applyView(v) {
    view.style.filter = v ? ('url(#f-' + v + ')' + (v === 'achro' ? ' contrast(1.35)' : ' contrast(1.12)')) : '';
    document.documentElement.setAttribute('data-view', v || 'all');
  }
  if (sel) {
    var q = new URLSearchParams(location.search).get('view');
    var saved = (q !== null ? q : store.get('cvd-view')) || '';
    sel.value = saved; applyView(saved);
    sel.addEventListener('change', function () { store.set('cvd-view', sel.value); applyView(sel.value); });
  }

  // Tabs (home grid and checklist groups)
  var tabs = document.querySelectorAll('.tab');
  var showing = document.getElementById('showing');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
      t.classList.add('on'); t.setAttribute('aria-selected', 'true');
      var f = t.getAttribute('data-f'), n = 0;
      document.querySelectorAll('.card, .cgroup').forEach(function (c) {
        var show = f === 'all' || c.getAttribute('data-g') === f;
        c.hidden = !show; if (show && c.classList.contains('card')) n++;
      });
      if (showing) showing.textContent = f === 'all' ? 'Showing all 11 rules' : 'Showing ' + n + ' rules';
    });
  });

  // Checklist progress (saved in this browser only)
  var boxes = document.querySelectorAll('.ck input');
  if (boxes.length) {
    var KEY = 'cvd-checks';
    var state = {};
    try { state = JSON.parse(store.get(KEY) || '{}'); } catch (e) { state = {}; }
    function update() {
      var tot = { see: [0, 0], say: [0, 0], ship: [0, 0] }, done = 0;
      boxes.forEach(function (b) {
        var g = b.getAttribute('data-g'); tot[g][1]++;
        if (b.checked) { tot[g][0]++; done++; }
      });
      document.getElementById('done').textContent = done;
      document.getElementById('barfill').style.width = (done / boxes.length * 100) + '%';
      ['see', 'say', 'ship'].forEach(function (g) {
        document.getElementById('p-' + g).textContent = tot[g][0] + ' / ' + tot[g][1];
      });
    }
    boxes.forEach(function (b) {
      b.checked = !!state[b.getAttribute('data-id')];
      b.addEventListener('change', function () {
        state[b.getAttribute('data-id')] = b.checked; store.set(KEY, JSON.stringify(state)); update();
      });
    });
    document.getElementById('reset').addEventListener('click', function () {
      boxes.forEach(function (b) { b.checked = false; }); state = {}; store.set(KEY, '{}'); update();
    });
    update();
  }
})();
