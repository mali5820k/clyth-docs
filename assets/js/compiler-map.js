/* Offline React explorer. Source metadata is generated from the local checkout. */
(function () {
  'use strict';
  var e = React.createElement, data = window.CLYTH_COMPILER_MAP;
  if (!data) return;
  function CoreExplorer(props) {
    React.Component.call(this, props);
    this.state = {stageId:'entry', fileId:data.stages[0].paths[0], query:'', all:false, copied:''};
  }
  CoreExplorer.prototype = Object.create(React.Component.prototype);
  CoreExplorer.prototype.constructor = CoreExplorer;
  CoreExplorer.prototype.render = function () {
    var self=this, stageId=this.state.stageId, fileId=this.state.fileId;
    var query=this.state.query, all=this.state.all, copied=this.state.copied;
    function setStage(v){self.setState({stageId:v});}
    function setFile(v){self.setState({fileId:v});}
    function setQuery(v){self.setState({query:v});}
    function setAll(v){self.setState({all:v});}
    function setCopied(v){self.setState({copied:v});}
    var stage = data.stages.filter(function (x) { return x.id === stageId; })[0];
    var file = data.files[fileId];
    function selectStage(id) {
      var selected = data.stages.filter(function (x) { return x.id === id; })[0];
      setStage(id); setFile(selected.paths[0]); setQuery(''); setAll(false); setCopied('');
    }
    var candidates = all ? Object.keys(data.files) : stage.paths;
    var visible = candidates.filter(function (key) {
      var f = data.files[key];
      return f && (key + ' ' + f.role + ' ' + f.symbols.map(function (s) { return s.name; }).join(' ')).toLowerCase().includes(query.toLowerCase());
    });
    function copyPath() {
      if (navigator.clipboard) navigator.clipboard.writeText(file.path).then(function () { setCopied('Copied repository-relative path'); }, function () { setCopied('Select and copy the path below'); });
      else setCopied('Select and copy the path below');
    }
    return e('div', {className:'compiler-map'},
      e('div', {className:'cm-notice', role:'note'}, e('strong',null,'Implementation map · ' + data.reviewed), e('p',null,data.notice)),
      e('section',{className:'cm-overview', 'aria-labelledby':'cm-pipeline'},
        e('p',{className:'cm-kicker'},'FOLLOW A BUILD'), e('h2',{id:'cm-pipeline'},'From source to cleanup'),
        e('p',null,'Kite analyzes and optimizes typed Core IR. The explorer follows the production source files that implement each responsibility.'),
        e('div',{className:'cm-flow',role:'group','aria-label':'Compiler phases'},data.stages.map(function(s){return e('button',{key:s.id,type:'button','aria-pressed':s.id===stageId,className:s.id===stageId?'selected':'',onClick:function(){selectStage(s.id);}},e('strong',null,s.title),e('span',null,s.subtitle));}))),
      e('section',{className:'cm-detail','aria-labelledby':'cm-selected'},
        e('div',{className:'cm-contract'},e('p',{className:'cm-kicker'},'SELECTED BOUNDARY'),e('h2',{id:'cm-selected'},stage.title),e('p',null,stage.contract)),
        e('div',{className:'cm-browser'},
          e('div',{className:'cm-files'},
            e('label',{htmlFor:'cm-query'},'Find a file or declaration'),e('input',{id:'cm-query',type:'search',value:query,placeholder:'e.g. reuseProbe, beginKiteFunction, placement',onChange:function(ev){setQuery(ev.target.value);}}),
            e('label',{className:'cm-toggle'},e('input',{type:'checkbox',checked:all,onChange:function(ev){setAll(ev.target.checked);}}),'Search all '+Object.keys(data.files).length+' mapped files'),
            e('p',{className:'cm-count','aria-live':'polite'},visible.length+' files'),
            e('div',{className:'cm-file-list'},visible.length ? visible.map(function(key){var f=data.files[key];return e('button',{type:'button',key:key,onClick:function(){setFile(key);setCopied('');},'aria-pressed':key===fileId,className:key===fileId?'selected':''},e('strong',null,key.split('/').pop()),e('span',null,f.title));}) : e('p',null,'No match. Try searching all files.'))),
          file ? e('article',{className:'cm-source','aria-label':'Selected source file'},
            e('div',{className:'cm-source-title'},e('h3',null,file.title),e('span',{className:'cm-badge '+file.status},file.status)),
            e('p',null,file.role),e('code',{className:'cm-path'},file.path),
            e('button',{type:'button',className:'cm-copy',onClick:copyPath},'Copy path'),e('span',{className:'cm-copy-result','aria-live':'polite'},copied),
            e('details',null,e('summary',null,'Local source excerpt · lines 1–22'),e('pre',null,e('code',null,file.excerpt))),
            e('h4',null,'Declaration map'),e('p',{className:'cm-small'},'Line numbers come from this checkout. Upstream links may predate local changes; use the copied path for the authoritative working source.'),
            e('div',{className:'cm-symbols'},file.symbols.map(function(s){return e('a',{key:s.name+':'+s.line,href:'https://github.com/mali5820k/Cobralyth/blob/main/'+file.path+'#L'+s.line,target:'_blank',rel:'noopener noreferrer'},e('code',null,s.name),e('span',null,'L'+s.line+' ↗'));})),
            e('details',null,e('summary',null,'Source freshness'),e('p',{className:'cm-small'},file.lines+' lines · SHA-256'),e('code',{className:'cm-path'},file.sha256))) : null))
    );
  };
  window.ClythCoreExplorer = CoreExplorer;
}());
