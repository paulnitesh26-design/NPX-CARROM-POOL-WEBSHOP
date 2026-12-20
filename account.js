const $ = selector => document.querySelector(selector);
const key = 'npx.demo.profile.v1';
let profile, signup = true;
try { profile = JSON.parse(localStorage.getItem(key)); } catch {}
function showMode(create) {
 signup = create;
 const active = !!profile?.active;
 for (const el of document.querySelectorAll('.tabs,#accountForm,.or,.google,.switchline,#subheading')) el.hidden = active;
 $('#dashboard').hidden = !active;
 $('#heading').textContent = active ? 'My NPX Account' : create ? 'Create Your NPX Account' : 'Welcome Back';
 $('#notice').textContent = 'Demo only · One profile stored in this browser. No identity verification.';
 if (active) {
   $('#welcome').textContent = 'Hi, '+profile.name + (profile.game ? ' · Game ID '+profile.game : '');
   return;
 }
 $('#usernameWrap').hidden = $('#gameWrap').hidden = !create;
 $('#username').required = create;
 $('#submitBtn').textContent = create ? 'Sign Up Now →' : 'Login →';
 $('#switchline').firstChild.textContent = create ? 'Already have an account? ' : 'New here? ';
 $('#switchBtn').textContent = create ? 'Login Here ›' : 'Sign Up ›';
 document.querySelectorAll('.tab').forEach(tab=>tab.classList.toggle('active',create === (tab.dataset.mode==='signup')));
}
document.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>showMode(tab.dataset.mode==='signup'));
$('#switchBtn').onclick=()=>showMode(!signup);
function save(next) {
 try { localStorage.setItem(key,JSON.stringify(next)); }
 catch { $('#notice').textContent='Browser storage unavailable. Enable storage for this demo.'; return; }
 profile=next;
 $('#accountForm').reset();
 showMode(false);
}
$('#accountForm').onsubmit=e=>{
 e.preventDefault();
 const email=$('#email').value.trim().toLowerCase(), name=$('#username').value.trim();
 if(signup && !name) return $('#notice').textContent='Enter a username.';
 if(signup && profile) return $('#notice').textContent='A demo profile already exists. Use Login.';
 if(!signup && profile?.email!==email) return $('#notice').textContent='No matching demo profile in this browser.';
 save({...signup ? {email,name,game:$('#gameId').value.trim()} : profile, active:true});
};
$('#logoutBtn').onclick=()=>save({...profile,active:false});
showMode(!profile);
if(window.parent!==window){
 const leave=action=>parent.postMessage(action,location.protocol==='file:'?'*':location.origin);
 document.querySelectorAll('a[href^="index.html"]').forEach(a=>a.onclick=e=>{
  e.preventDefault();
  leave(a.hash==='#wishlist'?'wishlist':'shop');
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')leave('shop')});
}
