const MusicTools = {
  calcBpmTimings(bpm) {
    const validBpm = Number(bpm);
    if (!validBpm || validBpm < 30 || validBpm > 300) {
      return null;
    }
    const quarterMs = 60000 / validBpm;
    const eighthMs = quarterMs / 2;
    const sixteenthMs = quarterMs / 4;
    const dottedEighthMs = eighthMs * 1.5;

    return {
      quarter: quarterMs.toFixed(1),
      eighth: eighthMs.toFixed(1),
      sixteenth: sixteenthMs.toFixed(1),
      dottedEighth: dottedEighthMs.toFixed(1),
      vocalPreDelay: Math.min(eighthMs, 45).toFixed(1),
      hallDecaySec: ((quarterMs * 8) / 1000).toFixed(2)
    };
  },

  calcLatencyMs(sampleRate, bufferSize) {
    const sr = Number(sampleRate);
    const buf = Number(bufferSize);
    if (!sr || !buf) return null;
    const oneWayMs = (buf / sr) * 1000;
    const roundTripMs = oneWayMs * 2;
    return {
      oneWay: oneWayMs.toFixed(2),
      roundTrip: roundTripMs.toFixed(2)
    };
  },

  calcSplitShare(totalAmount, sharePercent) {
    const amount = Number(totalAmount);
    const pct = Number(sharePercent);
    if (Number.isNaN(amount) || Number.isNaN(pct) || amount < 0 || pct < 0 || pct > 100) {
      return null;
    }
    const share = (amount * pct) / 100;
    return {
      share: share.toFixed(2),
      remainder: (amount - share).toFixed(2)
    };
  },

  recordHistory(item) {
    if (!item || !item.id || !item.title) return;
    try {
      const key = "me_history_v2";
      const current = JSON.parse(localStorage.getItem(key) || "[]");
      const filtered = current.filter((x) => x.id !== item.id);
      filtered.unshift({
        id: item.id,
        title: item.title,
        url: item.url || `term.html?id=${encodeURIComponent(item.id)}`
      });
      localStorage.setItem(key, JSON.stringify(filtered.slice(0, 7)));
    } catch (_) {
      // Игнорируем ограничения хранилища
    }
  },

  renderHistory(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    try {
      const items = JSON.parse(localStorage.getItem("me_history_v2") || "[]");
      if (!items.length) {
        el.innerHTML = '<li class="section-desc">Пока пусто — откройте любой термин.</li>';
        return;
      }
      el.innerHTML = items
        .map((x) => `<li><a href="${x.url}">${x.title}</a></li>`)
        .join("");
    } catch (_) {
      el.innerHTML = "";
    }
  }
};

function initSidebarTools() {
  const bpmInput = document.getElementById("bpm-input");
  const bpmOut = document.getElementById("bpm-result");

  function updateBpm() {
    if (!bpmInput || !bpmOut) return;
    const res = MusicTools.calcBpmTimings(bpmInput.value);
    if (!res) {
      bpmOut.innerHTML = "Введите BPM от 30 до 300";
      return;
    }
    bpmOut.innerHTML = `
      <div><strong>1/4:</strong> ${res.quarter} мс · <strong>1/8:</strong> ${res.eighth} мс</div>
      <div><strong>1/8 пунктир:</strong> ${res.dottedEighth} мс · <strong>1/16:</strong> ${res.sixteenth} мс</div>
      <div><strong>Pre-delay (ориентир):</strong> ~${res.vocalPreDelay} мс</div>
      <div><strong>Хвост ~2 такта:</strong> ~${res.hallDecaySec} с</div>
    `;
  }

  if (bpmInput) {
    bpmInput.addEventListener("input", updateBpm);
    updateBpm();
  }

  const srSelect = document.getElementById("sr-select");
  const bufSelect = document.getElementById("buf-select");
  const latOut = document.getElementById("latency-result");

  function updateLatency() {
    if (!srSelect || !bufSelect || !latOut) return;
    const res = MusicTools.calcLatencyMs(srSelect.value, bufSelect.value);
    if (!res) return;
    latOut.innerHTML = `
      <div><strong>В одну сторону:</strong> ${res.oneWay} мс</div>
      <div><strong>Туда-обратно (RTL):</strong> ~${res.roundTrip} мс</div>
    `;
  }

  if (srSelect && bufSelect) {
    srSelect.addEventListener("change", updateLatency);
    bufSelect.addEventListener("change", updateLatency);
    updateLatency();
  }

  const splitAmount = document.getElementById("split-amount");
  const splitPct = document.getElementById("split-pct");
  const splitOut = document.getElementById("split-result");

  function updateSplit() {
    if (!splitAmount || !splitPct || !splitOut) return;
    const res = MusicTools.calcSplitShare(splitAmount.value, splitPct.value);
    if (!res) {
      splitOut.innerHTML = "Сумма ≥ 0, доля от 0 до 100%";
      return;
    }
    splitOut.innerHTML = `
      <div><strong>Доля участника:</strong> ${res.share}</div>
      <div><strong>Остаток:</strong> ${res.remainder}</div>
    `;
  }

  if (splitAmount && splitPct) {
    splitAmount.addEventListener("input", updateSplit);
    splitPct.addEventListener("input", updateSplit);
    updateSplit();
  }

  MusicTools.renderHistory("recent-history");
}