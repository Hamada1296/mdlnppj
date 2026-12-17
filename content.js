/* Renders the editable content (content/*.json) into the page. */
(function () {
  'use strict';
  var PH = '[تُضاف]';

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function asset(u) {
    return String(u == null ? '' : u).replace(/^\/+/, '');
  }
  function para(t) {
    return esc(t).replace(/\r?\n/g, '<br>');
  }
  function load(path) {
    return fetch(path + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function setText(id, value) {
    if (value == null || value === '') return;
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  load('content/site.json').then(function (d) {
    if (!d) return;
    setText('ms-email', d.email);
    setText('ms-address', d.address);
    setText('ms-conditions', d.conditions);
    setText('ms-docs', d.documents || PH);
    setText('ms-period', d.period || PH);
    setText('ms-places', d.places || PH);
  });

  load('content/offers.json').then(function (d) {
    var ul = document.querySelector('ul[data-live-id="offers"]');
    if (!ul) return;
    var items = Array.isArray(d) ? d : (d && d.items) || [];
    if (!items.length) {
      ul.innerHTML = '<li class="file-list-row"><div class="file-list-summary ms-offer">' +
        '<p class="file-list-sub">لا توجد عروض منشورة حالياً.</p></div></li>';
      return;
    }
    ul.innerHTML = items.map(function (o) {
      var sub = [o.organization, o.city].filter(Boolean).join(' · ');
      var meta = [];
      if (o.deadline) meta.push('آخر أجل للترشح: ' + esc(o.deadline));
      if (o.link) {
        var href = /^https?:\/\//i.test(o.link) ? o.link : 'mailto:' + o.link;
        meta.push('<a class="file-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">الترشح</a>');
      }
      return '<li class="file-list-row"><div class="file-list-summary ms-offer">' +
        '<p class="file-list-title">' + esc(o.title) + '</p>' +
        (sub ? '<p class="file-list-sub">' + esc(sub) + '</p>' : '') +
        (o.description ? '<p class="file-p">' + para(o.description) + '</p>' : '') +
        (o.image ? '<img class="ms-offer-img" src="' + esc(asset(o.image)) + '" alt="' + esc(o.title) + '" loading="lazy">' : '') +
        (meta.length ? '<p class="file-caption">' + meta.join(' · ') + '</p>' : '') +
        '</div></li>';
    }).join('');
  });

  load('content/activities.json').then(function (d) {
    var box = document.getElementById('ms-activities');
    if (!box) return;
    var items = Array.isArray(d) ? d : (d && d.items) || [];
    if (!items.length) { box.innerHTML = ''; return; }
    box.innerHTML = items.map(function (a) {
      var gallery = (a.gallery || []).map(function (g) {
        var src = typeof g === 'string' ? g : (g && g.image) || '';
        var alt = (g && typeof g === 'object' && g.alt) || a.title || '';
        return src ? '<img src="' + esc(asset(src)) + '" alt="' + esc(alt) + '" loading="lazy">' : '';
      }).join('');
      return '<section class="file-group">' +
        '<hgroup class="file-group-head">' +
        (a.label ? '<p class="file-group-label">' + esc(a.label) + '</p>' : '') +
        '<h2 class="file-group-heading">' + esc(a.title) + '</h2>' +
        '</hgroup>' +
        ((a.date || a.place) ?
          '<dl class="file-facts">' +
          (a.date ? '<div><dt>التاريخ</dt><dd><bdi>' + esc(a.date) + '</bdi></dd></div>' : '') +
          (a.place ? '<div><dt>المكان</dt><dd><bdi>' + esc(a.place) + '</bdi></dd></div>' : '') +
          '</dl>' : '') +
        (a.description ? '<div class="file-text"><p class="file-p">' + para(a.description) + '</p></div>' : '') +
        (gallery ? '<div class="ms-gallery-wall">' + gallery + '</div>' : '') +
        '</section>';
    }).join('');
  });

  load('content/references.json').then(function (d) {
    var ul = document.querySelector('ul[data-live-id="references"]');
    if (!ul) return;
    var items = Array.isArray(d) ? d : (d && d.items) || [];
    if (!items.length) {
      ul.innerHTML = '<li class="file-list-row"><div class="file-list-summary ms-ref">' +
        '<p class="file-list-sub">لا توجد مراجع منشورة حالياً.</p></div></li>';
      return;
    }
    ul.innerHTML = items.map(function (r) {
      var meta = [];
      if (r.year) meta.push('السنة الجامعية: ' + esc(r.year));
      var href = asset(r.file);
      if (href) meta.push('<a class="file-link" href="' + esc(href) + '" download>تحميل PDF</a>');
      var tag = (r.kind && r.kind !== 'عرض') ? '<p class="file-group-label">' + esc(r.kind) + '</p>' : '';
      return '<li class="file-list-row"><div class="file-list-summary ms-ref">' +
        tag +
        '<p class="file-list-title">' + esc(r.title) + '</p>' +
        (r.supervisor ? '<p class="file-list-sub">' + esc(r.supervisor) + '</p>' : '') +
        (meta.length ? '<p class="file-caption">' + meta.join(' · ') + '</p>' : '') +
        '</div></li>';
    }).join('');
  });
})();
