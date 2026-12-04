/* Progressive enhancement: email draft, no backend. */
(() => {
 const contact=document.querySelector('#contact .contact-grid');
 const email=document.querySelector('#contact a[href^="mailto:"]');
 if(!contact||!email)return;
 const section=document.createElement('section');
 section.className='mvp-enquiry';
 section.setAttribute('aria-labelledby','mvp-enquiry-title');
 section.innerHTML=`<h2 id="mvp-enquiry-title">Enquire about a work</h2>
 <form id="mvp-enquiry-form">
 <label for="mvp-kind">Enquiry type</label>
 <select id="mvp-kind" required><option>Original artwork</option><option>Commission</option><option>Exhibition or partnership</option><option>Other</option></select>
 <label for="mvp-work">Artwork or project (optional)</label><input id="mvp-work" maxlength="120">
 <label for="mvp-message">Your enquiry</label><textarea id="mvp-message" required maxlength="1000" rows="5"></textarea>
 <p>Your email application will open with a draft. Nothing is sent until you send it yourself. Please do not include sensitive information.</p>
 <button class="btn btn-gold" type="submit">Open email draft</button></form>`;
 contact.after(section);
 const form=section.querySelector('form'), message=section.querySelector('#mvp-message');
 message.addEventListener('input',()=>message.setCustomValidity(''));
 form.addEventListener('submit',event=>{
 event.preventDefault();
 const kind=section.querySelector('#mvp-kind').value,work=section.querySelector('#mvp-work').value.trim();
 if(!message.value.trim()){message.setCustomValidity('Please enter an enquiry.');message.reportValidity();return;}
 const body='Enquiry type: '+kind+'\nArtwork/project: '+(work||'Not specified')+'\n\n'+message.value.trim();
 window.location.href=email.getAttribute('href').split('?')[0]+'?subject='+encodeURIComponent('Isedwebi enquiry: '+kind)+'&body='+encodeURIComponent(body);
 });
})();