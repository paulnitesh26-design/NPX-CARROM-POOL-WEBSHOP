const $ = selector => document.querySelector(selector);
const key = 'npx.demo.profile.v1';
let profile, signup = true;
try { profile = JSON.parse(localStorage.getItem(key)); } catch {}
const extras = document.createElement('div');
extras.innerHTML=`
<style>
#profileInitial{width:62px;height:62px;border-radius:50%;margin:12px auto;display:grid;place-items:center;font:bold 26px Arial;background:linear-gradient(130deg,#28edff,#9464ff);color:#081228}
#profileMail,#wishCount{font-size:14px;color:#bdd3f5;overflow-wrap:anywhere}
#profileEdit{margin-top:18px;text-align:left}
#profileEdit label{height:auto;display:grid;gap:6px;background:#10162b;padding:10px;font-size:13px;color:#a6d2ff}
#profileEdit input{border:none;padding:0;margin:0}
#dashboard button{margin:6px 2px}
#forget{font-size:13px;background:none;color:#ffbaca}
#dashboard .dashlinks{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
#dashboard .dashlinks a{margin:0}
</style>
<div id="profileInitial"></div><p id="profileMail"></p><p id="wishCount"></p>
<button type="button" id="changeProfile">Edit profile</button>
<form id="profileEdit" hidden>
<label>Display name<input id="newName" required maxlength="24" autocomplete="off"></label>
<label>Demo email<input id="newEmail" type="email" required maxlength="100" autocomplete="off"></label>
<label>Game ID (optional)<input id="newGame" maxlength="24" autocomplete="off"></label>
<button class="mainbtn" type="submit">Save changes</button><button id="cancelEdit" type="button">Cancel</button>
</form>`;
$('#welcome').after(extras);
$('#logoutBtn').insertAdjacentHTML('afterend','<button id="forget" type="button">Remove local profile</button>');
$('#email').maxLength=100;
$('#accountForm').autocomplete='off';
$('#accountForm').insertAdjacentHTML('afterend','<button type="button" id="resetDemo" hidden>Remove this browser’s demo profile</button>');
function drawProfile(){
 $('#profileInitial').textContent=Array.from(profile.name||'N')[0].toUpperCase();
 $('#profileMail').textContent=profile.email;
 let count=0;
 try{const saved=JSON.parse(localStorage.getItem('npx-carrom-shop-wishlist-v1'));if(Array.isArray(saved))count=saved.length}catch{}
 $('#wishCount').textContent='Wishlist · '+count+' saved';
}
$('#changeProfile').onclick=()=>{
 $('#newName').value=profile.name;
 $('#newEmail').value=profile.email;
 $('#newGame').value=profile.game||'';
 $('#profileEdit').hidden=false;
 $('#changeProfile').hidden=true;
 $('#newName').focus();
};
$('#cancelEdit').onclick=()=>{$('#profileEdit').hidden=true;$('#changeProfile').hidden=false;$('#profileEdit').reset()};
$('#profileEdit').onsubmit=e=>{
 e.preventDefault();
 const name=$('#newName').value.trim();
 if(!name){$('#notice').textContent='Enter a display name.';return}
 if(save({...profile,name,email:$('#newEmail').value.trim().toLowerCase(),game:$('#newGame').value.trim()})){
   $('#notice').textContent='Saved on this browser only.';
 }
};
$('#forget').onclick=$('#resetDemo').onclick=()=>{
 if(!confirm('Remove the local demo profile? Your cart and wishlist will stay.'))return;
 try{localStorage.removeItem(key)}catch{$('#notice').textContent='Storage unavailable.';return}
 profile=null;
 $('#accountForm').reset();showMode(true);
};

function showMode(create) {
 signup = create;
 $('#cancelEdit').onclick();
 $('#resetDemo').hidden=!profile||!!profile.active;
 $('#welcome').textContent=$('#profileMail').textContent=$('#profileInitial').textContent='';
 const active = !!profile?.active;
 for (const el of document.querySelectorAll('.tabs,#accountForm,.or,.google,.switchline,#subheading')) el.hidden = active;
 $('#dashboard').hidden = !active;
 $('#heading').innerHTML = active ? 'My NPX Account' : create ? 'Create Your <span>NPX</span> Account' : 'Welcome Back';
 $('#notice').textContent = 'Demo only · One local profile · No identity verification.';
 if (active) {
   drawProfile();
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
 return true;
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
