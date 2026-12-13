// Studio 04B. Private bound script. No public deployment.
const HEADERS={
Artworks:['ID','Title','Artist','Series','Date','Medium','Dimensions','Condition','Edition','Story','Rights','Front evidence','Back evidence','Signature evidence','Original SHA256','Declaration','Availability','Public image','Public alt','Review','Certificate ID'],
Events:['Artwork ID','Date','Event','Evidence reference','Recorded by'],
Nana:['Request ID','Date','Adult name','Adult email','School','Request','Consent','Status'],
Resources:['Resource ID','Title','Description','Rights','Public URL','Review'],
Evidence:['Evidence ID','Artwork ID','Filename','Description','SHA256','Archive URL','Received date','Verification'],
Metrics:['Artwork ID','Task','Minutes','Labour cost ZAR','AI cost ZAR','Hosting cost ZAR','Other cost ZAR','Total direct cost ZAR']
};

HEADERS.Artworks.push('Provenance mode','Exception reason','Reviewer','Reviewed date','Publication review');
HEADERS.Evidence.push('Role','Drive file ID','Verified date');
HEADERS.Metrics.push('Labour rate ZAR/hour','Outcome status','Recorded date');
HEADERS.Certificates=['Certificate ID','Artwork ID','Status','Draft file ID','Signed file ID','Signed SHA256','Date','Note'];
function sheet(n){const s=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);if(!s)throw Error('Run setupStudio first: '+n);return s;}
function schema(s){return s.getRange(1,1,1,Math.max(s.getLastColumn(),1)).getDisplayValues()[0];}
function checkStudioSetup(){
 const ss=SpreadsheetApp.getActiveSpreadsheet(), issues=[];
 if(ss.getSpreadsheetTimeZone()!=='Africa/Johannesburg'||Session.getScriptTimeZone()!=='Africa/Johannesburg')issues.push('Check both time zones');
 Object.keys(HEADERS).forEach(n=>{
   const s=ss.getSheetByName(n), expected=HEADERS[n];
   if(!s||!s.getLastRow()){issues.push(n+' needs setup');return;}
   const h=schema(s);
   if(h.some((v,i)=>v!==expected[i]))issues.push(n+' header mismatch — stop and review');
   else if(h.length<expected.length)issues.push(n+' needs setup');
 });
 const seen=new Set(), props=PropertiesService.getScriptProperties();
 ['EXPORT_FOLDER_ID','CERT_FOLDER_ID','DRAFT_CERT_FOLDER_ID','EVIDENCE_FOLDER_ID'].forEach(k=>{
   const id=props.getProperty(k);
   if(!id||!/^[a-zA-Z0-9_-]+$/.test(id))issues.push('Check '+k);
   else if(seen.has(id))issues.push('Repeated folder for '+k);
   else seen.add(id);
 });
 SpreadsheetApp.getUi().alert(['Studio 04B.1',...(issues.length?issues:['Basic checks passed']),'Verify folder access and sharing separately.'].join('\n'));
}
function setupStudio(){return lockRun(migrateStudio_);}
function migrateStudio_(){
 const ss=SpreadsheetApp.getActiveSpreadsheet();
 Object.keys(HEADERS).forEach(n=>{const s=ss.getSheetByName(n);if(!s||!s.getLastRow())return;const h=schema(s);const expected=HEADERS[n];if(h.length>expected.length||h.some((v,i)=>v!==expected[i]))throw Error('Unexpected headers in '+n+'; no migration performed');});
 Object.keys(HEADERS).forEach(n=>{let s=ss.getSheetByName(n);if(!s)s=ss.insertSheet(n);const h=HEADERS[n], used=s.getLastRow()?s.getLastColumn():0;if(s.getMaxColumns()<h.length)s.insertColumnsAfter(s.getMaxColumns(),h.length-s.getMaxColumns());if(used<h.length)s.getRange(1,used+1,1,h.length-used).setValues([h.slice(used)]);s.setFrozenRows(1);});
}
function rows(n){const s=sheet(n),h=schema(s);return s.getDataRange().getDisplayValues().slice(1).map((r,i)=>Object.assign(Object.fromEntries(h.map((k,j)=>[k,r[j]||''])),{_row:i+2}));}
function put(n,r,k,v){const s=sheet(n),i=schema(s).indexOf(k);if(i<0)throw Error('Missing header '+k);s.getRange(r,i+1).setValue(v);}
function selected(n){const s=SpreadsheetApp.getActiveSheet();if(s.getName()!==n||s.getActiveCell().getRow()<2)throw Error('Select a data row in '+n);const a=rows(n).find(r=>r._row===s.getActiveCell().getRow());if(!a)throw Error('Empty row');return a;}
function prop(k){const v=PropertiesService.getScriptProperties().getProperty(k);if(!v)throw Error('Missing script property '+k);return v;}
function lockRun(fn){const l=LockService.getDocumentLock();l.waitLock(30000);try{return fn();}finally{try{SpreadsheetApp.flush();}finally{l.releaseLock();}}}
function onOpen(){SpreadsheetApp.getUi().createMenu('Isedwebi Studio').addItem('04B.1 — Check setup','checkStudioSetup').addSeparator().addItem('Set up registers','setupStudio').addItem('Create artwork draft','newArtwork').addItem('Verify selected artwork','verifySelectedArtwork').addItem('Draft certificate for selected artwork','draftCertificate').addItem('Record signed certificate','recordSignedCertificate').addItem('Revoke selected certificate','revokeCertificate').addItem('Export approved catalogue','exportCatalogue').addItem('Create Nana intake form (closed)','createNanaForm').addItem('Reconcile Nana responses','reconcileNana').addItem('Recalculate selected metrics row','calculateMetrics').addItem('Run self-tests','selfTests').addToUi();}
function newArtwork(){const h=HEADERS.Artworks;const a={ID:'ISE-'+Utilities.getUuid(),Artist:'Odwa Isedwebi',Review:'Draft','Publication review':'Draft'};sheet('Artworks').appendRow(h.map(k=>a[k]||''));}
function fileInFolder(id,folderId){const f=DriveApp.getFileById(id);const p=f.getParents();while(p.hasNext())if(p.next().getId()===folderId)return f;throw Error('File outside configured restricted folder');}
function hashFile(f){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,f.getBlob().getBytes()).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');}
function verifyEvidenceFile(fileId,expected){if(!/^[a-f0-9]{64}$/i.test(expected))return false;const f=fileInFolder(fileId,prop('EVIDENCE_FOLDER_ID'));return /^image\//.test(f.getMimeType())&&hashFile(f)===expected.toLowerCase();}
function verifyRow(e){return verifyEvidenceFile(e['Drive file ID'],e.SHA256);}
function checked(a){if(rows('Artworks').filter(x=>x.ID===a.ID).length!==1)throw Error('Artwork ID must be unique');return evidenceGate(a,rows('Evidence'),verifyRow);}
function verifySelectedArtwork(){const a=selected('Artworks');const linked=rows('Evidence').filter(e=>e['Artwork ID']===a.ID);if(!linked.length)throw Error('No evidence rows');let passed=0;for(const e of linked){let ok=false;try{ok=verifyRow(e)}catch(err){}put('Evidence',e._row,'Verification',ok?'Hash matched':'Not verified');put('Evidence',e._row,'Verified date',ok?new Date():'');if(ok)passed++;}SpreadsheetApp.getUi().alert(passed+' of '+linked.length+' digital evidence files matched. Not proof of authorship.');}
function exportCatalogue(){return lockRun(()=>{const out=[];for(const a of rows('Artworks')){if(a.Review!=='Approved'||a['Publication review']!=='Approved')continue;out.push(catalogueRecord(a,checked(a)));}if(!out.length)throw Error('No approved artworks; no export created');DriveApp.getFolderById(prop('EXPORT_FOLDER_ID')).createFile('artworks-delta-'+Date.now()+'.json',JSON.stringify(out,null,2),MimeType.PLAIN_TEXT);});}
function draftCertificate(){return lockRun(()=>{const a=selected('Artworks'),mode=checked(a);if(a['Certificate ID']||rows('Certificates').some(c=>c['Artwork ID']===a.ID))throw Error('Certificate reference already exists; reconcile before retry');const folder=DriveApp.getFolderById(prop('DRAFT_CERT_FOLDER_ID'));if(folder.getId()===prop('CERT_FOLDER_ID'))throw Error('Draft and signed folders must differ');const id='COA-'+Utilities.getUuid();sheet('Certificates').appendRow([id,a.ID,'Creating','','','',new Date(),'Reserved before document creation']);const row=sheet('Certificates').getLastRow();put('Artworks',a._row,'Certificate ID',id);const d=DocumentApp.create('UNSIGNED DRAFT '+id);put('Certificates',row,'Draft file ID',d.getId());d.getBody().appendParagraph('ISEDWEBI — UNSIGNED DRAFT — NOT ISSUED');d.getBody().appendParagraph([id,a.ID,a.Title,a.Artist,a.Date,a.Medium,a.Dimensions||'Dimensions unavailable',mode==='Historical exception'?'Historical evidence limitations recorded in private register':'Digital evidence checked','Artist signature: __________________','Date: __________________'].join('\n'));d.saveAndClose();DriveApp.getFileById(d.getId()).moveTo(folder);put('Certificates',row,'Status','Draft');put('Certificates',row,'Note','Unsigned draft; no certificate issued');});}
function recordSignedCertificate(){const c=selected('Certificates');if(c.Status!=='Draft')throw Error('Select a Draft certificate');const ui=SpreadsheetApp.getUi();const p=ui.prompt('Signed PDF file ID','Enter the Drive ID of the manually signed PDF in the restricted signed folder. You attest that the signature and content have been checked.',ui.ButtonSet.OK_CANCEL);if(p.getSelectedButton()!==ui.Button.OK)return;lockRun(()=>{const current=rows('Certificates').find(r=>r['Certificate ID']===c['Certificate ID']);if(!current||current.Status!=='Draft')throw Error('Certificate state changed');const a=rows('Artworks').find(r=>r.ID===current['Artwork ID']);if(!a||a['Certificate ID']!==current['Certificate ID'])throw Error('Artwork link mismatch');checked(a);const f=fileInFolder(p.getResponseText().trim(),prop('CERT_FOLDER_ID'));if(f.getMimeType()!=='application/pdf')throw Error('Signed PDF required');if(rows('Certificates').some(r=>r['Signed file ID']===f.getId()))throw Error('Signed file already registered');put('Certificates',current._row,'Signed file ID',f.getId());put('Certificates',current._row,'Signed SHA256',hashFile(f));put('Certificates',current._row,'Date',new Date());put('Certificates',current._row,'Note','Operator attested signature; digital hash recorded, signature not cryptographically verified');put('Certificates',current._row,'Status','Issued');});}
function revokeCertificate(){const c=selected('Certificates');if(c.Status!=='Issued')throw Error('Only issued certificates can be revoked');const ui=SpreadsheetApp.getUi(),p=ui.prompt('Revocation reason',ui.ButtonSet.OK_CANCEL);if(p.getSelectedButton()!==ui.Button.OK||!p.getResponseText().trim())return;lockRun(()=>{const r=rows('Certificates').find(x=>x['Certificate ID']===c['Certificate ID']);if(!r||r.Status!=='Issued')throw Error('Certificate state changed');put('Certificates',r._row,'Status','Revoked');put('Certificates',r._row,'Date',new Date());put('Certificates',r._row,'Note',safeCell(p.getResponseText()));});}
function safeCell(v){const s=String(v);return /^[\s]*[=+\-@]/.test(s)?"'"+s:s;}
function createNanaForm(){return lockRun(()=>{const p=PropertiesService.getScriptProperties();if(p.getProperty('NANA_FORM_ID'))throw Error('Form already created; inspect existing form');const f=FormApp.create('Nana Isedwebi — adult registration interest');f.setAcceptingResponses(false);p.setProperty('NANA_FORM_ID',f.getId());f.setDescription('Adults only. Do not enter child details. Contact details are used to respond to this request. Keep closed until full privacy notice and responder settings are reviewed.');f.addMultipleChoiceItem().setTitle('I am 18 or older').setChoiceValues(['Yes']).setRequired(true);f.addTextItem().setTitle('Adult contact name').setRequired(true);f.addTextItem().setTitle('Adult email').setValidation(FormApp.createTextValidation().requireTextIsEmail().build()).setRequired(true);f.addTextItem().setTitle('School or organisation (optional)');f.addMultipleChoiceItem().setTitle('Request').setChoiceValues(['Programme interest','Free materials','School workshop']).setRequired(true);f.addMultipleChoiceItem().setTitle('Consent to contact about this request').setChoiceValues(['I agree']).setRequired(true);});}
function reconcileNana(){return lockRun(()=>{const f=FormApp.openById(prop('NANA_FORM_ID'));const seen=new Set(rows('Nana').map(r=>r['Request ID']));let added=0,rejected=0;for(const r of f.getResponses()){const id=r.getId();if(seen.has(id))continue;const a={};for(const ir of r.getItemResponses())a[ir.getItem().getTitle()]=ir.getResponse();let data;try{data=nanaRecord(id,r.getTimestamp(),a)}catch(e){rejected++;continue;}sheet('Nana').appendRow(data.map(v=>v instanceof Date?v:safeCell(v)));seen.add(id);added++;}console.log('Nana reconciliation: '+added+' added; '+rejected+' invalid responses require private review');});}
function calculateMetrics(){const m=selected('Metrics');const v=metricsCost(m);put('Metrics',m._row,'Labour cost ZAR',v.labour);put('Metrics',m._row,'Total direct cost ZAR',v.total);put('Metrics',m._row,'Recorded date',new Date());}
function selfTests(){const r=runStudioSelfTests();SpreadsheetApp.getUi().alert(r.length+' pure checks passed; no Drive or Sheets writes');}
function evidenceGate(a, records, verify) {
  const fail = m => {throw Error(m)};
  if(a.Review!=="Approved") fail("Artist approval and evidence required");
  if(/^TEST\b/i.test(a.Title)||String(a.Series).toUpperCase()==="TEST") fail("Synthetic artwork cannot be approved");
  for(const k of ["ID","Title","Artist","Date","Medium","Rights","Declaration","Availability","Edition","Reviewer","Reviewed date"]) if(!String(a[k]||"").trim()) fail("Missing "+k);
  if(a.Rights!=="Cleared"||a.Declaration!=="Confirmed") fail("Rights clearance and artist declaration required");
  const mode=a["Provenance mode"];
  if(!["Standard","Historical exception"].includes(mode)) fail("Choose provenance mode");
  if(mode==="Historical exception"&&!String(a["Exception reason"]||"").trim()) fail("Document historical exception");
  if(mode==="Standard"&&!String(a.Dimensions||"").trim()) fail("Dimensions required");
  const linked=records.filter(e=>e["Artwork ID"]===a.ID);
  const roles=new Set(), seen=new Set();
  for(const e of linked){
    if(!e["Evidence ID"]||seen.has(e["Evidence ID"])) fail("Missing or duplicate evidence ID");
    seen.add(e["Evidence ID"]);
    if(!["Front","Back","Signature","Progress","Other"].includes(e.Role)) fail("Evidence role required");
    if(!e["Drive file ID"]||!/^[a-f0-9]{64}$/i.test(e.SHA256||"")||!verify(e)) fail("Evidence verification failed: "+e["Evidence ID"]);
    roles.add(e.Role);
  }
  if(!roles.has("Front")) fail("Verified front photograph required");
  if(mode==="Standard"&&(!roles.has("Back")||!roles.has("Signature"))) fail("Back and signature evidence required");
  return mode;
}

function metricsCost(m){
  const vals=["Minutes","Labour rate ZAR/hour","AI cost ZAR","Hosting cost ZAR","Other cost ZAR"].map(k=>{const v=m[k];if(v===""||v==null||!Number.isFinite(Number(v))||Number(v)<0)throw Error("Enter non-negative numeric "+k);return Number(v)});
  const labour=vals[0]/60*vals[1];return {labour:Math.round(labour*100)/100,total:Math.round((labour+vals[2]+vals[3]+vals[4])*100)/100};
}

function nanaRecord(id,date,answers){
  if(!id||answers["I am 18 or older"]!=="Yes"||answers["Consent to contact about this request"]!=="I agree")throw Error("Adult confirmation and consent required");
  if(!String(answers["Adult contact name"]||"").trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers["Adult email"]||""))throw Error("Invalid adult contact");
  if(!["Programme interest","Free materials","School workshop"].includes(answers.Request))throw Error("Invalid request");
  return [id,date,answers["Adult contact name"],answers["Adult email"],answers["School or organisation (optional)"]||"",answers.Request,"I agree","New"];
}

function catalogueRecord(a,mode){
  if(a["Publication review"]!=="Approved")throw Error("Separate publication approval required");
  if(!/^images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(a["Public image"]||"")||!a["Public alt"])throw Error("Public image and alt required");
  return {id:a.ID,title:a.Title,medium:a.Medium,date:a.Date,dimensions:a.Dimensions||"",availability:a.Availability,image:a["Public image"],alt:a["Public alt"],provenanceStatus:mode==="Standard"?"Artist reviewed; digital evidence checked":"Artist reviewed; historical evidence limitations",price:null};
}

function runStudioSelfTests(){
  const a={ID:"fixture",Title:"Example",Artist:"Example",Series:"",Date:"2026",Medium:"Ink",Rights:"Cleared",Declaration:"Confirmed",Availability:"Not for sale",Edition:"Original",Reviewer:"Reviewer","Reviewed date":"2026-12-07",Review:"Approved","Provenance mode":"Standard",Dimensions:"10 cm","Public image":"images/example.jpg","Public alt":"Example","Publication review":"Approved"};
  const es=["Front","Back","Signature"].map((Role,i)=>({"Evidence ID":String(i),"Artwork ID":"fixture",Role,"Drive file ID":"fixture"+i,SHA256:"a".repeat(64)}));
  const results=[];const check=(name,fn,expected)=>{let actual;try{actual=fn()}catch(e){actual="blocked"}if(actual!==expected)throw Error(name+": "+actual);results.push(name)};
  check("standard approval",()=>evidenceGate(a,es,()=>true),"Standard");
  check("draft blocked",()=>evidenceGate({...a,Review:"Draft"},es,()=>true),"blocked");
  check("synthetic blocked",()=>evidenceGate({...a,Series:"TEST"},es,()=>true),"blocked");
  check("mismatch blocked",()=>evidenceGate(a,es,()=>false),"blocked");
  check("missing evidence blocked",()=>evidenceGate(a,es.slice(0,1),()=>true),"blocked");
  check("historical exception",()=>evidenceGate({...a,"Provenance mode":"Historical exception","Exception reason":"Back unavailable"},es.slice(0,1),()=>true),"Historical exception");
  check("exception without reason blocked",()=>evidenceGate({...a,"Provenance mode":"Historical exception"},es.slice(0,1),()=>true),"blocked");
  check("historical no front blocked",()=>evidenceGate({...a,"Provenance mode":"Historical exception","Exception reason":"Missing"},[],()=>true),"blocked");
  check("publication independent",()=>catalogueRecord({...a,"Publication review":"Draft"},"Standard"),"blocked");
  check("public allowlist",()=>Object.keys(catalogueRecord(a,"Standard")).includes("Rights"),false);
  check("cost calculation",()=>metricsCost({Minutes:30,"Labour rate ZAR/hour":500,"AI cost ZAR":20,"Hosting cost ZAR":10,"Other cost ZAR":5}).total,285);
  check("missing costs blocked",()=>metricsCost({Minutes:30}),"blocked");
  check("consent blocked",()=>nanaRecord("1","date",{}),"blocked");
  check("adult registration",()=>nanaRecord("1","date",{"I am 18 or older":"Yes","Consent to contact about this request":"I agree","Adult contact name":"Example","Adult email":"test@example.invalid",Request:"Free materials"})[7],"New");
  return results;
}
