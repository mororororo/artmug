/* webm(투명 배경) → mp4(흰 배경) 변환 : 브라우저 안에서 (Chrome · Edge, WebCodecs)
   - 영상을 천천히 재생하면서 프레임마다 흰 캔버스에 그려 H.264 로 인코딩 → mp4-muxer 로 mp4 파일
   - 목록용 작은 움짤(가로 660)도 같은 프레임에서 함께 만듦
   - 빠진 프레임은 바로 앞 프레임으로 채워 프레임 수 · 길이 · 60fps 를 유지
   사용 : Webm2Mp4.convert(file, { width, height(선택: 주면 width×height 그대로), thumbWidth, preview, onProgress }) → Promise<{ main, thumb, width, height, ... }> */
(function () {
  'use strict';

  function supported() {
    return typeof window.VideoEncoder === 'function' && typeof window.VideoFrame === 'function' &&
      typeof HTMLVideoElement !== 'undefined' && 'requestVideoFrameCallback' in HTMLVideoElement.prototype && !!window.Mp4Muxer;
  }
  function once(el, ev) { return new Promise(function (res) { el.addEventListener(ev, res, { once: true }); }); }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function even(n) { n = Math.round(n); return n % 2 ? n + 1 : n; }

  function loadVideo(file, host) {
    var v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.loop = false;
    v.setAttribute('playsinline', '');
    v.src = URL.createObjectURL(file);
    if (host) { host.innerHTML = ''; host.appendChild(v); }
    else { v.style.cssText = 'position:fixed;left:0;bottom:0;width:120px;opacity:.01;pointer-events:none'; document.body.appendChild(v); }
    return new Promise(function (res, rej) {
      v.addEventListener('loadedmetadata', function () { res(v); }, { once: true });
      v.addEventListener('error', function () { rej(new Error(file.name + ' 을(를) 이 브라우저에서 열 수 없습니다. (Chrome 또는 Edge 를 써 주세요)')); }, { once: true });
    }).then(function () {
      if (isFinite(v.duration) && v.duration > 0) return v;
      /* 길이 정보가 없는 webm : 끝으로 보냈다가 돌아와서 길이를 알아냄 */
      var p = once(v, 'durationchange');
      v.currentTime = 1e7;
      return Promise.race([p, wait(4000)]).then(function () { v.currentTime = 0; return once(v, 'seeked'); }).then(function () {
        if (!isFinite(v.duration) || !(v.duration > 0)) throw new Error(file.name + ' 의 길이를 알 수 없습니다.');
        return v;
      });
    });
  }
  function seek(v, t) { var p = once(v, 'seeked'); v.currentTime = t; return p; }

  /* 프레임 속도 : 천천히 재생하며 연속 프레임 사이 간격 중 가장 짧은 값 */
  function detectFps(v, rate) {
    return new Promise(function (res) {
      var ts = [], done = false;
      function fin() {
        if (done) return; done = true; v.pause();
        /* 프레임 시각(mediaTime)은 정확히 k / fps → 모든 시각이 정수 프레임에 떨어지는 가장 작은 흔한 fps 를 고름
           (재생 간격으로 재면 컴퓨터가 바쁠 때 63fps 처럼 틀리게 나옴) */
        var C = [24, 25, 30, 50, 60, 120], pick = 0;
        for (var c = 0; c < C.length && !pick; c++) {
          var ok = ts.length > 2 && ts.every(function (t) { var q = t * C[c]; return Math.abs(q - Math.round(q)) < 0.12; });
          if (ok) pick = C[c];
        }
        if (!pick) {
          var d = Infinity;
          for (var i = 1; i < ts.length; i++) { var x = ts[i] - ts[i - 1]; if (x > 0.004 && x < d) d = x; }
          var f = isFinite(d) ? 1 / d : 60;
          pick = C.reduce(function (a, s) { return Math.abs(s - f) < Math.abs(a - f) ? s : a; }, 60);
        }
        res(pick);
      }
      function cb(now, md) { ts.push(md.mediaTime); if (ts.length >= 14) fin(); else v.requestVideoFrameCallback(cb); }
      v.requestVideoFrameCallback(cb);
      v.playbackRate = rate;
      v.play().catch(fin);
      setTimeout(fin, 3000);
    });
  }

  var AVC = ['avc1.640033', 'avc1.640034', 'avc1.64003C', 'avc1.64003D', 'avc1.64003E'];
  function pickConfig(w, h, fps, k) {
    var cfgs = AVC.map(function (codec) {
      return { codec: codec, width: w, height: h, framerate: fps, bitrate: Math.round(w * h * fps * k), bitrateMode: 'variable', latencyMode: 'quality', avc: { format: 'avc' } };
    });
    return cfgs.reduce(function (p, c) {
      return p.then(function (found) {
        if (found) return found;
        return VideoEncoder.isConfigSupported(c).then(function (r) { return r.supported ? c : null; }, function () { return null; });
      });
    }, Promise.resolve(null));
  }
  /* 원하는 크기를 이 컴퓨터가 인코딩하지 못하면 조금씩 줄여서 되는 크기를 찾음 */
  function fitConfig(w, h, fps, k) {
    var r = h / w;
    function tryW(ww, n) {
      var hh = even(ww * r);
      return pickConfig(ww, hh, fps, k).then(function (c) {
        if (c) return c;
        if (n > 12 || ww < 320) throw new Error('이 컴퓨터에서 ' + w + '×' + h + ' 크기 영상을 만들 수 없습니다.');
        return tryW(even(ww * 0.9), n + 1);
      });
    }
    return tryW(even(w), 0);
  }

  function makeTrack(cfg, fps) {
    var muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: cfg.width, height: cfg.height, frameRate: fps }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    var err = null;
    var enc = new VideoEncoder({ output: function (chunk, meta) { muxer.addVideoChunk(chunk, meta); }, error: function (e) { err = e; } });
    enc.configure(cfg);
    var cv = document.createElement('canvas'); cv.width = cfg.width; cv.height = cfg.height;
    var ctx = cv.getContext('2d', { alpha: false });
    // 첫 영상 프레임이 지연되어도 검은 캔버스를 인코딩하지 않는다.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    return {
      cfg: cfg, cv: cv, ctx: ctx, enc: enc,
      encode: function (idx) {
        if (err) throw err;
        var f = new VideoFrame(cv, { timestamp: Math.round(idx * 1e6 / fps), duration: Math.round(1e6 / fps) });
        enc.encode(f, { keyFrame: idx % fps === 0 });
        f.close();
      },
      finish: function () {
        return enc.flush().then(function () {
          if (err) throw err;
          enc.close(); muxer.finalize();
          return new Blob([muxer.target.buffer], { type: 'video/mp4' });
        });
      },
      abort: function () { try { enc.close(); } catch (e) {} }
    };
  }

  // WebM과 GIF 모두 매 프레임 흰 바탕에 합성한 후 같은 결과로 썸네일을 만든다.
  function drawOnWhite(main, thumb, source, w, h, fit) {
    var cw = main.cv.width, ch = main.cv.height;
    var scale = Math.min(cw / w, ch / h);
    var dw = fit ? w * scale : cw, dh = fit ? h * scale : ch;
    main.ctx.globalCompositeOperation = 'source-over';
    main.ctx.fillStyle = '#ffffff';
    main.ctx.fillRect(0, 0, cw, ch);
    main.ctx.drawImage(source, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    thumb.ctx.drawImage(main.cv, 0, 0, thumb.cv.width, thumb.cv.height);
  }

  /* 한 번 훑기 : rate 배속으로 재생하며 프레임마다 인코딩 → 빠진 프레임 비율과 결과 */
  function capture(v, fps, n, main, thumb, rate, fit, onProgress) {
    var last = -1, dups = 0, stopped = false;
    function drawFrame() {
      drawOnWhite(main, thumb, v, v.videoWidth, v.videoHeight, fit);
    }
    function emit(idx) { main.encode(idx); thumb.encode(idx); }
    function upTo(idx, fresh) {
      /* 건너뛴 프레임은 앞 프레임 그대로 */
      while (last + 1 < idx && last + 1 < n) { last++; dups++; emit(last); }
      if (fresh && idx < n && idx > last) { drawFrame(); last = idx; emit(idx); }
      if (onProgress) onProgress(Math.min(1, (last + 1) / n));
    }
    return seek(v, 0).then(function () {
      drawFrame(); last = 0; emit(0);
      return new Promise(function (res, rej) {
        function backlog() { return main.enc.encodeQueueSize > 6 || thumb.enc.encodeQueueSize > 12; }
        function cb(now, md) {
          if (stopped) return;
          try {
            var idx = Math.round(md.mediaTime * fps);
            if (idx > last) upTo(idx, true);
            if (last >= n - 1) return end();
            if (backlog()) {
              v.pause();
              (function drain() {
                if (stopped) return;
                if (backlog()) return setTimeout(drain, 15);
                v.requestVideoFrameCallback(cb); v.play().catch(function () {});
              })();
              return;
            }
            v.requestVideoFrameCallback(cb);
          } catch (e) { stopped = true; v.pause(); rej(e); }
        }
        function end() {
          if (stopped) return; stopped = true; v.pause();
          try { upTo(n, false); } catch (e) { return rej(e); }
          res({ dups: dups });
        }
        v.addEventListener('ended', end, { once: true });
        v.requestVideoFrameCallback(cb);
        v.playbackRate = rate;
        v.play().catch(rej);
      });
    });
  }

  async function encodeGif(file, opt) {
    if (!window.ImageDecoder) throw new Error('GIF 변환은 최신 Chrome 또는 Edge에서 지원합니다.');
    var decoder = new ImageDecoder({type:'image/gif',data:await file.arrayBuffer()});
    var main, thumb;
    try {
      await decoder.tracks.ready;
      var count=decoder.tracks.selectedTrack.frameCount, fps=60, elapsed=0, idx=0;
      for (var i=0;i<count;i++) {
        var frame=(await decoder.decode({frameIndex:i})).image;
        try {
          var w=frame.displayWidth, h=frame.displayHeight;
          if(!main) {
            var width=opt.height ? opt.width : Math.min(opt.width||w,w);
            var cfg=await fitConfig(width,opt.height||width*h/w,fps,.055);
            if(opt.height && (cfg.width!==width || cfg.height!==opt.height)) throw new Error('이 기기에서 지정 크기로 인코딩할 수 없습니다.');
            main=makeTrack(cfg,fps);
            var tw=Math.min(opt.thumbWidth,cfg.width);
            thumb=makeTrack(await fitConfig(tw,tw*cfg.height/cfg.width,fps,.09),fps);
          }
          drawOnWhite(main, thumb, frame, w, h, true);
          elapsed += (frame.duration || 100000)/1e6;
          while(idx<Math.round(elapsed*fps)) {
            main.encode(idx); thumb.encode(idx++);
            if(main.enc.encodeQueueSize>8 || thumb.enc.encodeQueueSize>8) await Promise.all([main.enc.flush(),thumb.enc.flush()]);
          }
          opt.onProgress((i+1)/count,'GIF 변환 중');
        } finally { frame.close(); }
      }
      return {main:await main.finish(),thumb:await thumb.finish(),width:main.cv.width,height:main.cv.height,fps:fps};
    } finally {
      decoder.close();
      if(main) main.abort();
      if(thumb) thumb.abort();
    }
  }

  function convert(file, opt) {
    if(file.type==='image/gif'||/\.gif$/i.test(file.name)) return encodeGif(file,opt);
    opt = opt || {};
    if (!supported()) return Promise.reject(new Error('이 브라우저는 영상 변환을 지원하지 않습니다. PC 의 Chrome 또는 Edge 에서 열어 주세요.'));
    var prog = opt.onProgress || function () {}, v;
    prog(0, '영상 여는 중');
    return loadVideo(file, opt.preview).then(function (vv) {
      v = vv;
      var sw = v.videoWidth, sh = v.videoHeight;
      if (!sw || !sh) throw new Error(file.name + ' 의 크기를 읽을 수 없습니다.');
      var px = sw * sh, rate = px > 9e6 ? 0.25 : px > 3.5e6 ? 0.5 : 1;
      prog(0, '프레임 속도 확인 중');
      return detectFps(v, rate).then(function (fps) {
        if (opt.fps) fps = opt.fps;
        var n = Math.max(1, Math.round(v.duration * fps));
        /* width + height 를 함께 주면 그 크기 그대로 (원본이 작으면 키우고, 비율이 다르면 흰 여백) */
        var exact = opt.width > 0 && opt.height > 0;
        var want = exact ? opt.width : Math.min(sw, opt.width || sw);
        var wantH = exact ? opt.height : want * sh / sw;
        var tw = Math.min(opt.thumbWidth || 660, want);
        return fitConfig(want, wantH, fps, 0.055).then(function (mc) {
          if (exact && (mc.width !== want || mc.height !== wantH)) throw new Error('이 기기에서 지정 크기로 인코딩할 수 없습니다.');
          return fitConfig(tw, tw * mc.height / mc.width, fps, 0.09).then(function (tc) {
            function run(r, tries) {
              var main = makeTrack(mc, fps), thumb = makeTrack(tc, fps);
              prog(0, '변환 중 (' + mc.width + '×' + mc.height + ', ' + fps + 'fps)');
              return capture(v, fps, n, main, thumb, r, exact, function (p) { prog(p * 0.97, '변환 중 (' + mc.width + '×' + mc.height + ', ' + fps + 'fps)'); }).then(function (st) {
                /* 빠진 프레임이 많으면 (컴퓨터가 느려서) 더 천천히 다시 */
                if (st.dups > Math.max(2, n * 0.03) && r > 0.07 && tries < 3) {
                  main.abort(); thumb.abort();
                  return run(r / 2, tries + 1);
                }
                prog(0.98, '파일 만드는 중');
                return Promise.all([main.finish(), thumb.finish()]).then(function (bl) {
                  return { main: bl[0], thumb: bl[1], width: mc.width, height: mc.height, thumbWidth: tc.width, thumbHeight: tc.height,
                    fps: fps, frames: n, dups: st.dups, srcWidth: sw, srcHeight: sh };
                });
              }, function (e) { main.abort(); thumb.abort(); throw e; });
            }
            return run(rate, 0);
          });
        });
      });
    }).then(function (r) { cleanup(); prog(1, '완료'); return r; }, function (e) { cleanup(); throw e; });
    function cleanup() {
      if (!v) return;
      try { v.pause(); URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); } catch (e) {}
      if (v.parentNode) v.parentNode.removeChild(v);
    }
  }

  window.Webm2Mp4 = { supported: supported, convert: convert };
})();
