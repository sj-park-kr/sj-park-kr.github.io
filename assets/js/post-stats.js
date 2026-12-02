(async () => {
  const table = document.querySelector('[data-counter]');
  const body = table.tBodies[0];
  const rows = Array.from(body.rows);
  const status = document.querySelector('#post-stats-status');
  const today = new Date();
  const date = daysAgo => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - daysAgo);
    return day.toISOString().slice(0, 10);
  };
  const starts = [null, date(6), date(13)];
  const number = new Intl.NumberFormat('ko-KR');
  status.textContent = '방문수를 불러오는 중이에요.';

  async function readCount(endpoint, start) {
    const url = new URL(endpoint);
    if (start) url.searchParams.set('start', start);
    try {
      const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok && response.status !== 404) return null;
      const { count } = await response.json();
      const digits = typeof count === 'string' ? count.replace(/[,.'\s’]/g, '') : '';
      return /^\d+$/.test(digits) ? Number(digits) : null;
    } catch {
      return null;
    }
  }

  async function load(row) {
    const path = row.querySelector('a').pathname;
    const endpoint = table.dataset.counter + encodeURIComponent(path) + '.json';
    const [total, recent, fortnight] = await Promise.all(starts.map(start => readCount(endpoint, start)));
    const previous = recent !== null && fortnight !== null && fortnight >= recent ? fortnight - recent : null;
    const change = previous === null ? null : recent - previous;
    [total, recent, previous, change].forEach((value, index) => {
      if (value !== null) row.cells[index + 1].textContent = (index === 3 && value > 0 ? '+' : '') + number.format(value);
    });
    return { row, total, recent, complete: total !== null && previous !== null };
  }

  const results = [];
  for (let index = 0; index < rows.length; index += 3) {
    results.push(...await Promise.all(rows.slice(index, index + 3).map(load)));
  }
  results.sort((a, b) => (b.recent ?? -1) - (a.recent ?? -1) || (b.total ?? -1) - (a.total ?? -1));
  body.append(...results.map(result => result.row));
  const failed = results.filter(result => !result.complete).length;
  status.textContent = failed ? failed + '개 글의 일부 통계를 불러오지 못했어요. —로 표시합니다.' : '';
  table.tHead.rows[0].cells[2].setAttribute('aria-sort', 'descending');
})();
