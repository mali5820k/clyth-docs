(function () {
  'use strict';

  var e = React.createElement;
  var data = window.CLYTH_DOCS || { pages: [], navigation: [] };
  var pages = {};
  data.pages.forEach(function (page) { pages[page.slug] = page; });

  function stripHtml(html) {
    var div = document.createElement('div');
    div.innerHTML = html || '';
    return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function bodyHtml(page) {
    var html = page.html || '';
    if (!page.summary) return html;
    var match = html.match(/^\s*<p\s+class=["']lead["'][^>]*>([\s\S]*?)<\/p>\s*/i);
    if (match && stripHtml(match[1]) === stripHtml(page.summary)) return html.slice(match[0].length);
    return html;
  }

  var searchIndex = data.pages.filter(function (page) { return !page.redirect; }).map(function (page) {
    return {
      slug: page.slug,
      title: page.title,
      section: page.section,
      summary: page.summary || '',
      text: [page.title, page.section, page.summary, page.keywords || '', stripHtml(page.html)].join(' ').toLowerCase()
    };
  });

  function route() {
    var hash = window.location.hash || '#/';
    var match = hash.match(/^#\/docs\/([^/?#]+)/);
    if (match) return { kind: 'doc', slug: decodeURIComponent(match[1]) };
    return { kind: 'home' };
  }

  function Brand() {
    return e('a', { className: 'brand', href: '#/', 'aria-label': 'Clyth documentation home' },
      e('span', { className: 'brand-wordmark' }, 'C L Y T H')
    );
  }

  function Header(props) {
    return e('header', { className: 'site-header' + (props.home ? ' site-header-home' : '') },
      e('nav', { className: 'top-nav', 'aria-label': 'Primary navigation' },
        e('button', { className: 'icon-button mobile-only', type: 'button', onClick: props.onToggleNav, 'aria-label': 'Open documentation navigation', 'aria-expanded': props.navOpen ? 'true' : 'false' }, '☰'),
        e(Brand),
        e('div', { className: 'top-links' },
          e('a', { href: '#/docs/overview' }, 'Docs'),
          e('a', { href: '#/docs/architecture' }, 'Architecture'),
          e('a', { href: '#/docs/benchmarking' }, 'Benchmarks'),
          e('a', { href: '#/docs/development-history' }, 'History'),
          e('a', { href: 'specifications/current/Clyth_V1.0.0_Language_Specification.pdf' }, 'Clyth Language Specification'),
          e('a', { href: 'https://github.com/mali5820k/Cobralyth', target: '_blank', rel: 'noopener noreferrer' }, 'GitHub ↗')
        ),
        e('button', { className: 'search-trigger', type: 'button', onClick: props.onSearch },
          e('span', null, 'Search'), e('kbd', null, '/')
        )
      )
    );
  }

  function Sidebar(props) {
    var groups = data.navigation.map(function (group) {
      var links = group.pages.map(function (item) {
        var active = props.active === item.slug;
        return e('a', { key: item.slug, href: '#/docs/' + item.slug, className: active ? 'active' : '', 'aria-current': active ? 'page' : null, onClick: props.onClose }, item.label);
      });
      return e('section', { className: 'nav-group', key: group.section }, e('h2', null, group.section), e('div', { className: 'nav-group-links' }, links));
    });

    return e('div', { className: 'sidebar-shell' },
      e('div', { className: 'sidebar-backdrop' + (props.open ? ' open' : ''), onClick: props.onClose, 'aria-hidden': 'true' }),
      e('aside', { className: 'sidebar' + (props.open ? ' open' : ''), 'aria-label': 'Documentation navigation' },
        e('div', { className: 'sidebar-mobile-head mobile-only' },
          e('strong', null, 'Documentation'),
          e('button', { className: 'icon-button', type: 'button', onClick: props.onClose, 'aria-label': 'Close documentation navigation' }, '×')
        ),
        groups
      )
    );
  }

  function card(title, body, href) {
    return e('a', { className: 'doc-card', href: href, key: title },
      e('h3', null, title), e('p', null, body), e('span', { className: 'card-arrow', 'aria-hidden': 'true' }, '→')
    );
  }

  function HomePage() {
    return e('main', { className: 'home-page' },
      e('section', { className: 'clyth-identity', 'aria-label': 'Clyth identity' },
        e('h1', { className: 'identity-sr-only' }, 'Clyth — Clear Logic Yields Tremendous Horsepower'),
        e('img', { className: 'identity-mascot', src: 'assets/images/kite-mascot.png', alt: 'Kite mascot wearing blue boxing gloves', fetchPriority: 'high' }),
        e('img', { className: 'identity-wordmark', src: 'assets/images/clyth-wordmark.png', alt: 'C L Y T H — Clear Logic Yields Tremendous Horsepower. Created by Muhammad H. Ali.' }),
        e('hr'),
        e('div', { className: 'identity-motto' },
          e('p', null, 'Write with intention,'),
          e('p', null, 'Kite pays attention,'),
          e('p', null, 'to provide the best performance retention.')
        ),
        e('p', { className: 'identity-caption' }, 'A native systems programming language.')
      ),
      e('section', { className: 'hero' },
        e('div', { className: 'hero-copy' },
          e('p', { className: 'eyebrow' }, 'Clyth V1.0.0'),
          e('h2', {className: 'hero-heading'}, 'A native language with a different approach to ownership.'),
          e('p', { className: 'lead' }, 'Clyth is an ahead-of-time, self-hosted systems language. Its copy-by-default values, explicit views and transfers are verified by Kite on Core IR and compiled to optimized native code through LLVM.'),
          e('div', { className: 'hero-actions' },
            e('a', { className: 'button primary', href: '#/docs/overview' }, 'Read the documentation'),
            e('a', { className: 'button secondary', href: 'specifications/current/Clyth_V1.0.0_Language_Specification.pdf' }, 'Read the language specification'),
            e('a', { className: 'button secondary', href: '#/docs/benchmarking' }, 'Explore benchmarks'),
            e('a', { className: 'button secondary', href: '#/docs/distribution' }, 'Install Clyth')
          )
        ),
        e('div', { className: 'hero-architecture', 'aria-label': 'Clyth architecture summary' },
          e('div', { className: 'architecture-stack' },
            e('div', { className: 'stack-layer primary-layer' }, e('strong', null, 'Clyth'), e('span', null, 'Semantics · Core IR · Kite · ownership · LLVM')),
            e('div', { className: 'stack-arrow' }, '↓'),
            e('div', { className: 'stack-split' },
              e('div', { className: 'stack-layer' }, e('strong', null, 'Intrinsics + mimalloc'), e('span', null, 'trusted storage / native allocation')),
              e('div', { className: 'stack-layer' }, e('strong', null, 'Native Clyth stdlib'), e('span', null, 'Native collections and counted strings'))
            ),
            e('div', { className: 'stack-arrow' }, '↓'),
            e('div', { className: 'stack-layer' }, e('strong', null, 'Zig 0.16.0'), e('span', null, 'LLVM IR · C/C++ · musl · static link'))
          )
        )
      ),
      e(window.ClythReleaseHighlights),
      e('section', { className: 'home-principles' },
        e('article', null, e('h2', null, 'Ownership and views'), e('p', null, 'Ordinary Clyth uses owned values and explicit non-owning views. Trusted intrinsic and FFI boundaries retain native-pointer control.')),
        e('article', null, e('h2', null, 'Static first'), e('p', null, 'Transfers and views have explicit source semantics; Kite verifies their lifetimes and emits deterministic native cleanup.')),
        e('article', null, e('h2', null, 'History preserved'), e('p', null, 'The early ownership engines and their scaling limits explain why Clyth now has explicit copies, views and transfers.'))
      ),
      e('section', { className: 'home-grid' },
        e('div', { className: 'section-heading' }, e('p', { className: 'eyebrow' }, 'Documentation'), e('h2', null, 'Start with a program, then follow the language and its implementation.')),
        e('div', { className: 'card-grid' },
          card('Getting started', 'Install the SDK, build Hello World and read your first diagnostic.', '#/docs/getting-started'),
          card('Current architecture', 'How the self-hosted compiler checks source, selects native storage and emits LLVM.', '#/docs/architecture'),
          card('Development history', 'From the C++ alpha through failed unrestricted ownership inference to the value-ownership redesign and self-hosting.', '#/docs/development-history'),
          card('Pointers and lifetime', 'Current value ownership, typed views, transfer and trusted native pointers.', '#/docs/pointers'),
          card('Core IR and Kite', 'The Clyth intermediate representation and engine between analyzed source semantics and LLVM.', '#/docs/core-ir'),
          card('Containers and strings', 'Fixed arrays, Vector, linked List, Map, Set and native implementation choices.', '#/docs/collections'),
          card('Current standard', 'The normative V1.0.0 language specification.', 'specifications/current/Clyth_V1.0.0_Language_Specification.pdf'),
          card('Reproduce the compiler', 'Follow the Go seed and three native compiler generations. Compare the qualified LLVM, executable and SDK identities.', '#/docs/bootstrap-versioning'),
          card('Historical standard', 'The complete pre-pivot virtual-reference draft, preserved as a non-normative historical artifact.', '#/docs/historical-specifications')
        )
      ),
      e('section', { className: 'home-history-callout' },
        e('div', null,
          e('p', { className: 'eyebrow' }, 'Engineering record'),
          e('h2', null, 'The final architecture is smaller because the requirements became clearer.'),
          e('p', null, 'The early C++ compiler proved feasibility. Later virtual-reference and dynamic-ownership designs exposed runtime overhead, while unrestricted static inference hit compiler-scale proof and resource limits. The value-ownership redesign made intent explicit and led to the self-hosted release. The preserved history explains why those decisions were necessary.')
        ),
        e('a', { className: 'button secondary', href: '#/docs/development-history' }, 'Read the full development history')
      )
    );
  }

  function MeasurementsTable(props) {
    return e('div', { style: { overflowX: 'auto' } },
      e('table', null,
        e('caption', null, props.caption),
        e('thead', null, e('tr', null, props.columns.map(function (column) {
          return e('th', { key: column, scope: 'col' }, column);
        }))),
        e('tbody', null, props.rows.map(function (row, index) {
          return e('tr', { key: index }, row.map(function (value, cell) {
            return e('td', { key: cell }, value);
          }));
        }))
      )
    );
  }

  var measurementsAsset = 'assets/benchmarks/local-measurements.json';
  function BenchmarkMeasurements(props) {
    React.Component.call(this, props);
    this.state = { data: window.ClythHistoricalData || null };
  }
  BenchmarkMeasurements.prototype = Object.create(React.Component.prototype);
  BenchmarkMeasurements.prototype.constructor = BenchmarkMeasurements;
  BenchmarkMeasurements.prototype.componentDidMount = function () {
      var self = this;
      if (this.state.data) return;
      this.controller = new AbortController();
      fetch(measurementsAsset, { signal: this.controller.signal }).then(function (response) {
        if (!response.ok) throw new Error('Benchmark data unavailable');
        return response.json();
      }).then(function (result) {
        if (result.schemaVersion !== 1) throw new Error('Unsupported benchmark data');
        if (!self.controller.signal.aborted) self.setState({ data: result });
      }).catch(function (error) {
        if (error.name !== 'AbortError' && !self.controller.signal.aborted) self.setState({ data: false });
      });
  };
  BenchmarkMeasurements.prototype.componentWillUnmount = function () {
    if (this.controller) this.controller.abort();
  };
  BenchmarkMeasurements.prototype.render = function () {
    var data = this.state.data;
    function number(value) {
      return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
    function spread(value) {
      return number(value.median) + ' (' + number(value.min) + '–' + number(value.max) + ')';
    }
    if (data === null) return e('p', { role: 'status' }, 'Loading local measurements…');
    if (!data) return e('p', { role: 'status' }, 'Local benchmark data is unavailable.');
    var h2 = data.h2;
    return e('section', { 'aria-labelledby': 'local-measurements' },
      e('h2', { id: 'local-measurements' }, 'Historical measurement record'),
      e('p', null, 'These measurements belong to their recorded compiler and workload. Run started ', data.timestamp, '. Lab status ', data.labStatus, '. ',
        e('a', { href: measurementsAsset }, 'Download measurements'), ' · ',
        e('a', { href: 'assets/benchmarks/reproduction.md' }, 'Historical reproduction instructions')),
      e('p', null, 'Kernel lanes used CPU ', data.settings.cpus.join(', '), ' with ',
        data.settings.repetitions, ' samples per lane. Values are median (min–max).'),
      e(MeasurementsTable, {
        caption: 'Release kernels',
        columns: ['Group', 'Workload', 'Lane', 'Status', 'ns/op or reason'],
        rows: data.lab.map(function (row) {
          return [row.group, row.workload, row.lane, row.status, row.status === 'PASS' ? spread(row) : row.reason];
        })
      }),
      data.compiler ? e('div', null,
        e('h3', null, 'Canonical compiler rebuild'),
        e('p', null, data.compiler.workload),
        e(MeasurementsTable, {
          caption: 'Matched public CLI rebuilds',
          columns: ['Compiler runtime', 'Wall s', 'Analysis s', 'Lowering and backend s', 'Link s', 'Peak RSS MiB'],
          rows: data.compiler.rows.map(function (row) {
            return [row.lane, number(row.wallSeconds), number(row.phases.analysis),
              number(row.phases.backend_window), number(row.phases.link), number(row.peakRssKiB / 1024)];
          })
        }),
        e('p', null, data.compiler.equivalence)
      ) : null,
      data.compilerJobs ? e('div', null,
        e('p', null, data.compilerJobs.workload),
        e(MeasurementsTable, {
          caption: 'Self-hosted compiler job counts',
          columns: ['Jobs', 'Wall s', 'CPU s', 'Peak RSS MiB', 'Peak backend workers'],
          rows: data.compilerJobs.rows.map(function (row) {
            return [row.jobs, number(row.wallSeconds), number(row.cpuSeconds),
              number(row.peakRssKiB / 1024), row.backendPeakWorkers];
          })
        }),
        e('p', null, data.compilerJobs.equivalence)
      ) : null,
      data.goBootstrap ? e(MeasurementsTable, {
        caption: 'Go OG canonical bootstrap gates',
        columns: ['Jobs', 'Status', 'Result'],
        rows: data.goBootstrap.map(function (row) {
          return [row.jobs, row.status, row.reason];
        })
      }) : null,
      e('h3', null, 'Plaintext HTTP/2'),
      h2.status === 'PASS' ? e('div', null,
        e('p', null, h2.protocol, '. ', h2.settings.pairs, ' paired trials, ',
          h2.settings.requests, ' timed requests per trial. Server CPU ', h2.settings.server_cpu,
          ', client CPU ', h2.settings.client_cpu, '.'),
        e(MeasurementsTable, {
          caption: 'Paired H2O throughput and latency',
          columns: ['Server', 'Requests/s', 'p95 µs', 'p99 µs', 'Server CPU ns/request'],
          rows: Object.keys(h2.summary).map(function (lane) {
            var row = h2.summary[lane];
            return [lane, spread(row.requests_per_second), spread(row.p95_us), spread(row.p99_us),
              spread(row.server_cpu_ns_per_request)];
          })
        }),
        e('p', null, h2.cpuScope, '.'),
        data.h2Baseline && data.h2Baseline.status === 'PASS' ? e(MeasurementsTable, {
          caption: 'H2O baseline before the guard-index change',
          columns: ['Server', 'Requests/s', 'p95 µs', 'p99 µs', 'Server CPU ns/request'],
          rows: Object.keys(data.h2Baseline.summary).map(function (lane) {
            var row = data.h2Baseline.summary[lane];
            return [lane, spread(row.requests_per_second), spread(row.p95_us), spread(row.p99_us),
              spread(row.server_cpu_ns_per_request)];
          })
        }) : null
      ) : e('p', null, h2.status, ' · ', h2.reason)
    );
  };

  function ArticleOutline(props) {
    var entries = props.page.outline || [];
    if (entries.length < 4) return null;
    return e('nav', {className:'article-outline', 'aria-label':'On this page'},
      e('strong', null, 'On this page'),
      e('ul', null, entries.map(function (entry) {
        return e('li', {key:entry.id}, e('button', {type:'button', onClick:function () {
          var target = document.getElementById(entry.id);
          if (target) { target.scrollIntoView({block:'start'}); target.focus({preventScroll:true}); }
        }}, entry.title));
      })));
  }

  function DocPage(props) {
    var page = pages[props.slug];
    if (page && page.redirect) return e(DocPage, Object.assign({}, props, {slug:page.redirect}));
    if (!page) {
      return e('main', { className: 'not-found' },
        e('h1', null, 'Documentation entry not found'),
        e('p', null, 'The requested documentation route does not exist.'),
        e('a', { className: 'button primary', href: '#/docs/overview' }, 'Open the documentation')
      );
    }
    return e('div', { className: 'docs-layout' },
      e(Sidebar, { active: props.slug, open: props.navOpen, onClose: props.onCloseNav }),
      e('main', { className: 'doc-main' },
        e('article', { className: 'doc-content' },
          e('div', { className: 'doc-heading' },
            e('span', { className: 'breadcrumb' }, page.section),
            e('h1', null, page.title),
            page.summary ? e('p', { className: 'lead' }, page.summary) : null
          ),
          e(ArticleOutline, {page:page}),
          e('div', { className: 'doc-body', dangerouslySetInnerHTML: { __html: bodyHtml(page) } }),
          props.slug === 'core-ir' && window.ClythCoreExplorer ? e(window.ClythCoreExplorer) : null,
          props.slug === 'benchmarking' ? e('div', { className: 'doc-body' }, e(window.ClythBenchmarkExplorer), e('details', {className:'historical-results'}, e('summary', null, 'Earlier local measurement record'), e(BenchmarkMeasurements))) : null
        ),
        e('footer', { className: 'doc-footer' }, 'Clyth V1.0.0 · The language specification is normative when website prose and the standard differ.')
      )
    );
  }

  function scoreSearch(query) {
    var terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return searchIndex.map(function (item) {
      var score = 0;
      terms.forEach(function (term) {
        if (item.title.toLowerCase().indexOf(term) >= 0) score += 12;
        if (item.section.toLowerCase().indexOf(term) >= 0) score += 5;
        score += Math.min(item.text.split(term).length - 1, 8);
      });
      return { item: item, score: score };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score || a.item.title.localeCompare(b.item.title); })
      .slice(0, 12);
  }

  function SearchDialog(props) {
    var query = props.query;
    var results = scoreSearch(query);
    var hasTerms = query.trim().length > 0;
    return e('div', { className: 'search-overlay', role: 'presentation', onMouseDown: function (ev) { if (ev.target === ev.currentTarget) props.onClose(); } },
      e('section', { className: 'search-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search Clyth documentation' },
        e('div', { className: 'search-input-row' },
          e('span', { className: 'search-glyph', 'aria-hidden': 'true' }, '⌕'),
          e('input', { ref: props.inputRef, value: query, onChange: props.onChange, placeholder: 'Search ownership, Core IR, containers, routines, exceptions…', 'aria-label': 'Search documentation' }),
          e('button', { className: 'esc-button', type: 'button', onClick: props.onClose }, 'Esc')
        ),
        e('div', { className: 'search-results' },
          !hasTerms ? e('div', { className: 'search-empty' }, 'Type a language feature, runtime concept, tool, or historical design decision.') : null,
          hasTerms && !results.length ? e('div', { className: 'search-empty' }, 'No documentation entries matched that search.') : null,
          results.map(function (result) {
            return e('button', { className: 'search-result', type: 'button', key: result.item.slug, onClick: function () { props.onSelect(result.item.slug); } },
              e('div', null, e('strong', null, result.item.title), e('span', null, result.item.section)),
              e('p', null, result.item.summary || 'Open documentation entry')
            );
          })
        )
      )
    );
  }

  function App(props) {
    React.Component.call(this, props);
    this.state = { current: route(), searchOpen: false, searchQuery: '', navOpen: false };
    this.searchInput = null;
    this.onHash = this.onHash.bind(this);
    this.onKey = this.onKey.bind(this);
    this.openSearch = this.openSearch.bind(this);
    this.closeSearch = this.closeSearch.bind(this);
  }
  App.prototype = Object.create(React.Component.prototype);
  App.prototype.constructor = App;

  App.prototype.componentDidMount = function () {
    window.addEventListener('hashchange', this.onHash);
    window.addEventListener('keydown', this.onKey);
    this.updateTitle();
  };
  App.prototype.componentWillUnmount = function () {
    window.removeEventListener('hashchange', this.onHash);
    window.removeEventListener('keydown', this.onKey);
  };
  App.prototype.componentDidUpdate = function (prevProps, prevState) {
    if (prevState.current !== this.state.current) this.updateTitle();
    if (!prevState.searchOpen && this.state.searchOpen && this.searchInput) this.searchInput.focus();
  };
  App.prototype.updateTitle = function () {
    var current = this.state.current;
    document.title = current.kind === 'doc' && pages[current.slug] ? pages[current.slug].title + ' · Clyth Documentation' : 'Clyth V1.0.0 Documentation';
  };
  App.prototype.onHash = function () {
    this.setState({ current: route(), navOpen: false });
    window.scrollTo(0, 0);
  };
  App.prototype.onKey = function (ev) {
    var tag = (ev.target && ev.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || (ev.target && ev.target.isContentEditable);
    if (ev.key === 'Escape') { this.setState({ searchOpen: false, navOpen: false }); return; }
    if (!typing && (ev.key === '/' || ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k'))) {
      ev.preventDefault(); this.openSearch();
    }
  };
  App.prototype.openSearch = function () { this.setState({ searchOpen: true, searchQuery: '' }); };
  App.prototype.closeSearch = function () { this.setState({ searchOpen: false }); };
  App.prototype.selectSearch = function (slug) {
    this.setState({ searchOpen: false });
    window.location.hash = '#/docs/' + slug;
  };
  App.prototype.render = function () {
    var self = this;
    var current = this.state.current;
    return e('div', { className: 'app-root' + (current.kind === 'home' ? ' home-theme' : '') },
      e(Header, { home: current.kind === 'home', onSearch: this.openSearch, onToggleNav: function () { self.setState({ navOpen: !self.state.navOpen }); }, navOpen: this.state.navOpen }),
      current.kind === 'doc' ? e(DocPage, { slug: current.slug, navOpen: this.state.navOpen, onCloseNav: function () { self.setState({ navOpen: false }); } }) : e(HomePage),
      this.state.searchOpen ? e(SearchDialog, {
        query: this.state.searchQuery,
        onChange: function (ev) { self.setState({ searchQuery: ev.target.value }); },
        onClose: this.closeSearch,
        onSelect: function (slug) { self.selectSearch(slug); },
        inputRef: function (node) { self.searchInput = node; }
      }) : null
    );
  };

  ReactDOM.render(e(App), document.getElementById('app'));
})();
