/* Prisma Omni Watermark Remover — UI wiring.
   Drives window.PrismaWM (engine.js): pick/drop -> validate dims -> process -> preview -> download. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var fileInput = $('fileInput'), dropzone = $('dropzone'),
      chooseBtn = $('chooseBtn'), heroChoose = $('heroChoose'),
      sourceStage = $('sourceStage'), sourceVideo = $('sourceVideo'),
      dimsBadge = $('dimsBadge'), fileMeta = $('fileMeta'),
      removeBtn = $('removeBtn'), resetBtn = $('resetBtn'),
      progress = $('progress'), progressFill = $('progressFill'), progressLabel = $('progressLabel'),
      errorBox = $('errorBox'),
      outputStage = $('outputStage'), outputVideo = $('outputVideo'), downloadBtn = $('downloadBtn');

  var currentFile = null, srcURL = null, outURL = null, outBlob = null, valid = false, busy = false;

  var VALID = (window.PrismaWM && window.PrismaWM.validDims)
    || new Set(['1280x720', '720x1280', '1920x1080', '1080x1920']);

  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(0) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  }
  function revoke(u) { if (u) { try { URL.revokeObjectURL(u); } catch (e) {} } }
  function showError(msg) { errorBox.textContent = msg; errorBox.classList.add('show'); }
  function clearError() { errorBox.classList.remove('show'); errorBox.textContent = ''; }

  function resetOutput() {
    outputStage.hidden = true;
    revoke(outURL); outURL = null; outBlob = null;
    outputVideo.removeAttribute('src');
  }

  function pickFile(file) {
    if (!file || busy) return;
    clearError();
    resetOutput();
    progress.classList.remove('show');
    progressFill.style.width = '0%';
    currentFile = file;
    revoke(srcURL);
    srcURL = URL.createObjectURL(file);
    sourceVideo.src = srcURL;
    sourceStage.hidden = false;
    fileMeta.textContent = file.name + '  ·  ' + fmtBytes(file.size);
    dimsBadge.textContent = 'Checking…';
    dimsBadge.className = 'badge';
    valid = false; removeBtn.disabled = true;

    var probe = document.createElement('video');
    probe.preload = 'metadata'; probe.muted = true; probe.src = srcURL;
    probe.onloadedmetadata = function () {
      var w = probe.videoWidth, h = probe.videoHeight, key = w + 'x' + h;
      if (!w || !h) { dimsBadge.textContent = 'Unreadable video'; dimsBadge.className = 'badge badge--error'; return; }
      if (VALID.has(key)) {
        valid = true;
        dimsBadge.textContent = w + '×' + h + '  ✓';
        dimsBadge.className = 'badge badge--lime';
        removeBtn.disabled = false;
      } else {
        valid = false;
        dimsBadge.textContent = w + '×' + h + ' — not supported';
        dimsBadge.className = 'badge badge--error';
        showError('Prisma supports exact 1280×720, 720×1280, 1920×1080 or 1080×1920 videos. This clip is ' +
          w + '×' + h + ' — the watermark sits at a different position and scale outside those sizes.');
      }
    };
    probe.onerror = function () {
      dimsBadge.textContent = 'Unreadable video'; dimsBadge.className = 'badge badge--error';
      showError('Could not read this video. Make sure it is a standard MP4 (H.264).');
    };
    sourceStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  var STAGES = {
    demux:   { label: 'Reading video…',      base: 0,   span: 8 },
    process: { label: 'Removing watermark…', base: 8,   span: 84 },
    mux:     { label: 'Finalizing MP4…',     base: 92,  span: 6 },
    done:    { label: 'Done.',               base: 100, span: 0 }
  };
  function onProgress(p) {
    var s = STAGES[p.stage] || STAGES.process;
    var pct = Math.max(0, Math.min(100, s.base + s.span * (p.ratio || 0)));
    progressFill.style.width = pct.toFixed(1) + '%';
    progressLabel.innerHTML = '<b>' + s.label + '</b> ' +
      (p.stage === 'process' ? Math.round((p.ratio || 0) * 100) + '%' : '');
  }

  async function run() {
    if (!currentFile || !valid || busy) return;
    busy = true; clearError(); resetOutput();
    removeBtn.disabled = true; resetBtn.disabled = true;
    progress.classList.add('show');
    onProgress({ stage: 'demux', ratio: 0 });
    try {
      var buf = await currentFile.arrayBuffer();
      var blob = await window.PrismaWM.process(buf, onProgress);
      outBlob = blob;
      outURL = URL.createObjectURL(blob);
      outputVideo.src = outURL;
      outputStage.hidden = false;
      onProgress({ stage: 'done', ratio: 1 });
      progressLabel.innerHTML = '<b>Done.</b> Watermark removed — preview and download below.';
      outputStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      console.error(err);
      progress.classList.remove('show');
      showError((err && err.message) ? err.message : 'Something went wrong while processing this video.');
    } finally {
      busy = false; removeBtn.disabled = !valid; resetBtn.disabled = false;
    }
  }

  function download() {
    if (!outURL || !currentFile) return;
    var name = window.PrismaWM && window.PrismaWM.outName ? window.PrismaWM.outName(currentFile.name) : 'prisma-cleaned.mp4';
    if (window.PrismaWM && window.PrismaWM.download) window.PrismaWM.download(outURL, name);
    else { var a = document.createElement('a'); a.href = outURL; a.download = name; a.click(); }
  }

  function reset() {
    if (busy) return;
    clearError(); resetOutput();
    progress.classList.remove('show'); progressFill.style.width = '0%';
    sourceStage.hidden = true;
    revoke(srcURL); srcURL = null; sourceVideo.removeAttribute('src');
    currentFile = null; valid = false; fileInput.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  chooseBtn.addEventListener('click', function () { fileInput.click(); });
  heroChoose.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function (e) { pickFile(e.target.files && e.target.files[0]); });
  removeBtn.addEventListener('click', run);
  resetBtn.addEventListener('click', reset);
  downloadBtn.addEventListener('click', download);

  ['dragenter', 'dragover'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); dropzone.classList.add('drag'); });
  });
  ['dragleave', 'dragend', 'drop'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); dropzone.classList.remove('drag'); });
  });
  dropzone.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) pickFile(f);
  });
  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) { e.preventDefault(); });

  if (!window.PrismaWM) showError('Engine failed to load (engine.js). Please reload the page.');
})();
