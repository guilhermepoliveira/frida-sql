/* Mini-markdown e realce de SQL. */
var MD = (function () {
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var KW = ('SELECT FROM WHERE AND OR NOT IN IS NULL AS ON JOIN LEFT RIGHT FULL OUTER INNER CROSS NATURAL USING GROUP BY ORDER HAVING LIMIT OFFSET ' +
    'DISTINCT ALL UNION INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX UNIQUE PRIMARY KEY FOREIGN REFERENCES ' +
    'DROP ALTER ADD COLUMN RENAME TO IF EXISTS DEFAULT CHECK CONSTRAINT CASE WHEN THEN ELSE END BETWEEN LIKE GLOB ESCAPE ASC DESC WITH RECURSIVE ' +
    'OVER PARTITION ROWS RANGE GROUPS UNBOUNDED PRECEDING FOLLOWING CURRENT ROW BEGIN COMMIT ROLLBACK TRANSACTION SAVEPOINT RELEASE ' +
    'TRIGGER BEFORE AFTER INSTEAD OF FOR EACH RETURNING CONFLICT DO NOTHING REPLACE IGNORE EXPLAIN QUERY PLAN PRAGMA CAST INTEGER TEXT REAL ' +
    'NUMERIC BLOB AUTOINCREMENT STRICT CASCADE RESTRICT TOP FETCH FIRST NEXT ONLY TIES MERGE MATCHED OUTPUT DUPLICATE GRANT REVOKE TRUE FALSE ' +
    'VARCHAR CHAR DATE DATETIME TIMESTAMP BOOLEAN SERIAL IDENTITY INTERVAL NULLS LAST FILTER WINDOW MATERIALIZED GENERATED ALWAYS STORED VIRTUAL ' +
    'ANALYZE VACUUM ATTACH DETACH DECLARE EXEC PROCEDURE FUNCTION RETURNS LANGUAGE ROWNUM DUAL SHOW DESCRIBE USE GO').split(' ');
  var KWS = {}; KW.forEach(function (k) { KWS[k] = 1; });
  var FN = ('COUNT SUM AVG MIN MAX ROUND ABS UPPER LOWER LENGTH SUBSTR SUBSTRING TRIM LTRIM RTRIM REPLACE INSTR COALESCE NULLIF IFNULL IIF ' +
    'DATE TIME DATETIME STRFTIME JULIANDAY UNIXEPOCH NOW ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE LAST_VALUE NTH_VALUE ' +
    'PERCENT_RANK CUME_DIST GROUP_CONCAT STRING_AGG LISTAGG CONCAT CONCAT_WS PRINTF FORMAT TYPEOF RANDOM JSON JSON_EXTRACT JSON_EACH ' +
    'JSON_OBJECT JSON_ARRAY TOTAL CEIL FLOOR POWER SQRT MOD LOG EXP GETDATE SYSDATE NVL ISNULL DATEADD DATEDIFF EXTRACT TO_CHAR TO_DATE').split(' ');
  var FNS = {}; FN.forEach(function (k) { FNS[k] = 1; });

  function hlSQL(code) {
    var out = '', i = 0, n = code.length;
    while (i < n) {
      var c = code[i], rest = code.slice(i), m;
      if (c === '-' && code[i + 1] === '-') { var e = code.indexOf('\n', i); if (e < 0) e = n; out += '<span class="hc">' + esc(code.slice(i, e)) + '</span>'; i = e; continue; }
      if (c === '/' && code[i + 1] === '*') { var e2 = code.indexOf('*/', i + 2); e2 = e2 < 0 ? n : e2 + 2; out += '<span class="hc">' + esc(code.slice(i, e2)) + '</span>'; i = e2; continue; }
      if (c === "'") { var j = i + 1; while (j < n) { if (code[j] === "'" && code[j + 1] === "'") { j += 2; continue; } if (code[j] === "'") { j++; break; } j++; } out += '<span class="hs">' + esc(code.slice(i, j)) + '</span>'; i = j; continue; }
      if ((m = rest.match(/^\d+(\.\d+)?/)) && !/[\w]/.test(code[i - 1] || '')) { out += '<span class="hn">' + m[0] + '</span>'; i += m[0].length; continue; }
      if ((m = rest.match(/^[A-Za-z_À-ú][\wÀ-ú$]*/))) {
        var w = m[0], u = w.toUpperCase();
        if (KWS[u]) out += '<span class="hk">' + esc(w) + '</span>';
        else if (FNS[u] && /^\s*\(/.test(code.slice(i + w.length))) out += '<span class="hf">' + esc(w) + '</span>';
        else out += esc(w);
        i += w.length; continue;
      }
      if ('(),;*=<>!+-/|%.'.indexOf(c) >= 0) { out += '<span class="ho">' + esc(c) + '</span>'; i++; continue; }
      out += esc(c); i++;
    }
    return out;
  }
  function inline(s) {
    s = esc(s);
    var codes = [];
    s = s.replace(/``\s?([\s\S]+?)\s?``/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + codes[+i] + '</code>'; });
    return s;
  }
  var runId = 0;
  function render(md, opts) {
    opts = opts || {};
    var lines = String(md || '').replace(/\r/g, '').split('\n');
    var html = '', i = 0;
    function para(buf) { if (buf.length) html += '<p>' + inline(buf.join(' ')) + '</p>'; }
    var buf = [];
    while (i < lines.length) {
      var L = lines[i];
      var fm = L.match(/^```\s*([\w:]*)\s*$/);
      if (fm) {
        para(buf); buf = [];
        var lang = fm[1] || '', code = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        var src = code.join('\n');
        var mm = lang.match(/^sql:(\w+)$/);
        var isSql = /^sql/.test(lang) || lang === '';
        if (mm && opts.runnable !== false) {
          var id = 'run' + (++runId);
          html += '<div class="codeblock runnable" data-db="' + esc(mm[1]) + '" id="' + id + '"><pre>' + hlSQL(src) + '</pre>' +
            '<div class="cb-bar"><span class="cb-db">banco: ' + esc(mm[1]) + '</span><button class="btn-run" data-run="' + id + '">▶ Executar</button></div>' +
            '<textarea hidden>' + esc(src) + '</textarea><div class="cb-out"></div></div>';
        } else {
          html += '<div class="codeblock"><pre>' + (isSql || mm ? hlSQL(src) : esc(src)) + '</pre></div>';
        }
        continue;
      }
      if (/^\s*$/.test(L)) { para(buf); buf = []; i++; continue; }
      var h = L.match(/^#{1,4}\s+(.*)$/);
      if (h) { para(buf); buf = []; html += '<h3>' + inline(h[1]) + '</h3>'; i++; continue; }
      if (/^>\s?/.test(L)) {
        para(buf); buf = [];
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        html += '<div class="tip"><img src="img/frida-' + (typeof moodKey === 'function' ? moodKey(opts.tipMood || 'cacadora') : 'cacadora') + '.png" alt=""><div>' + inline(q.join(' ')) + '</div></div>';
        continue;
      }
      if (/^\s*\|/.test(L)) {
        para(buf); buf = [];
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = rows.map(function (r) { return r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); });
        var t = '<div class="mdtable"><table>';
        cells.forEach(function (r, ri) {
          if (ri === 1 && r.every(function (c) { return /^:?-{2,}:?$/.test(c); })) return;
          var tag = ri === 0 ? 'th' : 'td';
          t += '<tr>' + r.map(function (c) { return '<' + tag + '>' + inline(c) + '</' + tag + '>'; }).join('') + '</tr>';
        });
        html += t + '</table></div>';
        continue;
      }
      if (/^\s*[-•]\s+/.test(L) || /^\s*\d+[.)]\s+/.test(L)) {
        para(buf); buf = [];
        var ordered = /^\s*\d+[.)]\s+/.test(L);
        var items = [];
        while (i < lines.length && (/^\s*[-•]\s+/.test(lines[i]) || /^\s*\d+[.)]\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
          if (/^\s{2,}\S/.test(lines[i]) && !/^\s*([-•]|\d+[.)])\s+/.test(lines[i])) items[items.length - 1] += ' ' + lines[i].trim();
          else items.push(lines[i].replace(/^\s*([-•]|\d+[.)])\s+/, ''));
          i++;
        }
        html += (ordered ? '<ol>' : '<ul>') + items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + (ordered ? '</ol>' : '</ul>');
        continue;
      }
      buf.push(L.trim());
      i++;
    }
    para(buf);
    return html;
  }
  return { render: render, hlSQL: hlSQL, esc: esc, inline: inline };
})();
